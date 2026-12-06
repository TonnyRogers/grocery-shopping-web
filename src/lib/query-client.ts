import { MutationCache, QueryCache, QueryClient } from "@tanstack/react-query";
import { toast } from "@/hooks/use-toast";
import { ApiError, getErrorMessage } from "@/services/api/http-client";
import { useAuthStore } from "@/stores/auth-store";

const isUnauthorized = (error: unknown) => error instanceof ApiError && error.status === 401;

/** Erros 4xx não melhoram com retry; falhas de rede/5xx tentam mais 2 vezes. */
function shouldRetry(failureCount: number, error: unknown): boolean {
	if (error instanceof ApiError && error.status >= 400 && error.status < 500) return false;
	return failureCount < 2;
}

/** 401 em qualquer request: o backend recusou o token -> volta para o login. */
function handleUnauthorized(error: unknown): boolean {
	if (!isUnauthorized(error)) return false;
	if (useAuthStore.getState().status === "authenticated") {
		void useAuthStore.getState().signOut("Sua sessão expirou. Entre novamente.");
	}
	return true;
}

export const queryClient = new QueryClient({
	defaultOptions: {
		queries: { staleTime: 30_000, retry: shouldRetry, refetchOnWindowFocus: true },
	},
	queryCache: new QueryCache({
		onError: (error) => {
			handleUnauthorized(error);
		},
	}),
	// Toast de erro centralizado para todas as mutations.
	mutationCache: new MutationCache({
		onError: (error) => {
			if (handleUnauthorized(error)) return;
			toast({
				title: "Não foi possível concluir",
				description: getErrorMessage(error),
				variant: "destructive",
			});
		},
	}),
});

// O cache pertence a um usuário: limpa ao sair ou trocar de conta.
useAuthStore.subscribe((state, previous) => {
	if (state.user?.id !== previous.user?.id && previous.user) {
		queryClient.clear();
	}
});
