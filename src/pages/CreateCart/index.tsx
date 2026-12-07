import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { FieldError, Input, Label } from "@/components/ui/Input";
import { PageHeader } from "@/components/PageHeader";
import { toast } from "@/hooks/use-toast";
import { useCreateCart } from "@/hooks/api/use-carts";

/** Data local (não UTC) no formato YYYY-MM-DD, para o input type="date". */
function today() {
	const now = new Date();
	const offset = now.getTimezoneOffset() * 60_000;
	return new Date(now.getTime() - offset).toISOString().split("T")[0];
}

const QUICK_CART_NAMES = [
	"Compras da semana",
	"Compra rápida",
	"Almoço de domingo",
	"Comida saudável",
	"Churrasco do fim de semana",
];

export function CreateCart() {
	const navigate = useNavigate();
	const [cartName, setCartName] = useState("");
	const [selectedDate, setSelectedDate] = useState(today);
	const [submitted, setSubmitted] = useState(false);
	const createCart = useCreateCart();

	const nameError = submitted && !cartName.trim() ? "Dê um nome ao carrinho." : null;
	const dateError = submitted && !selectedDate ? "Escolha a data da compra." : null;

	const handleSubmit = (event: FormEvent) => {
		event.preventDefault();
		setSubmitted(true);
		if (!cartName.trim() || !selectedDate) return;

		createCart.mutate(
			{ name: cartName.trim(), date: selectedDate },
			{
				onSuccess: (cart) => {
					toast({ title: "Carrinho criado", description: `"${cart.name}" está pronto para a lista.` });
					navigate(`/cart/${cart.id}`, { replace: true });
				},
			},
		);
	};

	return (
		<div className="flex h-dvh flex-col bg-background">
			<PageHeader showBack title="Novo carrinho" />

			<form onSubmit={handleSubmit} noValidate className="flex min-h-0 flex-1 flex-col">
				<div className="flex-1 overflow-y-auto">
					<div className="mx-auto flex max-w-2xl flex-col gap-6 p-4">
						<Card className="flex flex-col gap-5 p-4">
							<div className="flex flex-col gap-2">
								<Label htmlFor="cartName">Nome do carrinho</Label>
								<Input
									id="cartName"
									value={cartName}
									onChange={(e) => setCartName(e.target.value)}
									placeholder="Ex.: Compras do mês"
									autoComplete="off"
									autoFocus
									aria-invalid={Boolean(nameError)}
									aria-describedby="cartName-error"
								/>
								<FieldError id="cartName-error">{nameError}</FieldError>
							</div>

							<div className="flex flex-col gap-2">
								<Label htmlFor="cartDate">Data da compra</Label>
								<Input
									id="cartDate"
									type="date"
									value={selectedDate}
									onChange={(e) => setSelectedDate(e.target.value)}
									aria-invalid={Boolean(dateError)}
									aria-describedby="cartDate-error"
								/>
								<FieldError id="cartDate-error">{dateError}</FieldError>
							</div>
						</Card>

						<section aria-labelledby="quick-names-title">
							<h2
								id="quick-names-title"
								className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground"
							>
								Sugestões de nome
							</h2>
							<div className="flex flex-wrap gap-2">
								{QUICK_CART_NAMES.map((name) => (
									<button
										key={name}
										type="button"
										onClick={() => setCartName(name)}
										aria-pressed={cartName === name}
										className="inline-flex min-h-11 cursor-pointer items-center rounded-full border border-border bg-card px-4 text-sm font-medium text-foreground transition-colors hover:bg-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97] aria-pressed:border-primary aria-pressed:bg-accent aria-pressed:text-accent-foreground"
									>
										{name}
									</button>
								))}
							</div>
						</section>
					</div>
				</div>

				<footer className="pb-safe shrink-0 border-t border-border bg-card px-4 pt-3 shadow-float">
					<div className="mx-auto max-w-2xl">
						<Button type="submit" variant="primary" size="lg" className="w-full" disabled={createCart.isPending}>
							{createCart.isPending ? "Criando..." : "Criar carrinho"}
						</Button>
					</div>
				</footer>
			</form>
		</div>
	);
}
