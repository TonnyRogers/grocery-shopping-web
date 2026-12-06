/**
 * Configuração lida no build (Vite). Variáveis VITE_* ficam PÚBLICAS no
 * bundle: nunca coloque segredos aqui. A config web do Firebase não é segredo
 * (a segurança vem do backend validando o ID Token).
 */
const authMode = import.meta.env.VITE_AUTH_MODE === "dev" ? "dev" : "firebase";

export const env = {
	apiUrl: (import.meta.env.VITE_API_URL ?? "http://localhost:3333").replace(/\/$/, ""),
	authMode,
	devUserId: import.meta.env.VITE_DEV_USER_ID ?? "usuario-dev",
	firebase: {
		apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
		authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
		projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
		appId: import.meta.env.VITE_FIREBASE_APP_ID,
	},
} as const;

if (import.meta.env.PROD && env.authMode === "dev") {
	console.warn("VITE_AUTH_MODE=dev em build de produção: o backend vai recusar os tokens.");
}
