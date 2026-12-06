import type { ShoppingCart } from "@/models/shopping-cart";

/**
 * Destaque visual dos carrinhos compartilhados nas listas: borda lateral
 * âmbar (o tema é todo em verdes, então o âmbar se distingue de "ativo" e
 * "finalizado"). A cor nunca é o único sinal: o SharedCartBadge traz ícone e texto.
 */
export function sharedCardClass(cart: Pick<ShoppingCart, "shared">): string {
	return cart.shared ? "border-l-4 border-l-warning" : "";
}

/** Link enviado ao parceiro. O código vai no FRAGMENTO (#): o navegador não o envia ao servidor. */
export function buildInviteLink(code: string): string {
	return `${window.location.origin}/join#${encodeURIComponent(code)}`;
}
