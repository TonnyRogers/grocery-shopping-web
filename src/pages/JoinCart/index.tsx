import { useEffect, useState } from "react";
import { Users } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useAcceptCartInvite } from "@/hooks/api/use-carts";
import { getErrorMessage } from "@/services/api/http-client";

/**
 * Destino do link de convite: /join#<código>.
 * O código fica no fragmento (#), que o navegador não envia a servidores:
 * não aparece em logs do host do frontend nem no cabeçalho Referer.
 * A entrada exige um clique: abrir um link não deve, sozinho, mudar dados.
 */
export function JoinCart() {
	const navigate = useNavigate();
	const location = useLocation();
	const acceptInvite = useAcceptCartInvite();
	const [code] = useState(() => decodeURIComponent(location.hash.replace(/^#/, "")));

	// Tira o código da barra de endereço (e do histórico) assim que o lemos.
	useEffect(() => {
		if (location.hash) navigate({ pathname: location.pathname, hash: "" }, { replace: true });
	}, [location.hash, location.pathname, navigate]);

	const join = () =>
		acceptInvite.mutate(code, {
			onSuccess: (cart) => navigate(`/cart/${cart.id}`, { replace: true }),
		});

	return (
		<div className="flex h-dvh flex-col items-center justify-center gap-6 bg-background px-6">
			<div className="h-20 w-20 rounded-full bg-warning/15 flex items-center justify-center">
				<Users className="h-10 w-10 text-foreground" aria-hidden="true" />
			</div>

			<Card className="w-full max-w-sm p-6 text-center">
				{code ? (
					<>
						<h1 className="text-xl font-bold text-foreground">Convite para um carrinho</h1>
						<p className="mt-1 text-sm text-muted-foreground">
							Você poderá ver, editar e marcar os itens junto com quem te convidou.
						</p>
						<Button
							variant="primary"
							className="mt-4 h-12 w-full"
							onClick={join}
							disabled={acceptInvite.isPending}
						>
							Entrar no carrinho
						</Button>
						{acceptInvite.isError && (
							<p className="mt-3 text-sm text-destructive">{getErrorMessage(acceptInvite.error)}</p>
						)}
					</>
				) : (
					<>
						<h1 className="text-xl font-bold text-foreground">Link incompleto</h1>
						<p className="mt-1 text-sm text-muted-foreground">
							Peça para a pessoa enviar o link de convite novamente.
						</p>
					</>
				)}
				<Button variant="ghost" className="mt-2 w-full" onClick={() => navigate("/")}>
					Voltar ao início
				</Button>
			</Card>
		</div>
	);
}
