# AGENTS.md: guia para agentes neste repositório

Frontend mobile-first de uma lista de compras de supermercado: o usuário cria carrinhos, adiciona itens, marca o que já pegou, finaliza a compra e acompanha os gastos por mês. Um carrinho pode ser compartilhado com uma segunda pessoa por link de convite.

Os dados vêm da API [`grocery-shopping-service`](../grocery-shopping-service) (repositório separado). Este repo é **só o cliente web**.

Documentação de apoio (leia a que for relevante antes de mudar algo grande):

| Arquivo | Quando ler |
|---|---|
| [docs/architecture.md](docs/architecture.md) | Dados da API, cache, autenticação, erros, rotas, compartilhamento |
| [docs/design-system.md](docs/design-system.md) | Cores, tipografia, componentes, layout de tela, acessibilidade |
| [docs/known-issues.md](docs/known-issues.md) | Débitos conhecidos e ideias de melhoria, com prioridade |

## Stack

React 19 · TypeScript 5.8 · Vite 7 (SWC) · Tailwind CSS 4 (tokens via `@theme` em `src/index.css`) · TanStack Query 5 · Zustand 5 · React Router 7 · Radix UI (componentes shadcn em `src/components/ui`) · Recharts 3 · lucide-react · Firebase Auth (login com Google).

## Comandos

```bash
npm install          # use npm (há package-lock.json); nunca yarn/pnpm
npm run dev          # http://localhost:8080
npm run build        # tsc -b + vite build: é a verificação de tipos do projeto
npm run lint         # eslint
```

- **Node 24** (`.nvmrc`, `engines`). Com Node 20 o build ainda funciona, mas o Vite avisa e o SDK do Firebase exige Node ≥ 24.12.
- **Não há testes automatizados.** Antes de concluir qualquer mudança, rode `npm run build` e `npm run lint`. Os dois precisam passar sem erros.
- Para rodar sem backend nem login: veja "Verificação visual" abaixo.

## Mapa do código

```
src/
├── main.tsx, App.tsx       # bootstrap: initializeAuth(), QueryClientProvider, toasts, Router
├── routes/                 # routes.tsx (tabela de rotas) e router.tsx (decide se mostra a BottomNavigation)
├── pages/<Tela>/index.tsx  # uma pasta por tela; export nomeado, reexportado em pages/index.ts
├── components/
│   ├── ui/                 # primitivos (shadcn + Button/Card/Input próprios). Evite alterar a API deles.
│   └── <Componente>/index.tsx  # componentes do app (PageHeader, EmptyState, ConfirmDialog, CartListItem…)
├── hooks/api/use-carts.ts  # TODAS as queries/mutations da API (React Query)
├── services/api/           # http-client.ts (fetch + token + erros) e carts-api.ts (1 função por endpoint)
├── services/auth/          # AuthService: firebase | dev (import dinâmico)
├── stores/auth-store.ts    # Zustand: só o usuário logado e o status do login
├── lib/                    # format.ts (pt-BR/BRL), product-form.ts, cart-sharing.ts, query-client.ts, utils.ts (cn)
├── models/                 # tipos que espelham os contratos da API
└── index.css               # tokens de tema (cores, sombras, fonte) e utilitários pb-nav/mb-nav/pb-safe
```

Alias de import: `@/` → `src/`.

## Regras do projeto

### Idioma e formatação (obrigatório)
- **Todo texto visível ao usuário em português do Brasil**: rótulos, placeholders, toasts, `aria-label`, `sr-only`, mensagens de erro. Código (identificadores) em inglês; comentários em português.
- **Nunca** use `toFixed()` ou `$` para exibir valores. Use `src/lib/format.ts`:
  - `formatCurrency(12.5)` → `R$ 12,50` · `formatQuantity(1.5)` → `1,5` · `formatPercent(6.4)` → `+6,4%`
  - `formatShortDate("2026-12-07")` → `07 de dez.` · `pluralize(n, "item", "itens")`
  - Campos numéricos: `<Input inputMode="decimal">` (não `type="number"`) + `parseDecimal()`, que aceita `4,50`, `4.5` e `1.234,56`. Para preencher um campo: `toDecimalInput(4.5)` → `"4,50"`.

### Estado
| Tipo | Onde |
|---|---|
| Dados da API | React Query, via hooks de `hooks/api/use-carts.ts` |
| Global do cliente (usuário logado) | Zustand, `stores/auth-store.ts` |
| Local de tela (formulários, abertura de diálogos) | `useState` |

