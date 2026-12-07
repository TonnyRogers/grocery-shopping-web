import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { ProductFormFields } from "@/components/ProductFormFields";
import { validateProductForm, type ProductFormValues } from "@/lib/product-form";
import { toast } from "@/hooks/use-toast";
import { useUpdateProduct } from "@/hooks/api/use-carts";
import { formatQuantity, toDecimalInput } from "@/lib/format";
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
			<DialogContent>
				<DialogHeader className="pr-8 text-left">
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
	const [values, setValues] = useState<ProductFormValues>({
		name: product.name,
		quantity: formatQuantity(product.quantity),
		price: toDecimalInput(product.price),
	});
	const [submitted, setSubmitted] = useState(false);
	const updateProduct = useUpdateProduct(cartId);
	const { input } = validateProductForm(values);

	const handleSubmit = (event: FormEvent) => {
		event.preventDefault();
		setSubmitted(true);
		if (!input) return;

		// Envia só o que mudou: o PATCH é parcial e um corpo menor reduz conflitos.
		const changes: UpdateProductInput = {
			...(input.name !== product.name ? { name: input.name } : {}),
			...(input.quantity !== product.quantity ? { quantity: input.quantity } : {}),
			...(input.price !== product.price ? { price: input.price } : {}),
		};
		if (Object.keys(changes).length === 0) {
			onDone();
			return;
		}

		updateProduct.mutate(
			{ productId: product.id, input: changes },
			{
				onSuccess: () => {
					toast({ title: "Item atualizado", description: `${input.name} foi atualizado.` });
					onDone();
				},
				// Erros já viram toast no MutationCache; o diálogo fica aberto para corrigir.
			},
		);
	};

	return (
		<form onSubmit={handleSubmit} className="flex flex-col gap-6" noValidate>
			<ProductFormFields idPrefix="edit-product" values={values} onChange={setValues} showErrors={submitted} />

			<DialogFooter className="gap-2">
				<Button variant="outline" onClick={onDone}>
					Cancelar
				</Button>
				<Button type="submit" variant="primary" disabled={updateProduct.isPending}>
					{updateProduct.isPending ? "Salvando..." : "Salvar alterações"}
				</Button>
			</DialogFooter>
		</form>
	);
}
