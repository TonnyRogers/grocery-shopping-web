import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { FieldError, Input, Label } from "@/components/ui/Input";
import { formatCurrency, formatQuantity, parseDecimal } from "@/lib/format";
import { validateProductForm, type ProductFormValues } from "@/lib/product-form";

type ProductFormFieldsProps = {
	idPrefix: string;
	values: ProductFormValues;
	onChange: (values: ProductFormValues) => void;
	/** Mostra os erros (normalmente só depois da primeira tentativa de salvar). */
	showErrors: boolean;
	autoFocusName?: boolean;
};

/** Campos de nome, quantidade e preço, compartilhados entre "Adicionar" e "Editar item". */
export function ProductFormFields({ idPrefix, values, onChange, showErrors, autoFocusName }: ProductFormFieldsProps) {
	const { input, errors } = validateProductForm(values);
	const visibleErrors = showErrors ? errors : {};
	const set = (field: keyof ProductFormValues) => (value: string) => onChange({ ...values, [field]: value });
	const ids = {
		name: `${idPrefix}-name`,
		quantity: `${idPrefix}-quantity`,
		price: `${idPrefix}-price`,
	};

	return (
		<div className="flex flex-col gap-5">
			<div className="flex flex-col gap-2">
				<Label htmlFor={ids.name}>Nome do item</Label>
				<Input
					id={ids.name}
					value={values.name}
					onChange={(e) => set("name")(e.target.value)}
					placeholder="Ex.: Arroz 5 kg"
					autoComplete="off"
					enterKeyHint="next"
					autoFocus={autoFocusName}
					aria-invalid={Boolean(visibleErrors.name)}
					aria-describedby={`${ids.name}-error`}
				/>
				<FieldError id={`${ids.name}-error`}>{visibleErrors.name}</FieldError>
			</div>

			<div className="grid grid-cols-2 gap-3">
				<div className="flex flex-col gap-2">
					<Label htmlFor={ids.quantity}>Quantidade</Label>
					<QuantityStepper
						id={ids.quantity}
						value={values.quantity}
						onChange={set("quantity")}
						invalid={Boolean(visibleErrors.quantity)}
					/>
					<FieldError id={`${ids.quantity}-error`}>{visibleErrors.quantity}</FieldError>
				</div>

				<div className="flex flex-col gap-2">
					<Label htmlFor={ids.price}>Preço unitário</Label>
					<div className="relative">
						<span
							className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-base text-muted-foreground"
							aria-hidden="true"
						>
							R$
						</span>
						<Input
							id={ids.price}
							inputMode="decimal"
							value={values.price}
							onChange={(e) => set("price")(e.target.value)}
							placeholder="0,00"
							autoComplete="off"
							enterKeyHint="done"
							className="pl-10 tabular-nums"
							aria-invalid={Boolean(visibleErrors.price)}
							aria-describedby={`${ids.price}-error`}
						/>
					</div>
					<FieldError id={`${ids.price}-error`}>{visibleErrors.price}</FieldError>
				</div>
			</div>

			<div className="flex items-center justify-between rounded-xl bg-accent px-4 py-3" aria-live="polite">
				<span className="text-sm text-accent-foreground">
					{input ? `${formatQuantity(input.quantity)} × ${formatCurrency(input.price)}` : "Subtotal"}
				</span>
				<span className="text-lg font-bold tabular-nums text-accent-foreground">
					{input ? formatCurrency(input.quantity * input.price) : "—"}
				</span>
			</div>
		</div>
	);
}

/** Campo de quantidade com botões − e +. Aceita decimais (ex.: 1,5 kg). */
export function QuantityStepper({
	id,
	value,
	onChange,
	invalid,
}: {
	id: string;
	value: string;
	onChange: (value: string) => void;
	invalid?: boolean;
}) {
	const current = parseDecimal(value);
	const step = (delta: number) => {
		const base = Number.isFinite(current) ? current : 0;
		const next = Math.max(1, Math.round((base + delta) * 1000) / 1000);
		onChange(formatQuantity(next));
	};

	return (
		<div className="flex items-center gap-1">
			<Button
				variant="outline"
				size="icon"
				onClick={() => step(-1)}
				disabled={!(current > 1)}
				aria-label="Diminuir quantidade"
				aria-controls={id}
			>
				<Minus className="h-4 w-4" />
			</Button>
			<Input
				id={id}
				inputMode="decimal"
				value={value}
				onChange={(e) => onChange(e.target.value)}
				onFocus={(e) => e.currentTarget.select()}
				autoComplete="off"
				className="min-w-0 px-1 text-center tabular-nums"
				aria-invalid={invalid}
				aria-describedby={`${id}-error`}
			/>
			<Button variant="outline" size="icon" onClick={() => step(1)} aria-label="Aumentar quantidade" aria-controls={id}>
				<Plus className="h-4 w-4" />
			</Button>
		</div>
	);
}
