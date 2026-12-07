import { parseDecimal } from "@/lib/format";
import type { AddProductInput } from "@/models/product";

/** Valores crus dos campos de produto (texto, como digitados). */
export type ProductFormValues = { name: string; quantity: string; price: string };

export type ProductFormErrors = Partial<Record<keyof ProductFormValues, string>>;

/** Valida e converte os campos. `input` só existe quando tudo é válido. */
export function validateProductForm(values: ProductFormValues): {
	input: AddProductInput | null;
	errors: ProductFormErrors;
} {
	const name = values.name.trim();
	const quantity = parseDecimal(values.quantity);
	const price = parseDecimal(values.price);
	const errors: ProductFormErrors = {};

	if (!name) errors.name = "Informe o nome do item.";
	if (!(quantity > 0)) errors.quantity = "Use um número maior que zero.";
	if (values.price.trim() === "") errors.price = "Informe o preço.";
	else if (!(price > 0)) errors.price = "Use um valor maior que zero.";

	const valid = Object.keys(errors).length === 0;
	return { input: valid ? { name, quantity, price } : null, errors };
}
