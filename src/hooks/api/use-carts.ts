import { useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import type { AddProductInput, UpdateProductInput } from "@/models/product";
import type {
	CartStatus,
	CreateCartInput,
	ShoppingCart,
	UpdateCartInput,
} from "@/models/shopping-cart";
import { ApiError } from "@/services/api/http-client";
import { cartsApi, insightsApi } from "@/services/api/carts-api";
import { useAuthStore } from "@/stores/auth-store";

export const queryKeys = {
	carts: ["carts"] as const,
	cartList: (status?: CartStatus) => ["carts", "list", status ?? "all"] as const,
	cart: (cartId: string) => ["carts", "detail", cartId] as const,
	insights: ["insights"] as const,
	spending: (months: number) => ["insights", "spending", months] as const,
};

// ---------- queries ----------

/** Queries só disparam com usuário autenticado (nunca sem token). */
const useIsAuthenticated = () => useAuthStore((s) => s.status === "authenticated");

export function useCarts(status?: CartStatus) {
	const isAuthenticated = useIsAuthenticated();
	return useQuery({
		queryKey: queryKeys.cartList(status),
		queryFn: ({ signal }) => cartsApi.list(status, signal),
		enabled: isAuthenticated,
	});
}

export function useCart(cartId: string | undefined) {
	const isAuthenticated = useIsAuthenticated();
	return useQuery({
		queryKey: queryKeys.cart(cartId ?? ""),
		queryFn: ({ signal }) => cartsApi.get(cartId as string, signal),
		enabled: isAuthenticated && Boolean(cartId),
	});
}

export function useSpendingInsights(months = 6) {
	const isAuthenticated = useIsAuthenticated();
	return useQuery({
		queryKey: queryKeys.spending(months),
		queryFn: ({ signal }) => insightsApi.spending(months, signal),
		enabled: isAuthenticated,
	});
}

// ---------- mutations ----------

/**
 * Toda mutation devolve o carrinho atualizado: gravamos direto no cache do
 * detalhe (sem refetch) e invalidamos as listas/insights, que dependem dele.
 */
function onCartChanged(queryClient: QueryClient, cart: ShoppingCart) {
	queryClient.setQueryData(queryKeys.cart(cart.id), cart);
	void queryClient.invalidateQueries({ queryKey: ["carts", "list"] });
	if (cart.completed) void queryClient.invalidateQueries({ queryKey: queryKeys.insights });
}

/** Em 409 (outro dispositivo alterou o carrinho), recarrega a versão do servidor. */
function onCartConflict(queryClient: QueryClient, cartId: string, error: unknown) {
	if (error instanceof ApiError && error.status === 409) {
		void queryClient.invalidateQueries({ queryKey: queryKeys.cart(cartId) });
	}
}

export function useCreateCart() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (input: CreateCartInput) => cartsApi.create(input),
		onSuccess: (cart) => onCartChanged(queryClient, cart),
	});
}

export function useUpdateCart(cartId: string) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (input: UpdateCartInput) => cartsApi.update(cartId, input),
		onSuccess: (cart) => onCartChanged(queryClient, cart),
		onError: (error) => onCartConflict(queryClient, cartId, error),
	});
}

export function useCompleteCart(cartId: string) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: () => cartsApi.complete(cartId),
		onSuccess: (cart) => onCartChanged(queryClient, cart),
		onError: (error) => onCartConflict(queryClient, cartId, error),
	});
}

export function useDeleteCart() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (cartId: string) => cartsApi.remove(cartId),
		onSuccess: (_, cartId) => {
			queryClient.removeQueries({ queryKey: queryKeys.cart(cartId) });
			void queryClient.invalidateQueries({ queryKey: ["carts", "list"] });
			void queryClient.invalidateQueries({ queryKey: queryKeys.insights });
		},
	});
}

export function useAddProduct(cartId: string) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (input: AddProductInput) => cartsApi.addProduct(cartId, input),
		onSuccess: (cart) => onCartChanged(queryClient, cart),
		onError: (error) => onCartConflict(queryClient, cartId, error),
	});
}

/**
 * Atualização OTIMISTA: marcar um item como pego reflete na hora na tela;
 * se a API falhar, o cache volta ao estado anterior.
 */
export function useUpdateProduct(cartId: string) {
	const queryClient = useQueryClient();
	const key = queryKeys.cart(cartId);

	return useMutation({
		mutationFn: ({ productId, input }: { productId: string; input: UpdateProductInput }) =>
			cartsApi.updateProduct(cartId, productId, input),
		onMutate: async ({ productId, input }) => {
			await queryClient.cancelQueries({ queryKey: key });
			const previous = queryClient.getQueryData<ShoppingCart>(key);
			if (previous) {
				queryClient.setQueryData<ShoppingCart>(key, {
					...previous,
					products: previous.products.map((p) => {
						if (p.id !== productId) return p;
						const next = { ...p, ...input };
						// Prévia do subtotal ao editar preço/quantidade; o valor oficial
						// (e o total do carrinho) chega na resposta da API, em onSuccess.
						return { ...next, subtotal: next.quantity * next.price };
					}),
				});
			}
			return { previous };
		},
		onError: (error, _vars, context) => {
			if (context?.previous) queryClient.setQueryData(key, context.previous);
			onCartConflict(queryClient, cartId, error);
		},
		onSuccess: (cart) => onCartChanged(queryClient, cart),
	});
}

export function useRemoveProduct(cartId: string) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (productId: string) => cartsApi.removeProduct(cartId, productId),
		onSuccess: (cart) => onCartChanged(queryClient, cart),
		onError: (error) => onCartConflict(queryClient, cartId, error),
	});
}

// ---------- compartilhamento ----------

/** Gera o convite. Não vai para o cache: o código é uma credencial de uso único. */
export function useCreateCartInvite(cartId: string) {
	return useMutation({
		mutationFn: () => cartsApi.createInvite(cartId),
	});
}

export function useAcceptCartInvite() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (code: string) => cartsApi.acceptInvite(code),
		onSuccess: (cart) => {
			onCartChanged(queryClient, cart);
			// O gasto do carrinho compartilhado passa a contar nos insights de quem entrou.
			void queryClient.invalidateQueries({ queryKey: queryKeys.insights });
		},
	});
}

/**
 * leaving = true: o próprio usuário sai e perde o acesso (tira o carrinho do cache).
 * leaving = false: o dono removeu o parceiro (recarrega o carrinho).
 */
export function useRemoveCartMember(cartId: string) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({ memberId }: { memberId: string; leaving: boolean }) =>
			cartsApi.removeMember(cartId, memberId),
		onSuccess: (_, { leaving }) => {
			if (leaving) {
				queryClient.removeQueries({ queryKey: queryKeys.cart(cartId) });
			} else {
				void queryClient.invalidateQueries({ queryKey: queryKeys.cart(cartId) });
			}
			void queryClient.invalidateQueries({ queryKey: ["carts", "list"] });
			void queryClient.invalidateQueries({ queryKey: queryKeys.insights });
		},
		onError: (error) => onCartConflict(queryClient, cartId, error),
	});
}
