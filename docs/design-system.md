# Design system

O app é **mobile-first** (alvo principal: celulares de 360 a 430px de largura, usados com uma mão no mercado). Em telas largas, o conteúdo fica centralizado com `mx-auto max-w-2xl`.

## Tokens (`src/index.css`)

Definidos em `@theme` (Tailwind 4), o que gera as classes `bg-*`, `text-*`, `border-*`. Use sempre os tokens, nunca cores cruas.

| Token | Uso |
|---|---|
| `background` / `foreground` | Fundo da página / texto principal |
| `card` / `card-foreground` | Superfícies (cartões, rodapés, menus) |
| `primary` / `primary-foreground` | Ação principal, progresso, aba ativa. `primary-dark` no hover |
| `accent` / `accent-foreground` | Fundos suaves de destaque (ícones, subtotal, hover) |
| `muted` / `muted-foreground` | Fundos neutros / texto secundário |
| `success` | Item marcado como pego |
| `warning` / `warning-foreground` | Âmbar dos carrinhos **compartilhados** (fundo/borda) |
| `warning-strong` | Âmbar escuro para **texto** de alerta (ex.: gasto subiu) |
| `destructive` | Remover, sair, erros de campo |
| `border`, `input`, `ring` | Bordas, fundo de campos, foco |

Sombras: `shadow-soft` (itens de lista), `shadow-card` (cartões), `shadow-glow` (destaques verdes), `shadow-float` (rodapés fixos).

Para o Recharts e estilos inline existem aliases em `:root`: `var(--primary)`, `var(--muted-foreground)`, `var(--border)`, `var(--success)`. O gradiente `var(--gradient-primary)` é só decorativo (ícone do login): nunca coloque texto sobre ele.

### Contraste (WCAG 2.x, medido)

Todo par texto/fundo em uso tem contraste ≥ 4,5:1 (AA):

| Par | Contraste |
|---|---|
| `primary` × branco | 5,6:1 |
| `muted-foreground` × `background` | 5,5:1 |
| `destructive` × branco | 6,1:1 |
| `warning-strong` × `background` | 5,6:1 |
| `foreground` × `warning` | 9,5:1 |
| `accent-foreground` × `accent` | 7,0:1 |

Ao criar ou alterar uma cor, meça o contraste antes. `warning` puro **não** serve como cor de texto.

## Tipografia

- **Inter** variável, auto-hospedada (`@fontsource-variable/inter`, sem CDN). Inputs têm no mínimo 16px para o iOS não dar zoom ao focar.
- Títulos de tela: `text-xl font-bold`. Valores de destaque: `text-3xl font-bold tracking-tight`.
- Rótulos de seção: `text-sm font-semibold uppercase tracking-wide text-muted-foreground`.
- **Números** (preços, contagens): sempre `tabular-nums`, para os valores alinharem na coluna.
- Textos longos (nomes de item ou carrinho): `line-clamp-2 break-words`, não `truncate`.

## Componentes

### Primitivos (`components/ui`)

- `Button`: `variant` = `primary` (padrão) | `outline` | `ghost` | `destructive`; `size` = `sm` (36px) | `default` (44px) | `lg` (48px) | `icon` (44×44) | `icon-sm` (36×36). O `type` padrão é `"button"`, então formulários precisam de `type="submit"` explícito. Quando desabilitado, um botão sólido fica cinza legível. Para estilizar um `<Link>` como botão, use `buttonVariants()` de `ui/button-variants.ts`.
- `Input` (altura de 48px) + `Label` + `FieldError`: ligue o erro com `aria-invalid` e `aria-describedby="<id>-error"`.
- `Card`: superfície branca com `rounded-2xl`. Não tem hover. Itens clicáveis definem o próprio estado de hover/active.
- Também em uso: `dialog`, `alert-dialog`, `dropdown-menu`, `collapsible`, `toast`/`toaster`. Os demais arquivos de `ui/` vieram do shadcn e não estão em uso.

### Componentes do app

| Componente | Para quê |
|---|---|
| `PageHeader` | Topo de toda tela: `title`, `subtitle`, `showBack`, `actions` (à direita), `children` (ex.: busca). Respeita a área segura do topo |
| `EmptyState` | Lista vazia ou 404: ícone, título, descrição e uma ação |
| `ConfirmDialog` | Confirmação (`destructive` para remover ou sair). Substitui `window.confirm` |
| `CartListItem` | Linha de carrinho (é um `<Link>`). Já inclui data, contagem, total e selo de compartilhado |
| `ProductFormFields` + `QuantityStepper` | Campos de item (nome, quantidade −/+, preço em R$, subtotal). A validação fica em `lib/product-form.ts` |
| `SharedCartBadge` | Selo âmbar com ícone + texto |
| `LoadingState` / `ErrorState` | Carregando / erro com "Tentar novamente" (`components/QueryState`) |

## Esqueleto de tela

```tsx
<div className="flex h-dvh flex-col bg-background">
  <PageHeader title="…" showBack />
  <main className="pb-nav flex-1 overflow-y-auto">          {/* pb-nav: há barra inferior */}
    <div className="mx-auto flex max-w-2xl flex-col gap-4 p-4">…</div>
  </main>
</div>
```

- **Com rodapé fixo e barra inferior** (ex.: carrinho): o conteúdo rolável fica sem `pb-nav`, e o rodapé leva `mb-nav shrink-0 border-t bg-card px-4 py-3 shadow-float`.
- **Formulário em tela cheia, sem barra inferior** (ex.: adicionar item): envolva conteúdo e rodapé num `<form className="flex min-h-0 flex-1 flex-col">`; o rodapé leva `pb-safe`.
- O `html`, o `body` e o `#root` têm `overflow: hidden`: **só o `main` rola**. Não use `min-h-screen` nem `100vh`; use `h-dvh`.

## Padrões de interação

- **Área de toque ≥ 44px** em tudo que é tocável. Em linhas de lista, a linha inteira é o alvo (ex.: marcar item com `role="checkbox"` + `aria-checked`).
- Ações secundárias de uma linha ficam num menu `⋮` (`DropdownMenu modal={false}`; o `modal={false}` evita que um diálogo aberto pelo menu herde o bloqueio de ponteiro do Radix).
- Ações destrutivas: confirmação (`ConfirmDialog`) **ou** "Desfazer" no toast, nunca nenhuma das duas.
- Um botão desabilitado explica o motivo no próprio rótulo quando possível ("Faltam 3 itens").
- Erros de formulário aparecem embaixo de cada campo, só depois da primeira tentativa de enviar (`showErrors`). Toast fica para sucesso e erros da API.
- Sugestões rápidas: chips (`rounded-full`, `min-h-11`) que preenchem campos; não enviam nada sozinhos.
- Feedback de toque: `active:scale-[0.97]` nos botões. Sem efeitos elásticos ou de hover que movem o layout. `prefers-reduced-motion` desliga animações.

## Acessibilidade (checklist)

- [ ] Botões só com ícone têm `aria-label` em pt-BR; ícones decorativos têm `aria-hidden="true"`.
- [ ] Foco visível (`focus-visible:ring-2 focus-visible:ring-ring`) em elementos interativos customizados.
- [ ] Barras de progresso com `role="progressbar"` e `aria-valuenow`.
- [ ] Seções com `<section aria-labelledby>` e títulos `h2`; um `h1` por tela (`PageHeader`).
- [ ] A cor nunca é o único sinal (compartilhado = âmbar + ícone + texto; pego = check + riscado).
- [ ] `lang="pt-BR"` no `index.html`.
