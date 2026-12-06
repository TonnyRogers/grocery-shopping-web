/** Motivos de falha no login, independentes do provedor de identidade. */
export type SignInFailureReason =
	| "cancelled"
	| "popup-blocked"
	| "not-configured"
	| "provider-disabled"
	| "unauthorized-domain"
	| "invalid-config"
	| "network"
	| "unknown";

export class SignInError extends Error {
	readonly reason: SignInFailureReason;

	constructor(reason: SignInFailureReason, options?: { cause?: unknown }) {
		super(`Sign-in failed: ${reason}`, options);
		this.name = "SignInError";
		this.reason = reason;
	}
}

export interface AuthUser {
	id: string;
	name: string | null;
	email: string | null;
	photoUrl: string | null;
}

/**
 * Abstração do provedor de identidade. O restante do app não sabe se o login
 * é Firebase ou o modo dev — só pede o usuário e o token.
 */
export interface AuthService {
	onAuthStateChanged(listener: (user: AuthUser | null) => void): () => void;
	/** ID Token atual (renovado automaticamente quando expira). */
	getIdToken(): Promise<string | null>;
	/** @throws SignInError */
	signIn(): Promise<void>;
	signOut(): Promise<void>;
}
