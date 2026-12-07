import { Users } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ShoppingCart } from "@/models/shopping-cart";

/**
 * Selo dos carrinhos compartilhados. Diferencia quem criou ("Compartilhado")
 * de quem foi convidado ("Compartilhado com você"). Não renderiza nada para
 * carrinhos privados.
 */
export function SharedCartBadge({
	cart,
	className,
}: {
	cart: Pick<ShoppingCart, "shared" | "role">;
	className?: string;
}) {
	if (!cart.shared) return null;

	const label = cart.role === "owner" ? "Compartilhado" : "Compartilhado com você";
	return (
		<span
			className={cn(
				"inline-flex items-center gap-1 rounded-full border border-warning bg-warning/15 px-2 py-0.5 text-xs font-medium text-foreground",
				className,
			)}
		>
			<Users className="h-3 w-3" aria-hidden="true" />
			{label}
		</span>
	);
}
