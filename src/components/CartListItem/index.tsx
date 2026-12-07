import { CheckCircle2, ChevronRight, ShoppingCart } from "lucide-react";
import { Link } from "react-router-dom";
import { SharedCartBadge } from "@/components/SharedCartBadge";
import { sharedCardClass } from "@/lib/cart-sharing";
import { formatCurrency, formatShortDate, pluralize } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ShoppingCart as Cart } from "@/models/shopping-cart";

/** Linha de carrinho usada nas listas (Início e Carrinhos). É um link: abre o detalhe. */
export function CartListItem({ cart }: { cart: Cart }) {
	const Icon = cart.completed ? CheckCircle2 : ShoppingCart;

	return (
		<li>
			<Link
				to={`/cart/${cart.id}`}
				className={cn(
					"flex min-h-18 items-center gap-3 rounded-2xl border border-border bg-card p-3 shadow-soft transition-colors",
					"hover:bg-accent/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.99]",
					sharedCardClass(cart),
				)}
			>
				<span
					className={cn(
						"flex h-11 w-11 shrink-0 items-center justify-center rounded-xl",
						cart.completed ? "bg-muted text-muted-foreground" : "bg-accent text-accent-foreground",
					)}
					aria-hidden="true"
				>
					<Icon className="h-5 w-5" />
				</span>

				<span className="min-w-0 flex-1">
					<span className="block font-semibold leading-snug text-foreground line-clamp-2 break-words">
						{cart.name}
					</span>
					<span className="block text-sm text-muted-foreground">
						{formatShortDate(cart.date)} · {pluralize(cart.itemCount, "item", "itens")}
					</span>
					<SharedCartBadge cart={cart} className="mt-1" />
				</span>

				<span className="shrink-0 text-right font-semibold tabular-nums text-foreground">
					{formatCurrency(cart.total)}
				</span>
				<ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
			</Link>
		</li>
	);
}
