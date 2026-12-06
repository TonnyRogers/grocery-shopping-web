import { ShoppingCart } from "lucide-react";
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
				className="h-20 w-20 rounded-full flex items-center justify-center text-white shadow-glow"
				style={{ background: "var(--gradient-primary)" }}
			>
				<ShoppingCart className="h-10 w-10" />
			</div>

			<div className="text-center">
				<h1 className="text-2xl font-bold text-foreground">Grocery Shopping</h1>
				<p className="text-sm text-muted-foreground">
					Entre para sincronizar suas listas em todos os dispositivos.
				</p>
			</div>

			<Card className="w-full max-w-sm p-6">
				{status === "loading" ? (
					<LoadingState />
				) : (
					<div className="flex flex-col gap-3">
						<Button
							variant="primary"
							className="h-12 w-full text-base"
							onClick={() => void signIn()}
							disabled={status === "error"}
						>
							Entrar com Google
						</Button>
						{error && <p className="text-center text-sm text-destructive">{error}</p>}
					</div>
				)}
			</Card>
		</div>
	);
}
