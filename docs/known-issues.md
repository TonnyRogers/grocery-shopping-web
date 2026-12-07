# Débitos conhecidos e ideias de melhoria

Lista viva, ordenada por prioridade dentro de cada grupo. Ao resolver um item, remova-o daqui no mesmo PR. Ao encontrar um débito novo, registre-o aqui.

Prioridade: **Alta** (afeta usuários ou o risco de regressão) · **Média** (manutenção/qualidade) · **Baixa** (polimento).

## Qualidade e manutenção

| Prioridade | Item | Detalhe / sugestão |
|---|---|---|
| Alta | **Não há testes automatizados** | Hoje a única rede de segurança é `build` + `lint`. Sugestão: Vitest + Testing Library. Comece por `lib/format.ts`, `lib/product-form.ts` e pelos hooks de `use-carts.ts` (update otimista e rollback) com MSW simulando a API. |
| Alta | Tradução de erros depende do texto em inglês da API | `businessRuleMessage()` e o 404 de convite comparam o `detail` literal. Se o backend mudar a frase, a mensagem cai na genérica. Sugestão: o backend enviar um `code` estável no Problem Details e o cliente mapear por `code`. |
| Média | Bundle principal com ~790 kB (sem gzip) | Um único chunk. Sugestão: `React.lazy` por rota (principalmente `Insights`, que carrega o Recharts). |
| Média | Componentes shadcn não usados em `components/ui` | Cerca de 35 arquivos e várias dependências `@radix-ui/*`, `cmdk`, `vaul`, `embla`, `react-day-picker`, `input-otp`, `react-resizable-panels` e `next-themes` só são importadas por esses componentes (ou pelo Sonner, também sem uso). Remover reduz a superfície de manutenção. Confira com `grep` antes de apagar. |
| Média | Dois sistemas de toast montados | `App.tsx` monta o `Toaster` (Radix, usado) e o `Sonner` (não usado). Remova o Sonner ou migre tudo para ele. |
| Média | Classes de animação sem plugin | Os componentes shadcn usam `animate-in`, `fade-in-0`, `zoom-in-95` etc., mas o projeto não tem `tw-animate-css`/`tailwindcss-animate`, então diálogos e menus abrem sem animação. Instale o plugin ou remova as classes. |
| Baixa | Ambiente local com Node < 24 | `engines` e `.nvmrc` pedem Node 24. Com Node 20 o Vite avisa e o Firebase pode falhar. |

## UX e produto

| Prioridade | Item | Detalhe / sugestão |
|---|---|---|
| Alta | `useDisableZoom` bloqueia o zoom do navegador | Impede ctrl+scroll e o gesto de pinça. Isso prejudica quem precisa ampliar o texto (WCAG 1.4.4). O auto-zoom do iOS em inputs já é evitado pela fonte de 16px. Avalie remover o hook. |
| Média | "Desfazer" recria o item | A API não tem lixeira, então o item volta com um novo `id` e no fim da lista. Ideal: endpoint de restauração, ou remoção adiada (esconder no cache e só chamar o DELETE após o toast expirar). |
| Média | Sem sincronização em tempo real no carrinho compartilhado | As mudanças da outra pessoa só aparecem no refetch (foco da janela, `staleTime` de 30 s) ou num 409. Avaliar polling enquanto a tela do carrinho está aberta, ou SSE/WebSocket no backend. |
| Média | Ajuste de quantidade direto na linha do item | Ficou de fora: falta largura em telas de 360px. Hoje o ajuste é feito no diálogo de edição. Alternativa: gesto de arrastar ou um controle que aparece ao tocar no valor. |
| Média | Lista de carrinhos sem paginação | `cartsApi.list` pede `limit=100`. Com histórico grande, carrinhos antigos não aparecem. |
| Baixa | Tema escuro | Fora do escopo por decisão do produto. Os tokens já estão centralizados em `src/index.css`; basta um bloco de variáveis para o tema escuro e um seletor no app. |
| Baixa | Sugestões rápidas fixas no código | Nomes e preços de `AddProduct`/`CreateCart` são constantes. Poderiam vir do histórico do usuário (itens mais comprados e o último preço pago). |
| Baixa | `JoinCart` ainda sem `PageHeader` | É a única tela fora do esqueleto padrão do [design-system.md](design-system.md#esqueleto-de-tela). |
| Baixa | Toast com limite de 1 e remoção tardia | `use-toast.ts` usa `TOAST_LIMIT = 1` (um toast novo substitui o anterior, inclusive um "Desfazer" pendente) e `TOAST_REMOVE_DELAY` alto. |
