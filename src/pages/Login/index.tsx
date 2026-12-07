import { ShoppingBasket } from "lucide-react";
import { Navigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { LoadingState } from "@/components/QueryState";
import { useAuth } from "@/hooks/use-auth";

export function Login() {
	const { status, error, signIn } = useAuth();
	const location = useLocation();
	const from = (location.state as { from?: string } | null)?.from ?? "/";

	if (status === "authenticated") return <Navigate to={from} replace />;

	return (
		<div className="flex h-dvh flex-col items-center justify-center gap-6 bg-background px-6">
			<div
				className="flex h-20 w-20 items-center justify-center rounded-3xl text-white shadow-glow"
				style={{ background: "var(--gradient-primary)" }}
				aria-hidden="true"
			>
				<ShoppingBasket className="h-10 w-10" />
			</div>

			<div className="text-center">
				<h1 className="text-3xl font-bold tracking-tight text-foreground">Lista de Compras</h1>
				<p className="mt-1 text-muted-foreground">
					Monte a lista, marque os itens no mercado e acompanhe seus gastos.
				</p>
			</div>

			<Card className="w-full max-w-sm p-6">
				{status === "loading" ? (
					<LoadingState />
				) : (
					<div className="flex flex-col gap-3">
						<Button
							variant="primary"
							size="lg"
							className="w-full"
							onClick={() => void signIn()}
							disabled={status === "error"}
						>
							Entrar com Google
						</Button>
						<p className="text-center text-xs text-muted-foreground">
							Suas listas ficam sincronizadas em todos os seus dispositivos.
						</p>
						{error && (
							<p role="alert" className="text-center text-sm font-medium text-destructive">
								{error}
							</p>
						)}
					</div>
				)}
			</Card>
		</div>
	);
}
