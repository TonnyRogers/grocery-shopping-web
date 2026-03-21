import { Plus, ShoppingCart, TrendingUp, Calendar } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useNavigate } from "react-router-dom";
import useShoppingCartContext from "@/hooks/use-shopping-cart-context";

export function Dashboard() {
	const navigate = useNavigate();
	const { items, pastItems } = useShoppingCartContext();

	const totalSpentThisMonth = pastItems
		.filter((cart) => cart.completed)
		.reduce((sum, cart) => sum + cart.total, 0);

	const activeCarts = items.filter((cart) => !cart.completed);
	const completedCarts = items.filter((cart) => cart.completed);

	return (
		<div className="flex flex-col bg-background h-dvh w-full">
			{/* Header */}
			<div className="shrink-0 px-4 pt-4 pb-4 border-b border-border">
				<div className="flex items-center justify-between mb-4">
					<div>
						<h1 className="text-2xl font-bold text-foreground">Olá!👋</h1>
						<p className="text-muted-foreground text-sm">
							Pronto para sua próxima ida às compras?
						</p>
					</div>
					<div className="flex items-center gap-2 bg-primary/10 px-3 py-2 rounded-xl text-primary font-medium text-sm">
						<TrendingUp className="h-4 w-4" />
						<span>${totalSpentThisMonth.toFixed(2)}</span>
					</div>
				</div>

				{/* Quick Actions */}
				<div className="grid grid-cols-2 gap-3">
					<Button
						variant="primary"
						className="h-16 flex-col gap-2"
						onClick={() => navigate("/create-cart")}
					>
						<Plus className="h-5 w-5" />
						<span className="text-sm">Novo Carrinho</span>
					</Button>
					<Button
						variant="outline"
						className="h-16 flex-col gap-2"
						onClick={() => navigate("/insights")}
					>
						<TrendingUp className="h-5 w-5" />
						<span className="text-sm">Métricas</span>
					</Button>
				</div>
			</div>

			<div className="flex-1 overflow-y-auto px-4 pt-4 pb-20">
				{/* Active Carts */}
				{activeCarts.length > 0 && (
					<div className="mb-6">
						<h2 className="text-lg font-semibold mb-3 text-foreground">
							Carrinhos Ativos
						</h2>
						<div className="flex flex-col gap-3">
							{activeCarts.map((cart) => (
								<Card
									key={cart.id}
									className="p-4 cursor-pointer"
									onClick={() => navigate(`/cart/${cart.id}`)}
								>
									<div className="flex items-center justify-between">
										<div className="flex items-center gap-3">
											<div className="h-10 w-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
												<ShoppingCart className="h-5 w-5" />
											</div>
											<div>
												<h3 className="font-medium text-foreground">
													{cart.name}
												</h3>
												<p className="text-sm text-muted-foreground">
													{cart.itemCount} itens
												</p>
											</div>
										</div>
										<div className="text-right">
											<p className="font-semibold text-foreground">
												${cart.total.toFixed(2)}
											</p>
											<div className="flex items-center gap-1 text-xs text-muted-foreground">
												<Calendar className="h-3 w-3" />
												{cart.date}
											</div>
										</div>
									</div>
								</Card>
							))}
						</div>
					</div>
				)}

				{/* Recent Completed Carts */}
				<div className="mb-6">
					<h2 className="text-lg font-semibold mb-3 text-foreground">
						Compras Recentes
					</h2>
					<div className="flex flex-col gap-3">
						{completedCarts.slice(0, 3).map((cart) => (
							<Card
								key={cart.id}
								className="p-4 cursor-pointer opacity-75"
								onClick={() => navigate(`/cart/${cart.id}`)}
							>
								<div className="flex items-center justify-between">
									<div className="flex items-center gap-3">
										<div className="h-10 w-10 bg-success/10 rounded-xl flex items-center justify-center text-success">
											<ShoppingCart className="h-5 w-5" />
										</div>
										<div>
											<h3 className="font-medium text-foreground">
												{cart.name}
											</h3>
											<p className="text-sm text-muted-foreground">
												{cart.itemCount} itens • Finalizada
											</p>
										</div>
									</div>
									<div className="text-right">
										<p className="font-semibold text-foreground">
											${cart.total.toFixed(2)}
										</p>
										<div className="flex items-center gap-1 text-xs text-muted-foreground">
											<Calendar className="h-3 w-3" />
											{cart.date}
										</div>
									</div>
								</div>
							</Card>
						))}
					</div>
				</div>
			</div>
		</div>
	);
}
