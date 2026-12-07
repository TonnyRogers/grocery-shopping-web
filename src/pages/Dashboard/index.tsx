import { Plus, ShoppingCart, TrendingUp, Calendar, LogOut } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useNavigate } from "react-router-dom";
import { ErrorState, LoadingState } from "@/components/QueryState";
import { SharedCartBadge } from "@/components/SharedCartBadge";
import { useCarts, useSpendingInsights } from "@/hooks/api/use-carts";
import { sharedCardClass } from "@/lib/cart-sharing";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";

export function Dashboard() {
	const navigate = useNavigate();
	const { user, signOut } = useAuth();
	const activeQuery = useCarts("active");
	const completedQuery = useCarts("completed");
	const insightsQuery = useSpendingInsights(2);

	const totalSpentThisMonth = insightsQuery.data?.currentMonthTotal ?? 0;
	const activeCarts = activeQuery.data ?? [];
	const completedCarts = completedQuery.data ?? [];
	const firstName = user?.name?.split(" ")[0];

	return (
		<div className="flex flex-col bg-background h-dvh w-full">
			{/* Header */}
			<div className="shrink-0 px-4 pt-4 pb-4 border-b border-border">
				<div className="flex items-center justify-between mb-4">
					<div>
						<h1 className="text-2xl font-bold text-foreground">
							Olá{firstName ? `, ${firstName}` : ""}!👋
						</h1>
						<p className="text-muted-foreground text-sm">
							Pronto para sua próxima ida às compras?
						</p>
					</div>
					<div className="flex items-center gap-2">
						<div className="flex items-center gap-2 bg-primary/10 px-3 py-2 rounded-xl text-primary font-medium text-sm">
							<TrendingUp className="h-4 w-4" />
							<span>${totalSpentThisMonth.toFixed(2)}</span>
						</div>
						<Button
							variant="ghost"
							size="sm"
							className="h-8 w-8 p-0"
							aria-label="Sair"
							onClick={() => void signOut()}
						>
							<LogOut className="h-4 w-4" />
						</Button>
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
				{(activeQuery.isPending || completedQuery.isPending) && <LoadingState />}
				{(activeQuery.isError || completedQuery.isError) && (
					<ErrorState
						error={activeQuery.error ?? completedQuery.error}
						onRetry={() => {
							void activeQuery.refetch();
							void completedQuery.refetch();
						}}
					/>
				)}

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
									className={cn("p-4 cursor-pointer", sharedCardClass(cart))}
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
												<SharedCartBadge cart={cart} className="mt-1" />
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
								className={cn("p-4 cursor-pointer opacity-75", sharedCardClass(cart))}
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
											<SharedCartBadge cart={cart} className="mt-1" />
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
