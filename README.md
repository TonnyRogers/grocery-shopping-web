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

## Arquitetura do cliente

```
src/
├── config/env.ts           # Variáveis VITE_* tipadas
├── services/auth/          # AuthService: firebase | dev (import dinâmico)
├── services/api/           # http-client (Bearer token + Problem Details) e carts-api
├── hooks/api/use-carts.ts  # Queries/mutations TanStack Query (cache, invalidação, update otimista)
├── lib/query-client.ts     # QueryClient: retry, toast de erro e 401 -> logout
├── stores/auth-store.ts    # Zustand: usuário logado, status, signIn/signOut
├── hooks/use-auth.tsx      # Fachada do auth store (useShallow)
└── components/RequireAuth  # Guard das rotas autenticadas
```

### Onde fica cada estado

| Tipo de estado | Ferramenta | Exemplos |
|---|---|---|
| Estado do **servidor** (dados da API) | React Query | carrinhos, produtos, insights |
| Estado **global do cliente** | Zustand (`src/stores`) | usuário autenticado, status do login |
| Estado **local** de tela | `useState` | busca, campos de formulário |

Regras:
- **Nunca** copie dados da API para um store Zustand. Isso duplicaria o cache do React Query e geraria dessincronização.
- Em componentes, prefira seletores (`useAuthStore((s) => s.status)`) ao store inteiro, para evitar re-renders desnecessários.
- Os contextos internos dos componentes shadcn (`components/ui`) são estado do próprio componente e continuam como estão.

---

## React + TypeScript + Vite (template original)

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default tseslint.config([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      ...tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      ...tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      ...tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default tseslint.config([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
