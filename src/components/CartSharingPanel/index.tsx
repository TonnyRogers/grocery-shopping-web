import { useState } from "react";
import { Copy, LogOut, Share2, UserMinus, Users } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { toast } from "@/hooks/use-toast";
import {
	useCreateCartInvite,
	useRemoveCartMember,
} from "@/hooks/api/use-carts";
import { buildInviteLink } from "@/lib/cart-sharing";
import type { ShoppingCart } from "@/models/shopping-cart";
import { getErrorMessage } from "@/services/api/http-client";

/**
 * Compartilhamento no detalhe do carrinho. O que aparece depende do papel:
 *  - dono, carrinho privado e ativo: gerar link de convite;
 *  - dono, carrinho compartilhado: remover o parceiro;
 *  - parceiro: sair do carrinho.
 * As regras valem no backend; aqui só escondemos o que não faria sentido.
 */
export function CartSharingPanel({ cart }: { cart: ShoppingCart }) {
	const navigate = useNavigate();
	const createInvite = useCreateCartInvite(cart.id);
	const removeMember = useRemoveCartMember(cart.id);
	const [inviteLink, setInviteLink] = useState<{ url: string; expiresAt: string } | null>(null);

	const partner = cart.members.find((m) => m.role === "member");
	const isOwner = cart.role === "owner";

	if (!cart.shared && (!isOwner || cart.completed)) return null;

	const generateInvite = () => {
		createInvite.mutate(undefined, {
			onSuccess: (invite) =>
				setInviteLink({ url: buildInviteLink(invite.code), expiresAt: invite.expiresAt }),
			onError: (error) => toast({ title: "Não foi possível compartilhar", description: getErrorMessage(error) }),
		});
	};

	const copyLink = async () => {
		if (!inviteLink) return;
		try {
			await navigator.clipboard.writeText(inviteLink.url);
			toast({ title: "Link copiado", description: "Envie para quem vai comprar com você." });
		} catch {
			toast({ title: "Não foi possível copiar", description: "Selecione o link e copie manualmente." });
		}
	};

	const shareLink = async () => {
		if (!inviteLink) return;
		try {
			await navigator.share({
				title: `Carrinho "${cart.name}"`,
				text: "Vamos fazer essa compra juntos? Entre no carrinho pelo link:",
				url: inviteLink.url,
			});
		} catch {
			// Usuário cancelou o compartilhamento nativo: nada a fazer.
		}
	};

	const removePartner = (leaving: boolean) => {
		if (!partner) return;
		const question = leaving
			? "Sair deste carrinho? Ele deixará de aparecer na sua lista."
			: "Remover a outra pessoa deste carrinho? Ela perderá o acesso.";
		if (!window.confirm(question)) return;

		removeMember.mutate(
			{ memberId: partner.id, leaving },
			{
				onSuccess: () => {
					toast({ title: leaving ? "Você saiu do carrinho" : "Compartilhamento desfeito" });
					if (leaving) navigate("/carts");
				},
				onError: (error) => toast({ title: "Algo deu errado", description: getErrorMessage(error) }),
			},
		);
	};

	return (
		<Card className="p-4 border-l-4 border-l-warning">
			<div className="flex items-start gap-3">
				<div className="h-10 w-10 shrink-0 rounded-xl bg-warning/15 flex items-center justify-center">
					<Users className="h-5 w-5 text-foreground" aria-hidden="true" />
				</div>

				<div className="flex-1 min-w-0">
					{!cart.shared && (
						<>
							<h2 className="text-base font-semibold text-foreground">Comprar junto</h2>
							<p className="text-sm text-muted-foreground">
								Gere um link para outra pessoa ver, editar e marcar os itens com você.
							</p>

							{inviteLink ? (
								<div className="mt-3 flex flex-col gap-2">
									<Input readOnly value={inviteLink.url} onFocus={(e) => e.currentTarget.select()} aria-label="Link de convite" />
									<p className="text-xs text-muted-foreground">
										Vale para uma pessoa, até {new Date(inviteLink.expiresAt).toLocaleString("pt-BR")}. Quem tiver o link entra no carrinho: envie só para quem você quer.
									</p>
									<div className="flex gap-2">
										<Button variant="outline" size="sm" onClick={() => void copyLink()}>
											<Copy className="h-4 w-4 mr-1" />
											Copiar
										</Button>
										{"share" in navigator && (
											<Button variant="primary" size="sm" onClick={() => void shareLink()}>
												<Share2 className="h-4 w-4 mr-1" />
												Enviar
											</Button>
										)}
									</div>
								</div>
							) : (
								<Button
									variant="primary"
									size="sm"
									className="mt-3"
									onClick={generateInvite}
									disabled={createInvite.isPending}
								>
									<Share2 className="h-4 w-4 mr-1" />
									Compartilhar carrinho
								</Button>
							)}
						</>
					)}

					{cart.shared && (
						<>
							<h2 className="text-base font-semibold text-foreground">
								{isOwner ? "Carrinho compartilhado" : "Compartilhado com você"}
							</h2>
							<p className="text-sm text-muted-foreground">
								{isOwner
									? "Vocês dois podem editar e marcar os itens."
									: "Você pode editar e marcar os itens. Só quem criou pode excluir."}
							</p>
							<Button
								variant="outline"
								size="sm"
								className="mt-3"
								onClick={() => removePartner(!isOwner)}
								disabled={removeMember.isPending}
							>
								{isOwner ? (
									<>
										<UserMinus className="h-4 w-4 mr-1" />
										Desfazer compartilhamento
									</>
								) : (
									<>
										<LogOut className="h-4 w-4 mr-1" />
										Sair do carrinho
									</>
								)}
							</Button>
						</>
					)}
				</div>
			</div>
		</Card>
	);
}
