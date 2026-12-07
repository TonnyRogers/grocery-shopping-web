import { useState } from "react";
import { Plus, Search, SearchX, ShoppingBasket } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { CartListItem } from "@/components/CartListItem";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { ErrorState, LoadingState } from "@/components/QueryState";
import { useCarts } from "@/hooks/api/use-carts";
import type { ShoppingCart } from "@/models/shopping-cart";

export function CartsOverview() {
	const navigate = useNavigate();
	const [searchTerm, setSearchTerm] = useState("");
	const cartsQuery = useCarts();
	const items = cartsQuery.data ?? [];

	const filteredCarts = items.filter((cart) =>
		cart.name.toLocaleLowerCase("pt-BR").includes(searchTerm.trim().toLocaleLowerCase("pt-BR")),
	);
	const activeCarts = filteredCarts.filter((cart) => !cart.completed);
	const completedCarts = filteredCarts.filter((cart) => cart.completed);

	return (
		<div className="flex h-dvh flex-col bg-background">
			<PageHeader
				title="Carrinhos"
				actions={
					<Button variant="primary" size="sm" onClick={() => navigate("/create-cart")}>
						<Plus className="h-4 w-4" />
						Novo
					</Button>
				}
			>
				{items.length > 0 && (
					<div className="relative">
						<Search
							className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
							aria-hidden="true"
						/>
						<Input
							type="search"
							value={searchTerm}
							onChange={(e) => setSearchTerm(e.target.value)}
							placeholder="Buscar carrinho"
							aria-label="Buscar carrinho pelo nome"
							enterKeyHint="search"
							className="h-11 pl-10"
						/>
					</div>
				)}
			</PageHeader>

			<main className="pb-nav flex-1 overflow-y-auto">
				<div className="mx-auto flex max-w-2xl flex-col gap-6 p-4">
					{cartsQuery.isPending && <LoadingState />}
					{cartsQuery.isError && <ErrorState error={cartsQuery.error} onRetry={() => void cartsQuery.refetch()} />}

					<CartSection id="active" title="Em andamento" carts={activeCarts} />
					<CartSection id="completed" title="Finalizadas" carts={completedCarts} />

					{cartsQuery.isSuccess && filteredCarts.length === 0 && (
						searchTerm ? (
							<EmptyState
								icon={SearchX}
								title="Nenhum carrinho encontrado"
								description={`Nenhum carrinho com "${searchTerm.trim()}" no nome.`}
								action={
									<Button variant="outline" onClick={() => setSearchTerm("")}>
										Limpar busca
									</Button>
								}
							/>
						) : (
							<EmptyState
								icon={ShoppingBasket}
								title="Nenhum carrinho ainda"
								description="Crie seu primeiro carrinho para começar a montar a lista."
								action={
									<Button variant="primary" size="lg" onClick={() => navigate("/create-cart")}>
										<Plus className="h-5 w-5" />
										Criar primeiro carrinho
									</Button>
								}
							/>
						)
					)}
				</div>
			</main>
		</div>
	);
}

function CartSection({ id, title, carts }: { id: string; title: string; carts: ShoppingCart[] }) {
	if (carts.length === 0) return null;
	return (
		<section aria-labelledby={`${id}-carts-title`}>
			<h2
				id={`${id}-carts-title`}
				className="mb-3 flex items-baseline justify-between text-lg font-semibold text-foreground"
			>
				{title}
				<span className="text-sm font-medium tabular-nums text-muted-foreground">{carts.length}</span>
			</h2>
			<ul className="flex flex-col gap-2">
				{carts.map((cart) => (
					<CartListItem key={cart.id} cart={cart} />
				))}
			</ul>
		</section>
	);
}
