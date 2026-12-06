import { create } from "zustand";
import {
	getAuthService,
	SignInError,
	type AuthUser,
	type SignInFailureReason,
} from "@/services/auth";

export type AuthStatus = "loading" | "authenticated" | "unauthenticated" | "error";

interface AuthState {
	user: AuthUser | null;
	status: AuthStatus;
	error: string | null;
	signIn: () => Promise<void>;
	/** @param message mensagem exibida na tela de login (ex.: sessão expirada). */
	signOut: (message?: string) => Promise<void>;
}

/** null = não exibe mensagem (ex.: o usuário fechou o popup). */
const SIGN_IN_MESSAGES: Record<SignInFailureReason, string | null> = {
	cancelled: null,
	"popup-blocked": "O navegador bloqueou a janela de login. Permita pop-ups para este site e tente de novo.",
	"not-configured":
		"O login com Google não está configurado no Firebase. Ative o Authentication no Firebase Console.",
	"provider-disabled":
		"O login com Google está desativado. Habilite o provedor Google em Authentication > Sign-in method.",
	"unauthorized-domain":
		"Este domínio não está autorizado para login. Adicione-o em Authentication > Settings > Authorized domains.",
	"invalid-config":
		"Configuração do Firebase inválida. Confira as variáveis VITE_FIREBASE_* do app.",
	network: "Sem conexão. Verifique sua internet e tente novamente.",
	unknown: "Não foi possível entrar. Tente novamente.",
};

/**
 * Estado GLOBAL DO CLIENTE: quem está logado. Dados da API (carrinhos,
 * insights) ficam no React Query, nunca aqui.
 */
export const useAuthStore = create<AuthState>()((set) => ({
	user: null,
	status: "loading",
	error: null,

	signIn: async () => {
		set({ error: null });
		try {
			await (await getAuthService()).signIn();
		} catch (err) {
			const reason = err instanceof SignInError ? err.reason : "unknown";
			if (reason !== "cancelled") console.error("Sign-in failed", err);
			set({ error: SIGN_IN_MESSAGES[reason] });
		}
	},

	signOut: async (message) => {
		await (await getAuthService()).signOut();
		set({ error: message ?? null });
	},
}));

let initialized = false;

/**
 * Conecta o store ao provedor de identidade. Chamado uma vez, fora do React
 * (main.tsx), então não sofre com o efeito duplo do StrictMode.
 */
export function initializeAuth(): void {
	if (initialized) return;
	initialized = true;

	getAuthService()
		.then((service) =>
			service.onAuthStateChanged((user) =>
				useAuthStore.setState({
					user,
					status: user ? "authenticated" : "unauthenticated",
				}),
			),
		)
		.catch((err: unknown) => {
			console.error(err);
			useAuthStore.setState({
				status: "error",
				error: err instanceof Error ? err.message : "Falha ao iniciar a autenticação",
			});
		});
}
