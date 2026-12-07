import { useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/PageHeader";
import { ProductFormFields } from "@/components/ProductFormFields";
import { validateProductForm, type ProductFormValues } from "@/lib/product-form";
import { toast } from "@/hooks/use-toast";
import { useAddProduct } from "@/hooks/api/use-carts";
import { formatCurrency, toDecimalInput } from "@/lib/format";

const EMPTY_FORM: ProductFormValues = { name: "", quantity: "1", price: "" };

/** Sugestões de preenchimento rápido (preços de referência, editáveis). */
const QUICK_PRODUCTS = [
	{ name: "Banana", price: 3.5 },
	{ name: "Leite integral", price: 4.2 },
	{ name: "Pão de forma", price: 5.8 },
	{ name: "Ovos (dúzia)", price: 6.5 },
	{ name: "Abacate", price: 2.8 },
	{ name: "Iogurte", price: 7.2 },
];

export function AddProduct() {
	const navigate = useNavigate();
	const { cartId = "" } = useParams();
	const [values, setValues] = useState<ProductFormValues>(EMPTY_FORM);
	const [submitted, setSubmitted] = useState(false);
	const [formKey, setFormKey] = useState(0);
	const addProduct = useAddProduct(cartId);

	/** `addAnother`: limpa o formulário e continua na tela para cadastrar o próximo item. */
	const submit = (addAnother: boolean) => {
		setSubmitted(true);
		const { input } = validateProductForm(values);
		if (!cartId || !input) return;

		// total e itemCount do carrinho são recalculados pelo backend.
		addProduct.mutate(input, {
			onSuccess: () => {
				toast({ title: "Item adicionado", description: `${input.name} entrou na lista.` });
				if (addAnother) {
					setValues(EMPTY_FORM);
					setSubmitted(false);
					setFormKey((k) => k + 1); // remonta os campos para devolver o foco ao nome
				} else {
					navigate(-1);
				}
			},
		});
	};

	const handleSubmit = (event: FormEvent) => {
		event.preventDefault();
		submit(false);
	};

	return (
		<div className="flex h-dvh flex-col bg-background">
			<PageHeader showBack title="Adicionar item" />

			<form onSubmit={handleSubmit} noValidate className="flex min-h-0 flex-1 flex-col">
				<div className="flex-1 overflow-y-auto">
					<div className="mx-auto flex max-w-2xl flex-col gap-6 p-4">
						<Card className="p-4">
							<ProductFormFields
								key={formKey}
								idPrefix="add-product"
								values={values}
								onChange={setValues}
								showErrors={submitted}
								autoFocusName
							/>
						</Card>

						<section aria-labelledby="quick-products-title">
							<h2
								id="quick-products-title"
								className="mb-1 text-sm font-semibold uppercase tracking-wide text-muted-foreground"
							>
								Sugestões
							</h2>
							<p className="mb-3 text-sm text-muted-foreground">Toque para preencher nome e preço.</p>
							<div className="flex flex-wrap gap-2">
								{QUICK_PRODUCTS.map((product) => (
									<button
										key={product.name}
										type="button"
										onClick={() =>
											setValues((v) => ({ ...v, name: product.name, price: toDecimalInput(product.price) }))
										}
										className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-medium text-foreground transition-colors hover:bg-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97]"
									>
										{product.name}
										<span className="tabular-nums text-muted-foreground">{formatCurrency(product.price)}</span>
									</button>
								))}
							</div>
						</section>
					</div>
				</div>

				<footer className="pb-safe shrink-0 border-t border-border bg-card px-4 pt-3 shadow-float">
					<div className="mx-auto grid max-w-2xl grid-cols-2 gap-3">
						<Button
							variant="outline"
							size="lg"
							className="px-3"
							onClick={() => submit(true)}
							disabled={addProduct.isPending}
						>
							Salvar e novo
						</Button>
						<Button type="submit" variant="primary" size="lg" className="px-3" disabled={addProduct.isPending}>
							{addProduct.isPending ? "Adicionando..." : "Adicionar"}
						</Button>
					</div>
				</footer>
			</form>
		</div>
	);
}
