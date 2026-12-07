import { useState } from "react";
import {
	Check,
	CheckCircle2,
	ChevronDown,
	ListPlus,
	MoreVertical,
	Pencil,
	Plus,
	Trash2,
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ToastAction } from "@/components/ui/toast";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { ErrorState, LoadingState } from "@/components/QueryState";
import { CartSharingPanel } from "@/components/CartSharingPanel";
import { SharedCartBadge } from "@/components/SharedCartBadge";
import { EditProductDialog } from "@/components/EditProductDialog";
import { toast } from "@/hooks/use-toast";
import {
	useAddProduct,
	useCart,
	useCompleteCart,
	useRemoveProduct,
	useUpdateProduct,
} from "@/hooks/api/use-carts";
import { formatCurrency, formatQuantity, formatShortDate, pluralize } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Product } from "@/models/product";

export function CartDetails() {
	const navigate = useNavigate();
	const { id = "" } = useParams();
	const cartQuery = useCart(id);
	const addProduct = useAddProduct(id);
	const updateProduct = useUpdateProduct(id);
	const removeProduct = useRemoveProduct(id);
	const completeCartMutation = useCompleteCart(id);
	const [editingProduct, setEditingProduct] = useState<Product | null>(null);
	const [showCompleted, setShowCompleted] = useState(true);
	const [confirmingFinish, setConfirmingFinish] = useState(false);

	const currentCart = cartQuery.data;
	const products = currentCart?.products ?? [];
	const isReadOnly = currentCart?.completed ?? false;
	const pendingProducts = products.filter((p) => !p.completed);
	const completedProducts = products.filter((p) => p.completed);
	const progress = products.length > 0 ? (completedProducts.length / products.length) * 100 : 0;
	const canFinish = products.length > 0 && pendingProducts.length === 0;
	// Sem itens, o estado vazio já oferece "Adicionar primeiro item" e não há o que finalizar.
	const hasFooter = !isReadOnly && products.length > 0;
	const goToAddProduct = () => navigate(`/add-product/${id}`);

	const toggleProductComplete = (product: Product) => {
		if (isReadOnly) return;
		updateProduct.mutate({ productId: product.id, input: { completed: !product.completed } });
	};

	/** "Desfazer" recria o item (a API não tem lixeira) e restaura o "pego", se era o caso. */
	const restoreProduct = (product: Product, knownIds: Set<string>) => {
		addProduct.mutate(
			{ name: product.name, quantity: product.quantity, price: product.price },
			{
				onSuccess: (cart) => {
					if (!product.completed) return;
					const restored = cart.products.find((p) => !knownIds.has(p.id) && p.name === product.name);
					if (restored) updateProduct.mutate({ productId: restored.id, input: { completed: true } });
				},
			},
		);
	};

	const deleteProduct = (product: Product) => {
		const knownIds = new Set(products.map((p) => p.id));
		removeProduct.mutate(product.id, {
			onSuccess: () =>
				toast({
					title: "Item removido",
					description: `${product.name} saiu da lista.`,
					action: (
						<ToastAction altText="Desfazer remoção" onClick={() => restoreProduct(product, knownIds)}>
							Desfazer
						</ToastAction>
					),
				}),
		});
	};

	const completeCart = () => {
		completeCartMutation.mutate(undefined, {
			onSuccess: (cart) => {
				toast({
					title: "Compra finalizada!",
					description: `"${cart.name}" foi para o histórico.`,
				});
				navigate("/");
			},
		});
	};

	if (!currentCart) {
		return (
			<div className="flex h-dvh flex-col bg-background">
				<PageHeader showBack title="Carrinho" />
				{cartQuery.isError ? (
					<ErrorState error={cartQuery.error} onRetry={() => void cartQuery.refetch()} />
				) : (
					<LoadingState />
				)}
			</div>
		);
	}

	const renderRow = (product: Product) => (
		<ProductRow
			key={product.id}
			product={product}
			readOnly={isReadOnly}
			onToggle={() => toggleProductComplete(product)}
			onEdit={() => setEditingProduct(product)}
			onDelete={() => deleteProduct(product)}
		/>
	);

	return (
		<div className="flex h-dvh flex-col bg-background">
			<PageHeader
				showBack
				title={currentCart.name}
				subtitle={
					<span className="flex flex-wrap items-center gap-x-2 gap-y-1">
						<span>{formatShortDate(currentCart.date)}</span>
						<SharedCartBadge cart={currentCart} />
					</span>
				}
			/>

			<main className={cn("flex-1 overflow-y-auto", !hasFooter && "pb-nav")}>
				<div className="mx-auto flex max-w-2xl flex-col gap-4 p-4">
					{/* Resumo */}
					<Card className="p-4">
						<div className="flex items-end justify-between gap-3">
							<div>
								<p className="text-sm text-muted-foreground">Total da compra</p>
								<p className="text-3xl font-bold tracking-tight tabular-nums text-foreground">
									{formatCurrency(currentCart.total)}
								</p>
							</div>
							{isReadOnly ? (
								<span className="inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-1 text-xs font-semibold text-accent-foreground">
									<CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
									Finalizada
								</span>
							) : (
								<span className="text-sm text-muted-foreground">
									{pluralize(products.length, "item", "itens")}
								</span>
							)}
						</div>
						{products.length > 0 && (
							<div className="mt-4">
								<div className="mb-1.5 flex justify-between text-xs font-medium text-muted-foreground">
									<span>
										{completedProducts.length} de {products.length} no carrinho
									</span>
									<span className="tabular-nums">{Math.round(progress)}%</span>
								</div>
								<div
									className="h-2 overflow-hidden rounded-full bg-muted"
									role="progressbar"
									aria-label="Itens já no carrinho"
									aria-valuemin={0}
									aria-valuemax={100}
									aria-valuenow={Math.round(progress)}
								>
									<div
										className="h-full rounded-full bg-primary transition-[width] duration-300"
										style={{ width: `${progress}%` }}
									/>
								</div>
							</div>
						)}
					</Card>

					<CartSharingPanel cart={currentCart} />

					{products.length === 0 ? (
						<EmptyState
							icon={ListPlus}
							title="Sua lista está vazia"
							description={
								isReadOnly
									? "Esta compra foi finalizada sem itens."
									: "Adicione o que você precisa comprar e marque cada item ao colocá-lo no carrinho."
							}
							action={
								!isReadOnly && (
									<Button variant="primary" size="lg" onClick={goToAddProduct}>
										<Plus className="h-5 w-5" />
										Adicionar primeiro item
									</Button>
								)
							}
						/>
					) : (
						<>
							{/* A comprar */}
							<section aria-labelledby="pending-title">
								<h2
									id="pending-title"
									className="mb-2 flex items-baseline justify-between text-sm font-semibold uppercase tracking-wide text-muted-foreground"
								>
									<span>A comprar</span>
									<span className="tabular-nums">{pendingProducts.length}</span>
								</h2>
								{pendingProducts.length > 0 ? (
									<ul className="flex flex-col gap-2">{pendingProducts.map(renderRow)}</ul>
								) : (
									<p className="rounded-2xl border border-dashed border-border px-4 py-5 text-center text-sm text-muted-foreground">
										{isReadOnly ? "Todos os itens foram comprados." : "Tudo no carrinho! Agora é só finalizar a compra."}
									</p>
								)}
							</section>

							{/* No carrinho */}
							{completedProducts.length > 0 && (
								<section aria-labelledby="completed-title">
									<h2 id="completed-title">
										<button
											type="button"
											onClick={() => setShowCompleted((v) => !v)}
											aria-expanded={showCompleted}
											aria-controls="completed-list"
											className="mb-2 flex min-h-11 w-full cursor-pointer items-center justify-between rounded-lg text-sm font-semibold uppercase tracking-wide text-muted-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
										>
											<span>No carrinho</span>
											<span className="flex items-center gap-1 tabular-nums">
												{completedProducts.length}
												<ChevronDown
													className={cn("h-4 w-4 transition-transform", showCompleted && "rotate-180")}
													aria-hidden="true"
												/>
											</span>
										</button>
									</h2>
									{showCompleted && (
										<ul id="completed-list" className="flex flex-col gap-2">
											{completedProducts.map(renderRow)}
										</ul>
									)}
								</section>
							)}
						</>
					)}
				</div>
			</main>

			{/* Ações fixas, logo acima da navegação inferior */}
			{hasFooter && (
				<footer className="mb-nav shrink-0 border-t border-border bg-card px-4 py-3 shadow-float">
					<div className="mx-auto grid max-w-2xl grid-cols-2 gap-3">
						<Button variant="outline" size="lg" onClick={goToAddProduct} className="px-3">
							<Plus className="h-5 w-5" />
							Adicionar item
						</Button>
						<Button
							variant="primary"
							size="lg"
							onClick={() => setConfirmingFinish(true)}
							disabled={!canFinish || completeCartMutation.isPending}
							className="px-3"
						>
							{canFinish ? (
								<>
									<Check className="h-5 w-5" />
									{completeCartMutation.isPending ? "Finalizando..." : "Finalizar compra"}
								</>
							) : (
								`Faltam ${pluralize(pendingProducts.length, "item", "itens")}`
							)}
						</Button>
					</div>
				</footer>
			)}

			<ConfirmDialog
				open={confirmingFinish}
				onOpenChange={setConfirmingFinish}
				title="Finalizar compra?"
				description={`O total de ${formatCurrency(currentCart.total)} vai para o histórico e a lista não poderá mais ser editada.`}
				confirmLabel="Finalizar"
				onConfirm={completeCart}
			/>

			<EditProductDialog
				cartId={id}
				product={isReadOnly ? null : editingProduct}
				onClose={() => setEditingProduct(null)}
			/>
		</div>
	);
}

