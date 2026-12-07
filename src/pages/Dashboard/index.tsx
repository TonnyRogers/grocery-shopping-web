import { BarChart3, LogOut, Plus, ShoppingBasket } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { CartListItem } from "@/components/CartListItem";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { ErrorState, LoadingState } from "@/components/QueryState";
import { useCarts, useSpendingInsights } from "@/hooks/api/use-carts";
import { useAuth } from "@/hooks/use-auth";
import { formatCurrency } from "@/lib/format";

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
	const isLoaded = activeQuery.isSuccess && completedQuery.isSuccess;

	return (
		<div className="flex h-dvh w-full flex-col bg-background">
			<PageHeader
				title={`Olá${firstName ? `, ${firstName}` : ""}!`}
				subtitle="Pronto para a próxima ida ao mercado?"
				actions={
					<Button variant="ghost" size="icon" aria-label="Sair da conta" onClick={() => void signOut()}>
						<LogOut className="h-5 w-5" />
					</Button>
				}
			/>

			<main className="pb-nav flex-1 overflow-y-auto">
				<div className="mx-auto flex max-w-2xl flex-col gap-6 p-4">
					{/* Destaque do mês */}
					<Link
						to="/insights"
						className="block rounded-2xl bg-primary p-4 text-primary-foreground shadow-glow focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
					>
						<span className="flex items-center justify-between text-sm font-medium opacity-90">
							Gasto neste mês
							<BarChart3 className="h-5 w-5" aria-hidden="true" />
						</span>
						<span className="mt-1 block text-3xl font-bold tracking-tight tabular-nums">
							{formatCurrency(totalSpentThisMonth)}
						</span>
						<span className="mt-1 block text-sm opacity-90">Ver detalhes dos gastos →</span>
					</Link>

					<Button variant="outline" size="lg" className="w-full" onClick={() => navigate("/create-cart")}>
						<Plus className="h-5 w-5" />
						Novo carrinho
					</Button>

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

					{activeCarts.length > 0 && (
						<section aria-labelledby="active-carts-title">
							<h2 id="active-carts-title" className="mb-3 text-lg font-semibold text-foreground">
								Em andamento
							</h2>
							<ul className="flex flex-col gap-2">
								{activeCarts.map((cart) => (
									<CartListItem key={cart.id} cart={cart} />
								))}
							</ul>
						</section>
					)}

					{completedCarts.length > 0 && (
						<section aria-labelledby="recent-carts-title">
							<div className="mb-3 flex items-baseline justify-between">
								<h2 id="recent-carts-title" className="text-lg font-semibold text-foreground">
									Compras recentes
								</h2>
								<Link to="/carts" className="text-sm font-semibold text-primary hover:underline">
									Ver todas
								</Link>
							</div>
							<ul className="flex flex-col gap-2">
								{completedCarts.slice(0, 3).map((cart) => (
									<CartListItem key={cart.id} cart={cart} />
								))}
							</ul>
						</section>
					)}

					{isLoaded && activeCarts.length === 0 && completedCarts.length === 0 && (
						<EmptyState
							icon={ShoppingBasket}
							title="Nenhuma compra ainda"
							description="Crie seu primeiro carrinho e monte a lista antes de ir ao mercado."
							action={
								<Button variant="primary" size="lg" onClick={() => navigate("/create-cart")}>
									<Plus className="h-5 w-5" />
									Criar primeiro carrinho
								</Button>
							}
						/>
					)}
				</div>
			</main>
		</div>
	);
}
