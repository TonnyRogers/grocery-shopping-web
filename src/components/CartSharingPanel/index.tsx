import { useState } from "react";
import { ChevronDown, Copy, LogOut, Share2, UserMinus, Users } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { toast } from "@/hooks/use-toast";
import {
	useCreateCartInvite,
	useRemoveCartMember,
} from "@/hooks/api/use-carts";
import { buildInviteLink } from "@/lib/cart-sharing";
import { cn } from "@/lib/utils";
import type { ShoppingCart } from "@/models/shopping-cart";
import { getErrorMessage } from "@/services/api/http-client";

/**
 * Compartilhamento no detalhe do carrinho. O que aparece depende do papel:
 *  - dono, carrinho privado e ativo: gerar link de convite;
 *  - dono, carrinho compartilhado: remover o parceiro;
 *  - parceiro: sair do carrinho.
 * As regras valem no backend; aqui só escondemos o que não faria sentido.
 *
 * Fica recolhido numa linha para não roubar espaço da lista; toque para expandir.
 */
export function CartSharingPanel({ cart }: { cart: ShoppingCart }) {
	const navigate = useNavigate();
	const createInvite = useCreateCartInvite(cart.id);
	const removeMember = useRemoveCartMember(cart.id);
	const [open, setOpen] = useState(false);
	const [confirming, setConfirming] = useState(false);
	const [inviteLink, setInviteLink] = useState<{ url: string; expiresAt: string } | null>(null);

	const partner = cart.members.find((m) => m.role === "member");
	const isOwner = cart.role === "owner";
	const leaving = !isOwner;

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

	const removePartner = () => {
		if (!partner) return;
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

	const title = !cart.shared ? "Comprar junto" : isOwner ? "Carrinho compartilhado" : "Compartilhado com você";
	const summary = !cart.shared
		? "Convide alguém para editar a lista com você"
		: isOwner
			? "Vocês dois podem editar e marcar os itens"
			: "Você pode editar e marcar os itens";

	return (
		<Collapsible
			open={open}
			onOpenChange={setOpen}
			className={cn("rounded-2xl border border-border bg-card", cart.shared && "border-l-4 border-l-warning")}
		>
			<CollapsibleTrigger className="flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-2xl px-3 py-2 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-ring">
				<span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-warning/20 text-foreground">
					<Users className="h-4 w-4" aria-hidden="true" />
				</span>
				<span className="min-w-0 flex-1">
					<span className="block text-sm font-semibold text-foreground">{title}</span>
					<span className="block truncate text-xs text-muted-foreground">{summary}</span>
				</span>
				<ChevronDown
					className={cn("h-5 w-5 shrink-0 text-muted-foreground transition-transform", open && "rotate-180")}
					aria-hidden="true"
				/>
			</CollapsibleTrigger>

			<CollapsibleContent className="px-3 pb-3">
				{!cart.shared &&
					(inviteLink ? (
						<div className="flex flex-col gap-2">
							<Input
								readOnly
								value={inviteLink.url}
								onFocus={(e) => e.currentTarget.select()}
								aria-label="Link de convite"
								className="h-11 text-sm"
							/>
							<p className="text-xs text-muted-foreground">
								Vale para uma pessoa, até {new Date(inviteLink.expiresAt).toLocaleString("pt-BR")}. Quem tiver o
								link entra no carrinho: envie só para quem você quer.
							</p>
							<div className="grid grid-cols-2 gap-2">
								<Button variant="outline" onClick={() => void copyLink()}>
									<Copy className="h-4 w-4" />
									Copiar link
								</Button>
								{"share" in navigator && (
									<Button variant="primary" onClick={() => void shareLink()}>
										<Share2 className="h-4 w-4" />
										Enviar
									</Button>
								)}
							</div>
						</div>
					) : (
						<div className="flex flex-col gap-3">
							<p className="text-sm text-muted-foreground">
								Gere um link para outra pessoa ver, editar e marcar os itens com você.
							</p>
							<Button variant="primary" onClick={generateInvite} disabled={createInvite.isPending}>
								<Share2 className="h-4 w-4" />
								{createInvite.isPending ? "Gerando link..." : "Gerar link de convite"}
							</Button>
						</div>
					))}

				{cart.shared && (
					<div className="flex flex-col gap-3">
						{!isOwner && (
							<p className="text-sm text-muted-foreground">Só quem criou o carrinho pode excluí-lo.</p>
						)}
						<Button variant="outline" onClick={() => setConfirming(true)} disabled={removeMember.isPending}>
							{isOwner ? <UserMinus className="h-4 w-4" /> : <LogOut className="h-4 w-4" />}
							{isOwner ? "Desfazer compartilhamento" : "Sair do carrinho"}
						</Button>
					</div>
				)}
			</CollapsibleContent>

			<ConfirmDialog
				open={confirming}
				onOpenChange={setConfirming}
				title={leaving ? "Sair deste carrinho?" : "Desfazer compartilhamento?"}
				description={
					leaving
						? "Ele deixará de aparecer na sua lista e você perderá o acesso."
						: "A outra pessoa perderá o acesso a este carrinho."
				}
				confirmLabel={leaving ? "Sair do carrinho" : "Desfazer"}
				destructive
				onConfirm={removePartner}
			/>
		</Collapsible>
	);
}
