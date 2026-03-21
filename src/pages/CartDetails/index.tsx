import { useEffect, useState } from "react";
import {
	ArrowLeft,
	Plus,
	Edit3,
	Trash2,
	Check,
	ShoppingCart,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import useShoppingCartContext from "@/hooks/use-shopping-cart-context";
import type { ShoppingCart as ShoppingCartType } from "@/models/shopping-cart";
import type { Product } from "@/models/product";

export function CartDetails() {
	const navigate = useNavigate();
	const { id } = useParams();
	const [currentCart, setCurrentCart] = useState<ShoppingCartType>();
	const { items, removeProduct, editProduct, edit } = useShoppingCartContext();
	const [products, setProducts] = useState<Product[]>([]);

	const totalAmount = currentCart?.products.reduce(
		(sum, product) => sum + product.price * product.quantity,
		0
	);
	const completedItems =
		currentCart?.products.filter((p) => p.completed).length ?? 0;

	const toggleProductComplete = (productId: string) => {
		const product = products.find((prod) => prod.id === productId);
		if (!id) return;

		editProduct(id, productId, { completed: !product?.completed });
	};

	const deleteProduct = (productId: string) => {
		if (!id) return;
		removeProduct(id, productId);
		toast({
			title: "Item removed",
			description: "Product has been removed from your cart.",
		});
	};

	const completeCart = () => {
		if (!id) return;

		edit(id, {
			completed: true,
		});
		toast({
			title: "Cart completed!",
			description: `Shopping trip for "${currentCart?.name}" has been completed.`,
		});
		navigate("/");
	};

	useEffect(() => {
		const cart = items.find((cart) => cart.id === id);
		if (cart) {
			setCurrentCart(cart);
			setProducts(cart.products);
		}
	}, [id, items]);

	return (
		<div className="flex flex-col bg-background" style={{ height: "100dvh" }}>
			{/* Header */}
			<div className="shrink-0 bg-background border-b border-border">
				<div className="flex items-center gap-4 p-4">
					<Button
						variant="ghost"
						size="sm"
						onClick={() => navigate(-1)}
						className="h-8 w-8 p-0"
					>
						<ArrowLeft className="h-4 w-4" />
					</Button>
					<div className="flex-1">
						<h1 className="text-xl font-semibold text-foreground">
							{currentCart?.name}
						</h1>
						<p className="text-sm text-muted-foreground">
							{completedItems} de {products.length} itens pegos
						</p>
					</div>
				</div>
			</div>

			{/* Summary card */}
			<div className="shrink-0 px-4 pt-4 pb-2">
				<Card className="p-4">
					<div className="flex items-center justify-between">
						<div className="flex items-center gap-3">
							<div className="h-10 w-10 bg-primary/10 rounded-xl flex items-center justify-center">
								<ShoppingCart className="h-5 w-5 text-primary" />
							</div>
							<div>
								<h2 className="text-base font-semibold text-foreground">
									Total
								</h2>
								<p className="text-sm text-muted-foreground">
									{products.length} itens
								</p>
							</div>
						</div>
						<div className="text-right">
							<p className="text-2xl font-bold text-foreground">
								${totalAmount?.toFixed(2)}
							</p>
							<div className="flex items-center gap-1 justify-end mt-1">
								<div className="h-2 w-16 bg-muted rounded-full overflow-hidden">
									<div
										className="h-full transition-all duration-300 ease-in"
										style={{
											width: `${(completedItems / products.length) * 100}%`,
											background: "var(--gradient-primary)",
										}}
									/>
								</div>
								<span className="text-xs text-muted-foreground">
									{Math.round((completedItems / products.length) * 100)}%
								</span>
							</div>
						</div>
					</div>
				</Card>
			</div>

			{/* Product list header */}
			<div className="shrink-0 flex items-center justify-between px-4 py-2">
				<h3 className="text-lg font-medium text-foreground">
					Lista de Compra
				</h3>
				<Button
					onClick={() => navigate(`/add-product/${id}`)}
					size="sm"
					variant="primary"
				>
					<Plus className="h-4 w-4 mr-1" />
					Adc Item
				</Button>
			</div>

			{/* Scrollable product list */}
			<div className="flex-1 overflow-y-auto px-4 pb-2">
				<div className="flex flex-col gap-2">
					{products.map((product) => (
						<Card
							key={product.id}
							className={cn("p-3", product.completed && "opacity-60")}
						>
							<div className="flex items-center gap-3">
								<Button
									variant="ghost"
									size="sm"
									onClick={() => toggleProductComplete(product.id)}
									className={cn(
										"h-6 w-6 p-0 rounded-full border-2 transition-all duration-300 shrink-0",
										product.completed
											? "border-success bg-success text-white hover:border-success"
											: "border-muted-foreground bg-transparent hover:border-primary",
									)}
								>
									{product.completed && <Check className="h-3 w-3" />}
								</Button>

								<div className="flex-1 min-w-0">
									<h4
										className={cn(
											"font-medium truncate",
											product.completed
												? "text-muted-foreground line-through"
												: "text-foreground",
										)}
									>
										{product.name}
									</h4>
									<p className="text-sm text-muted-foreground">
										{product.quantity}x • ${product.price.toFixed(2)}
									</p>
								</div>

								<p className="font-semibold text-foreground shrink-0">
									${(product.price * product.quantity).toFixed(2)}
								</p>

								<div className="flex gap-1 shrink-0">
									<Button variant="ghost" size="sm" className="h-8 w-8 p-0">
										<Edit3 className="h-4 w-4" />
									</Button>
									<Button
										variant="ghost"
										size="sm"
										onClick={() => deleteProduct(product.id)}
										className="h-8 w-8 p-0"
									>
										<Trash2 className="h-4 w-4" />
									</Button>
								</div>
							</div>
						</Card>
					))}
				</div>
			</div>

			{/* Action buttons - above bottom nav */}
			<div className="shrink-0 px-4 pb-20 pt-2 bg-background border-t border-border">
				<div className="grid grid-cols-2 gap-3">
					<Button
						variant="outline"
						onClick={() => navigate(`/add-product/${id}`)}
						className="h-12"
					>
						<Plus className="h-4 w-4 mr-2" />
						Adc mais itens
					</Button>
					<Button
						onClick={completeCart}
						variant="primary"
						className="h-12"
						disabled={completedItems !== products.length}
					>
						<Check className="h-4 w-4 mr-2" />
						Completar compra
					</Button>
				</div>
			</div>
		</div>
	);
}
