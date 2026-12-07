import type { SpendingInsights } from "@/models/insights";
import type { AddProductInput, UpdateProductInput } from "@/models/product";
import type {
	CartInvite,
	CartStatus,
	CreateCartInput,
	ShoppingCart,
	UpdateCartInput,
} from "@/models/shopping-cart";
import { apiRequest } from "./http-client";

/** Funções finas, uma por endpoint (ver docs/architecture.md do backend, seção 6). */
export const cartsApi = {
	list: (status?: CartStatus, signal?: AbortSignal) =>
		apiRequest<ShoppingCart[]>(`/v1/carts?limit=100${status ? `&status=${status}` : ""}`, {
			signal,
		}),

	get: (cartId: string, signal?: AbortSignal) =>
		apiRequest<ShoppingCart>(`/v1/carts/${encodeURIComponent(cartId)}`, { signal }),

	create: (input: CreateCartInput) =>
		apiRequest<ShoppingCart>("/v1/carts", { method: "POST", body: input }),

	update: (cartId: string, input: UpdateCartInput) =>
		apiRequest<ShoppingCart>(`/v1/carts/${encodeURIComponent(cartId)}`, {
			method: "PATCH",
			body: input,
		}),

	remove: (cartId: string) =>
		apiRequest<void>(`/v1/carts/${encodeURIComponent(cartId)}`, { method: "DELETE" }),

	complete: (cartId: string) =>
		apiRequest<ShoppingCart>(`/v1/carts/${encodeURIComponent(cartId)}/complete`, {
			method: "POST",
		}),

	addProduct: (cartId: string, input: AddProductInput) =>
		apiRequest<ShoppingCart>(`/v1/carts/${encodeURIComponent(cartId)}/products`, {
			method: "POST",
			body: input,
		}),

	updateProduct: (cartId: string, productId: string, input: UpdateProductInput) =>
		apiRequest<ShoppingCart>(
			`/v1/carts/${encodeURIComponent(cartId)}/products/${encodeURIComponent(productId)}`,
			{ method: "PATCH", body: input },
		),

	removeProduct: (cartId: string, productId: string) =>
		apiRequest<ShoppingCart>(
			`/v1/carts/${encodeURIComponent(cartId)}/products/${encodeURIComponent(productId)}`,
			{ method: "DELETE" },
		),

	// ---------- compartilhamento ----------

	createInvite: (cartId: string) =>
		apiRequest<CartInvite>(`/v1/carts/${encodeURIComponent(cartId)}/invites`, {
			method: "POST",
		}),

	/** O código vai no corpo (não na URL), para não parar em logs de acesso. */
	acceptInvite: (code: string) =>
		apiRequest<ShoppingCart>("/v1/cart-invites/accept", { method: "POST", body: { code } }),

	/** memberId = o próprio usuário: sair do carrinho. Outro id: o dono removendo o parceiro. */
	removeMember: (cartId: string, memberId: string) =>
		apiRequest<void>(
			`/v1/carts/${encodeURIComponent(cartId)}/members/${encodeURIComponent(memberId)}`,
			{ method: "DELETE" },
		),
};

export const insightsApi = {
	spending: (months: number, signal?: AbortSignal) =>
		apiRequest<SpendingInsights>(`/v1/insights/spending?months=${months}`, { signal }),
};
