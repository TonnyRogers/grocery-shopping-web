import type { AuthService, AuthUser } from "./auth-service";

/**
 * SOMENTE DESENVOLVIMENTO: usuário fictício sempre logado.
 * O token enviado é o próprio id (backend com AUTH_PROVIDER=dev).
 */
export function createDevAuthService(userId: string): AuthService {
	const devUser: AuthUser = {
		id: userId,
		name: "Usuário Dev",
		email: null,
		photoUrl: null,
	};
	let current: AuthUser | null = devUser;
	const listeners = new Set<(user: AuthUser | null) => void>();
	const notify = () => listeners.forEach((listener) => listener(current));

	return {
		onAuthStateChanged(listener) {
			listeners.add(listener);
			listener(current);
			return () => {
				listeners.delete(listener);
			};
		},
		async getIdToken() {
			return current?.id ?? null;
		},
		async signIn() {
			current = devUser;
			notify();
		},
		async signOut() {
			current = null;
			notify();
		},
	};
}
