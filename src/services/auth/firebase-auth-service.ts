import { FirebaseError, initializeApp, type FirebaseOptions } from "firebase/app";
import {
	GoogleAuthProvider,
	getAuth,
	onAuthStateChanged,
	signInWithPopup,
	signOut,
	type User,
} from "firebase/auth";
import {
	SignInError,
	type AuthService,
	type AuthUser,
	type SignInFailureReason,
} from "./auth-service";

/**
 * Códigos do Firebase Auth -> motivos neutros. Erros do servidor sem
 * mapeamento no SDK viram "auth/<codigo-em-minusculas>"
 * (ex.: CONFIGURATION_NOT_FOUND -> auth/configuration-not-found).
 */
const SIGN_IN_ERRORS: Record<string, SignInFailureReason> = {
	"auth/popup-closed-by-user": "cancelled",
	"auth/cancelled-popup-request": "cancelled",
	"auth/user-cancelled": "cancelled",
	"auth/popup-blocked": "popup-blocked",
	"auth/configuration-not-found": "not-configured",
	"auth/operation-not-allowed": "provider-disabled",
	"auth/unauthorized-domain": "unauthorized-domain",
	"auth/invalid-api-key": "invalid-config",
	"auth/api-key-not-valid.-please-pass-a-valid-api-key.": "invalid-config",
	"auth/network-request-failed": "network",
};

function toSignInError(error: unknown): SignInError {
	const reason =
		error instanceof FirebaseError ? (SIGN_IN_ERRORS[error.code] ?? "unknown") : "unknown";
	return new SignInError(reason, { cause: error });
}

function toAuthUser(user: User): AuthUser {
	return {
		id: user.uid,
		name: user.displayName,
		email: user.email,
		photoUrl: user.photoURL,
	};
}

export function createFirebaseAuthService(config: FirebaseOptions): AuthService {
	const missing = (["apiKey", "authDomain", "projectId", "appId"] as const).filter(
		(key) => !config[key],
	);
	if (missing.length > 0) {
		throw new Error(`Configuração do Firebase incompleta: ${missing.join(", ")}`);
	}

	const auth = getAuth(initializeApp(config));
	const provider = new GoogleAuthProvider();

	return {
		onAuthStateChanged(listener) {
			return onAuthStateChanged(auth, (user) => listener(user ? toAuthUser(user) : null));
		},
		async getIdToken() {
			await auth.authStateReady();
			// O SDK renova o token sozinho quando está perto de expirar.
			return (await auth.currentUser?.getIdToken()) ?? null;
		},
		async signIn() {
			try {
				await signInWithPopup(auth, provider);
			} catch (error) {
				throw toSignInError(error);
			}
		},
		async signOut() {
			await signOut(auth);
		},
	};
}
