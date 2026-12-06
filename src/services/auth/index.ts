import { env } from "@/config/env";
import type { AuthService } from "./auth-service";

let instance: Promise<AuthService> | null = null;

/**
 * Singleton criado sob demanda. Os módulos são carregados com import dinâmico:
 * no modo dev o SDK do Firebase nem entra no bundle inicial.
 */
export function getAuthService(): Promise<AuthService> {
	instance ??=
		env.authMode === "dev"
			? import("./dev-auth-service").then((m) => m.createDevAuthService(env.devUserId))
			: import("./firebase-auth-service").then((m) =>
					m.createFirebaseAuthService(env.firebase),
				);
	return instance;
}

export { SignInError } from "./auth-service";
export type { AuthService, AuthUser, SignInFailureReason } from "./auth-service";