function ProductRow({
	product,
	readOnly,
	onToggle,
	onEdit,
	onDelete,
}: {
	product: Product;
	readOnly: boolean;
	onToggle: () => void;
	onEdit: () => void;
	onDelete: () => void;
}) {
	return (
		<li
			className={cn(
				"flex items-center rounded-2xl border border-border transition-colors",
				product.completed ? "bg-muted/60" : "bg-card shadow-soft",
			)}
		>
			{/* A linha inteira marca/desmarca: alvo de toque grande, fácil de usar com uma mão. */}
			<button
				type="button"
				role="checkbox"
				aria-checked={product.completed}
				onClick={onToggle}
				disabled={readOnly}
				className="flex min-h-16 min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-2xl py-2.5 pl-3 pr-2 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default"
			>
				<span
					className={cn(
						"flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
						product.completed
							? "border-success bg-success text-success-foreground"
							: "border-muted-foreground/60 bg-card",
					)}
					aria-hidden="true"
				>
					{product.completed && <Check className="h-4 w-4" strokeWidth={3} />}
				</span>
				<span className="min-w-0 flex-1">
					<span
						className={cn(
							"block font-medium leading-snug line-clamp-2 break-words",
							product.completed ? "text-muted-foreground line-through" : "text-foreground",
						)}
					>
						{product.name}
					</span>
					<span className="block text-sm tabular-nums text-muted-foreground">
						{formatQuantity(product.quantity)} × {formatCurrency(product.price)}
					</span>
				</span>
				<span
					className={cn(
						"shrink-0 font-semibold tabular-nums",
						product.completed ? "text-muted-foreground" : "text-foreground",
					)}
				>
					{formatCurrency(product.subtotal)}
				</span>
			</button>

			{!readOnly && (
				// modal={false}: evita que o diálogo de edição, aberto pelo menu, herde o bloqueio de ponteiro do menu.
				<DropdownMenu modal={false}>
					<DropdownMenuTrigger asChild>
						<Button
							variant="ghost"
							size="icon"
							className="mr-1 text-muted-foreground"
							aria-label={`Opções de ${product.name}`}
						>
							<MoreVertical className="h-5 w-5" />
						</Button>
					</DropdownMenuTrigger>
					<DropdownMenuContent align="end" className="min-w-44 rounded-xl p-1 shadow-lg">
						<DropdownMenuItem onSelect={onEdit} className="min-h-11 gap-3 rounded-lg px-3 text-base">
							<Pencil className="h-4 w-4" />
							Editar
						</DropdownMenuItem>
						<DropdownMenuItem
							onSelect={onDelete}
							className="min-h-11 gap-3 rounded-lg px-3 text-base text-destructive focus:text-destructive"
						>
							<Trash2 className="h-4 w-4" />
							Remover
						</DropdownMenuItem>
					</DropdownMenuContent>
				</DropdownMenu>
			)}
		</li>
	);
}
