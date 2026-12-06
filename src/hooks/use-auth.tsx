import { useShallow } from "zustand/react/shallow";
import { useAuthStore } from "@/stores/auth-store";

/**
 * Fachada sobre o auth store (mesma API do antigo AuthContext).
 * useShallow evita re-render quando campos não usados mudam. Para ler um
 * único campo, prefira o seletor direto: useAuthStore((s) => s.status).
 */
export function useAuth() {
	return useAuthStore(
		useShallow((s) => ({
			user: s.user,
			status: s.status,
			error: s.error,
			signIn: s.signIn,
			signOut: s.signOut,
		})),
	);
}