- **Nunca** copie dados da API para o Zustand nem para `useState` de longa duração.
- Componentes **não** chamam `cartsApi` nem `fetch` direto: crie ou reutilize um hook em `use-carts.ts`.
- Toda mutation da API devolve o carrinho atualizado. Use `onCartChanged()` para gravar no cache, e não `refetch`. Detalhes em [docs/architecture.md](docs/architecture.md).
- Erros de mutation já viram toast em `lib/query-client.ts`. Só trate `onError` na tela quando precisar de algo além disso.

### UI
- Use os tokens (`bg-primary`, `text-muted-foreground`, `border-border`…). **Não** use cores cruas do Tailwind (`bg-green-500`, `text-gray-600`) nem `hsl(...)` inline.
- Em estilo inline ou props do Recharts, use `var(--primary)`. **Nunca** `hsl(var(--primary))`: a variável já é uma cor completa, e o resultado é uma cor inválida.
- Área de toque mínima de **44px**: `<Button size="icon">` (44px), `size="default"` (44px), `size="lg"` (48px). `size="sm"` (36px) só em ações secundárias com espaço ao redor.
- Botão só com ícone exige `aria-label` em português.
- Use `ConfirmDialog` em vez de `window.confirm`; `EmptyState` para listas vazias; `PageHeader` no topo de toda tela.
- Telas com a barra inferior usam `pb-nav` no conteúdo rolável (ou `mb-nav` num rodapé fixo). Telas sem ela (`/create-cart`, `/add-product`) usam `pb-safe` no rodapé.
- O arquivo de um componente React só exporta componentes (regra `react-refresh/only-export-components` do lint). Funções e tipos compartilhados vão para `lib/` ou para um `.ts` irmão (ex.: `ui/button-variants.ts`).
- Tema escuro: **fora do escopo por enquanto**. Mantenha as cores nos tokens para facilitar no futuro.

### Segurança e dados
- Variáveis `VITE_*` vão para o bundle e são **públicas**: nunca coloque segredos nelas. Não leia nem exponha o conteúdo de `.env`/`.env.local`.
- O código de convite é uma credencial de uso único: fica no fragmento da URL (`/join#código`), vai no **corpo** do POST, não entra no cache do React Query e não deve ser logado.
- Em exemplos, mocks e screenshots use apenas dados fictícios.

## Receitas rápidas

**Novo endpoint da API:** tipo em `models/` → função em `services/api/carts-api.ts` → hook em `hooks/api/use-carts.ts` (query key em `queryKeys`; mutations com `onCartChanged`/`onCartConflict`) → use na tela.
Se a API tiver uma regra de negócio nova (HTTP 422), traduza o `detail` em `businessRuleMessage()` (`services/api/http-client.ts`).

**Nova tela:** `pages/<Nome>/index.tsx` com `export function <Nome>()` → reexporte em `pages/index.ts` → rota em `routes/routes.tsx` (dentro de `<RequireAuth>` se exigir login) → se a tela **não** deve ter a barra inferior, inclua o prefixo em `routes/router.tsx`. Estrutura base em [docs/design-system.md](docs/design-system.md#esqueleto-de-tela).

## Verificação visual (sem backend)

1. Suba uma API simulada **fora do repo** (ex.: um servidor Node em uma pasta temporária) que responda `GET /v1/carts`, `GET /v1/carts/:id` e `GET /v1/insights/spending` com dados fictícios no formato de `src/models/`, com CORS liberado.
2. `VITE_AUTH_MODE=dev VITE_API_URL=http://localhost:<porta> npx vite --port 5199`. O modo `dev` loga um usuário fictício sem Firebase.
3. Screenshot: `google-chrome --headless=new --window-size=390,844 --virtual-time-budget=8000 --screenshot=<arquivo>.png http://localhost:5199/<rota>`.
   - Limitação: abaixo de ~500px de largura, o `ResponsiveContainer` do Recharts mede errado no headless, e as animações não terminam. Confira gráficos com largura ≥ 800px.
4. Encerre os servidores ao terminar.

## Git

- Mensagens no padrão Conventional Commits: `feat(cart): …`, `fix(ui): …`, `build: …`. O histórico recente está em português.
- Trabalhe em branch (`feat/<assunto>`) e abra PR para `main`. Não faça commit de `.env*` nem de `dist/`.
