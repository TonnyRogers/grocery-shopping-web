# grocery-shopping-web

Frontend do Grocery Shopping (React, Vite e TanStack Query). Os dados vêm do backend [`grocery-shopping-service`](../grocery-shopping-service), e não mais do `localStorage`.

## Rodando com o backend

Requer **Node.js 24** (`.nvmrc`), porque o SDK do Firebase exige Node ≥ 24.12. O gerenciador de pacotes é o **npm** (`package-lock.json`); não use yarn.

1. Suba a API. Veja a seção "Com o frontend" no README do `grocery-shopping-service`.
2. Crie `.env.local` (ignorado pelo git) com as variáveis abaixo e rode `npm run dev`. O app abre em http://localhost:8080.

| Variável | Exemplo (fictício) | Descrição |
|---|---|---|
| `VITE_API_URL` | `http://localhost:3333` | URL da API |
| `VITE_AUTH_MODE` | `dev` | `dev` = usuário fictício sem login (backend com `AUTH_PROVIDER=dev`); `firebase` = login com Google |
| `VITE_DEV_USER_ID` | `usuario-dev` | Id do usuário no modo `dev` |
| `VITE_FIREBASE_API_KEY` | `sua-api-key-ficticia` | Config do app web no Firebase Console (só no modo `firebase`) |
| `VITE_FIREBASE_AUTH_DOMAIN` | `seu-projeto.firebaseapp.com` | 〃 |
| `VITE_FIREBASE_PROJECT_ID` | `seu-projeto` | Precisa ser o mesmo `FIREBASE_PROJECT_ID` do backend |
| `VITE_FIREBASE_APP_ID` | `1:000000000000:web:000000` | 〃 |

Variáveis `VITE_*` são embutidas no bundle e ficam **públicas**. A config web do Firebase não é segredo, mas nunca coloque credenciais aqui.

**Deploy (Vercel):**
- Defina as variáveis acima no projeto, com `VITE_AUTH_MODE=firebase`.
- Adicione o domínio da Vercel em *Firebase Console → Authentication → Settings → Authorized domains*.
- Inclua esse domínio no `CORS_ORIGINS` do backend.

## Comandos

```bash
npm run dev     # servidor de desenvolvimento (porta 8080)
npm run build   # verificação de tipos + build de produção
npm run lint    # eslint
```

Ainda não há testes automatizados: antes de abrir um PR, `build` e `lint` precisam passar.

## Documentação

| Documento | Conteúdo |
|---|---|
| [AGENTS.md](AGENTS.md) | Guia rápido para quem vai mexer no código (pessoas e agentes de IA): mapa do código, regras e receitas |
| [docs/architecture.md](docs/architecture.md) | Fluxo de dados, cache do React Query, autenticação, erros, rotas e compartilhamento |
| [docs/design-system.md](docs/design-system.md) | Tokens de cor (com contraste medido), tipografia, componentes e esqueleto de tela |
| [docs/known-issues.md](docs/known-issues.md) | Débitos conhecidos e ideias de melhoria, com prioridade |
