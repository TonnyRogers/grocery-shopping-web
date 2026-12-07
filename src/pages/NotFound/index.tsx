import { useEffect } from "react";
import { MapPinOff } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { buttonVariants } from "@/components/ui/button-variants";
import { EmptyState } from "@/components/EmptyState";

export function NotFound() {
	const location = useLocation();

	useEffect(() => {
		console.error("404: rota inexistente:", location.pathname);
	}, [location.pathname]);

	return (
		<div className="flex h-dvh items-center justify-center bg-background">
			<EmptyState
				icon={MapPinOff}
				title="Página não encontrada"
				description="O endereço pode estar errado ou a página foi removida."
				action={
					<Link to="/" className={buttonVariants({ variant: "primary", size: "lg" })}>
						Voltar ao início
					</Link>
				}
			/>
		</div>
	);
}
