import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Input, Label } from "@/components/ui/Input";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "@/hooks/use-toast";
import { useUpdateProduct } from "@/hooks/api/use-carts";
import type { Product, UpdateProductInput } from "@/models/product";

type EditProductDialogProps = {
	cartId: string;
	/** Produto em edição; `null` mantém o diálogo fechado. */
	product: Product | null;
	onClose: () => void;
};

/**
 * Edita nome, quantidade e preço de um item. Usa o mesmo PATCH do "marcar como pego";
 * `subtotal` e `total` são recalculados pela API (nunca enviados pelo cliente).
 */
export function EditProductDialog({ cartId, product, onClose }: EditProductDialogProps) {
	return (
		<Dialog open={product !== null} onOpenChange={(open) => !open && onClose()}>
			<DialogContent className="w-[calc(100%-2rem)] rounded-xl">
				<DialogHeader>
					<DialogTitle>Editar item</DialogTitle>
					<DialogDescription>Altere o nome, a quantidade ou o preço.</DialogDescription>
				</DialogHeader>
				{/* `key` reinicia o formulário a cada produto aberto. */}
				{product && (
					<EditProductForm key={product.id} cartId={cartId} product={product} onDone={onClose} />
				)}
			</DialogContent>
		</Dialog>
	);
}

function EditProductForm({
	cartId,
	product,
	onDone,
}: {
	cartId: string;
	product: Product;
	onDone: () => void;
}) {
	const [name, setName] = useState(product.name);
	const [quantity, setQuantity] = useState(String(product.quantity));
	const [price, setPrice] = useState(product.price.toFixed(2));
	const updateProduct = useUpdateProduct(cartId);

	const numQuantity = Number(quantity);
	const numPrice = Number(price);
	const isValid = name.trim() !== "" && numQuantity > 0 && numPrice > 0;

	// Envia só o que mudou: o PATCH é parcial e um corpo menor reduz conflitos.
	const changes: UpdateProductInput = {
		...(name.trim() !== product.name ? { name: name.trim() } : {}),
		...(numQuantity !== product.quantity ? { quantity: numQuantity } : {}),
		...(numPrice !== product.price ? { price: numPrice } : {}),
	};
	const hasChanges = Object.keys(changes).length > 0;

	const handleSubmit = (event: FormEvent) => {
		event.preventDefault();
		if (!isValid) return;
		if (!hasChanges) {
			onDone();
			return;
		}
		updateProduct.mutate(
			{ productId: product.id, input: changes },
			{
				onSuccess: () => {
					toast({ title: "Item atualizado", description: `${name.trim()} foi atualizado.` });
					onDone();
				},
				// Erros já viram toast no MutationCache; o diálogo fica aberto para corrigir.
			},
		);
	};

	return (
		<form onSubmit={handleSubmit} className="flex flex-col gap-4">
			<div className="flex flex-col gap-2">
				<Label htmlFor="edit-product-name">Nome</Label>
				<Input
					id="edit-product-name"
					value={name}
					onChange={(e) => setName(e.target.value)}
					autoFocus
				/>
			</div>

			<div className="grid grid-cols-2 gap-4">
				<div className="flex flex-col gap-2">
					<Label htmlFor="edit-product-quantity">Quantidade</Label>
					<Input
						id="edit-product-quantity"
						type="number"
						inputMode="decimal"
						min="0"
						step="any"
						value={quantity}
						onChange={(e) => setQuantity(e.target.value)}
					/>
				</div>
				<div className="flex flex-col gap-2">
					<Label htmlFor="edit-product-price">Preço ($)</Label>
					<Input
						id="edit-product-price"
						type="number"
						inputMode="decimal"
						min="0"
						step="0.01"
						value={price}
						onChange={(e) => setPrice(e.target.value)}
					/>
				</div>
			</div>

			<div className="bg-muted/50 rounded-xl p-4 flex justify-between items-center">
				<span className="text-sm text-muted-foreground">Custo total:</span>
				<span className="text-lg font-semibold text-foreground">
					${isValid ? (numQuantity * numPrice).toFixed(2) : "—"}
				</span>
			</div>

			<DialogFooter className="gap-2">
				<Button type="button" variant="outline" onClick={onDone}>
					Cancelar
				</Button>
				<Button type="submit" variant="primary" disabled={!isValid || updateProduct.isPending}>
					{updateProduct.isPending ? "Salvando..." : "Salvar"}
				</Button>
			</DialogFooter>
		</form>
	);
}
