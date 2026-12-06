import { useState } from "react";
import { Plus, ShoppingCart, Calendar, Search } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useNavigate } from "react-router-dom";
import { ErrorState, LoadingState } from "@/components/QueryState";
import { SharedCartBadge } from "@/components/SharedCartBadge";
import { useCarts } from "@/hooks/api/use-carts";
import { sharedCardClass } from "@/lib/cart-sharing";
import { cn } from "@/lib/utils";

export function CartsOverview() {
	const navigate = useNavigate();
	const [searchTerm, setSearchTerm] = useState("");
	const cartsQuery = useCarts();
	const items = cartsQuery.data ?? [];

	const filteredCarts = items.filter((cart) =>
		cart.name.toLowerCase().includes(searchTerm.toLowerCase())
	);

	const activeCarts = filteredCarts.filter((cart) => !cart.completed);
	const completedCarts = filteredCarts.filter((cart) => cart.completed);

	return (
		<div className="flex flex-col bg-background" style={{ height: "100dvh" }}>
			<div className="shrink-0 bg-background border-b border-border">
				<div className="p-4">
					<div className="flex items-center justify-between mb-4">
						<h1 className="text-2xl font-bold text-foreground">
							Lista de Carrinhos
						</h1>
						<Button
							onClick={() => navigate("/create-cart")}
							size="sm"
							variant="primary"
						>
							<Plus
								style={{ height: "16px", width: "16px", marginRight: "4px" }}
							/>
							Novo Carrinho
						</Button>
					</div>

					<div className="relative">
						<Search
							style={{
								position: "absolute",
								left: "12px",
								top: "50%",
								transform: "translateY(-50%)",
								height: "16px",
								width: "16px",
								color: "hsl(var(--muted-foreground))",
							}}
						/>
						<Input
							value={searchTerm}
							onChange={(e) => setSearchTerm(e.target.value)}
							placeholder="Buscar carrinho..."
							style={{ paddingLeft: "40px" }}
						/>
					</div>
				</div>
			</div>

			<div className="flex-1 overflow-y-auto pb-20">
				<div className="p-4 flex flex-col gap-6">
					{cartsQuery.isPending && <LoadingState />}
					{cartsQuery.isError && (
						<ErrorState error={cartsQuery.error} onRetry={() => void cartsQuery.refetch()} />
					)}

					{activeCarts.length > 0 && (
						<div>
							<h2 className="text-lg font-semibold mb-3 text-foreground">
								Compras em andamento ({activeCarts.length})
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
												<div className="h-12 w-12 bg-primary/10 rounded-xl flex items-center justify-center">
													<ShoppingCart
														style={{
															height: "24px",
															width: "24px",
															color: "hsl(var(--primary))",
														}}
													/>
												</div>
												<div>
													<h3 className="font-medium text-foreground">
														{cart.name}
													</h3>
													<p className="text-sm text-muted-foreground">
														{cart.itemCount} itens • Em progresso
													</p>
													<SharedCartBadge cart={cart} className="mt-1" />
												</div>
											</div>
											<div className="text-right">
												<p className="font-semibold text-foreground">
													${cart.total.toFixed(2)}
												</p>
												<div className="flex items-center gap-1 text-xs text-muted-foreground">
													<Calendar style={{ height: "12px", width: "12px" }} />
													{cart.date}
												</div>
											</div>
										</div>
									</Card>
								))}
							</div>
						</div>
					)}

					<div>
						<h2 className="text-lg font-semibold mb-3 text-foreground">
							Compras finalizadas ({completedCarts.length})
						</h2>
						<div className="flex flex-col gap-3">
							{completedCarts.map((cart) => (
								<Card
									key={cart.id}
									className={cn("p-4 cursor-pointer opacity-80", sharedCardClass(cart))}
									onClick={() => navigate(`/cart/${cart.id}`)}
								>
									<div className="flex items-center justify-between">
										<div className="flex items-center gap-3">
											<div className="h-12 w-12 bg-success/10 rounded-xl flex items-center justify-center">
												<ShoppingCart
													style={{
														height: "24px",
														width: "24px",
														color: "hsl(var(--success))",
													}}
												/>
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
												<Calendar style={{ height: "12px", width: "12px" }} />
												{cart.date}
											</div>
										</div>
									</div>
								</Card>
							))}
						</div>
					</div>

					{cartsQuery.isSuccess && filteredCarts.length === 0 && (
						<div className="text-center py-12">
							<div className="h-20 w-20 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
								<ShoppingCart
									style={{
										height: "40px",
										width: "40px",
										color: "hsl(var(--muted-foreground))",
									}}
								/>
							</div>
							<h3 className="text-lg font-medium text-foreground mb-2">
								{searchTerm ? "No carts found" : "No shopping carts yet"}
							</h3>
							<p className="text-muted-foreground mb-6">
								{searchTerm
									? `No carts match "${searchTerm}"`
									: "Create your first shopping cart to get started"}
							</p>
							<Button
								onClick={() => navigate("/create-cart")}
								variant="primary"
							>
								<Plus
									style={{
										height: "16px",
										width: "16px",
										marginRight: "8px",
									}}
								/>
								Create Your First Cart
							</Button>
						</div>
					)}
				</div>
			</div>
		</div>
	);
}
