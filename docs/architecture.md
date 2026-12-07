# Arquitetura do cliente

Como os dados fluem entre a API, o cache e as telas. Resumo das regras em [AGENTS.md](../AGENTS.md).

## Visão geral

```
Tela (pages/*)
  └─ hooks/api/use-carts.ts      useCart(), useUpdateProduct()…   ← React Query (cache)
       └─ services/api/carts-api.ts   cartsApi.updateProduct()     ← 1 função por endpoint
            └─ services/api/http-client.ts  apiRequest()           ← fetch + Bearer token + ApiError
                 └─ services/auth  getAuthService().getIdToken()   ← firebase | dev
```

O bootstrap fica em `main.tsx`: chama `initializeAuth()` **fora** do React (evita o efeito duplo do StrictMode) e renderiza `App`. O `App` monta `QueryClientProvider`, `TooltipProvider`, os toasts e o `Router`.

## Modelos (`src/models`)

Espelham os contratos da API e não podem divergir deles:

- `ShoppingCart`: `id`, `name`, `date` (`YYYY-MM-DD`, sem fuso), `status` (`active` | `completed`), `completed`, `shared`, `role` (`owner` | `member`, papel **do usuário logado** neste carrinho), `members`, `total`, `itemCount`, `products`, timestamps.
- `Product`: `id`, `name`, `quantity` (aceita decimal, ex.: 1,5 kg), `price`, `subtotal`, `completed` (item já pego).
- `SpendingInsights`: `monthly[]` (`month` = `YYYY-MM`, agregado em UTC), `currentMonthTotal`, `previousMonthTotal`, `changeFromPreviousMonth` (pontos percentuais, ou `null`).

`total`, `subtotal` e `itemCount` são **calculados pelo backend**. O cliente nunca os envia.

## Cache (React Query)

### Query keys (`queryKeys` em `use-carts.ts`)

| Key | Conteúdo |
|---|---|
| `["carts", "list", status \| "all"]` | Listas de carrinhos |
| `["carts", "detail", cartId]` | Um carrinho com os produtos |
| `["insights", "spending", months]` | Gastos mensais |

Invalidar `["carts", "list"]` atinge todas as listas. Invalidar `["insights"]` atinge todos os insights.

### Padrões de mutation

- **Toda mutation devolve o carrinho atualizado.** `onCartChanged(queryClient, cart)` grava o carrinho direto em `["carts","detail",id]` (sem refetch), invalida as listas e, se o carrinho foi finalizado, invalida os insights.
- **Conflito (HTTP 409):** a outra pessoa, ou outro dispositivo, alterou o carrinho. `onCartConflict()` invalida o detalhe para recarregar a versão do servidor.
- **Atualização otimista** só em `useUpdateProduct` (marcar item como pego, editar item): aplica no cache em `onMutate`, recalcula o `subtotal` como prévia e desfaz em `onError`. O valor oficial chega em `onSuccess`.
- **Convites** (`useCreateCartInvite`) não vão para o cache: o código é uma credencial de uso único.

### Configuração global (`lib/query-client.ts`)

- `staleTime` de 30 s e `refetchOnWindowFocus` ligado.
- Sem retry para 4xx; até 2 retries para rede e 5xx.
- **Toda mutation com erro gera um toast** (`getErrorMessage`). Na tela, use `onError` só para algo além disso.
- HTTP 401 em qualquer request leva a `signOut("Sua sessão expirou…")`.
- O cache é limpo quando o usuário muda (logout ou troca de conta).

## Erros (`services/api/http-client.ts`)

- O backend responde no formato Problem Details (RFC 9457). `apiRequest` lança `ApiError(status, detail, code)`, e falha de rede vira `ApiError(0, …, "NETWORK_ERROR")`.
- `getErrorMessage(error)` traduz por status para mensagens em pt-BR.
- Regras de negócio (422) e o 404 de convite são reconhecidos pelo **texto em inglês do `detail`** enviado pela API (`businessRuleMessage`). Se o backend mudar o texto, a tradução cai na mensagem genérica. Veja [known-issues.md](known-issues.md).

## Autenticação

- `services/auth/index.ts` escolhe a implementação por `VITE_AUTH_MODE`, com import dinâmico:
  - `firebase`: login com Google (popup). O ID Token vai como `Bearer`.
  - `dev`: usuário fictício sempre logado. O token é o próprio id; exige o backend com `AUTH_PROVIDER=dev`. O SDK do Firebase nem entra no bundle.
- `stores/auth-store.ts` (Zustand) guarda `user`, `status` (`loading` | `authenticated` | `unauthenticated` | `error`) e `error` (mensagem pt-BR para a tela de login).
- Em componentes, use `useAuth()` (fachada com `useShallow`) ou um seletor direto: `useAuthStore((s) => s.status)`.
- `components/RequireAuth` protege as rotas e preserva `pathname + search + hash` em `state.from`. É isso que mantém o código do convite quando alguém abre o link deslogado.

## Rotas (`routes/`)

| Rota | Tela | Barra inferior |
|---|---|---|
| `/login` | Login | não |
| `/` | Dashboard (Início) | sim |
| `/carts` | CartsOverview | sim |
| `/create-cart` | CreateCart | não |
| `/cart/:id` | CartDetails | sim |
| `/add-product/:cartId` | AddProduct | não |
| `/insights` | Insights (Gastos) | sim |
| `/join#<código>` | JoinCart (aceitar convite) | sim |
| `*` | NotFound (não exige login) | só se logado |

`router.tsx` esconde a `BottomNavigation` por prefixo de rota. Ao criar uma tela de formulário em tela cheia, inclua o prefixo dela lá. O deploy na Vercel reescreve tudo para `/` (SPA, `vercel.json`).

## Compartilhamento de carrinho

- Um carrinho tem no máximo **um** parceiro além do dono. As regras valem no backend; o cliente só esconde o que não faz sentido.
- O dono gera o convite (`POST /v1/carts/:id/invites`) e recebe `{ code, expiresAt }`. O link é `/join#<código>`: o fragmento não vai para servidores nem para o `Referer`.
- `JoinCart` lê o código, **remove o hash da URL** e só aceita o convite com um clique (abrir um link não deve, sozinho, mudar dados).
- Parceiro: pode editar e marcar itens, mas não pode excluir o carrinho. Para sair, usa `DELETE /members/<próprio id>`.
- Na UI, o compartilhamento usa âmbar (`border-l-warning`, `SharedCartBadge`), sempre com ícone e texto além da cor.

## Comportamentos da tela do carrinho

- "Finalizar compra" só fica habilitado quando **todos** os itens estão marcados. A regra é do cliente; o backend só recusa carrinho vazio. O botão mostra o motivo ("Faltam N itens").
- Carrinho finalizado é somente leitura: sem rodapé, sem menu de ações, sem edição.
- "Desfazer" depois de remover um item **recria** o item (`addProduct`), porque a API não tem lixeira. O item ganha um novo `id`, vai para o fim da lista e, se estava marcado, é remarcado com um segundo PATCH.
