import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

type PageHeaderProps = {
	title: ReactNode;
	subtitle?: ReactNode;
	/** Mostra o botão voltar (navega para a tela anterior). */
	showBack?: boolean;
	/** Ações à direita do título. */
	actions?: ReactNode;
	/** Conteúdo extra abaixo do título (ex.: busca). */
	children?: ReactNode;
	className?: string;
};

/** Cabeçalho padrão das telas: fixo no topo, com área de toque de 44px no voltar. */
export function PageHeader({ title, subtitle, showBack, actions, children, className }: PageHeaderProps) {
	const navigate = useNavigate();

	return (
		<header
			className={cn(
				"shrink-0 border-b border-border bg-background/95 px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] backdrop-blur",
				className,
			)}
		>
			<div className="flex min-h-11 items-center gap-2">
				{showBack && (
					<Button
						variant="ghost"
						size="icon"
						onClick={() => navigate(-1)}
						aria-label="Voltar"
						className="-ml-2"
					>
						<ArrowLeft className="h-5 w-5" />
					</Button>
				)}
				<div className="min-w-0 flex-1">
					<h1 className="text-xl font-bold leading-tight tracking-tight text-foreground line-clamp-2">
						{title}
					</h1>
					{subtitle && <div className="mt-0.5 text-sm text-muted-foreground">{subtitle}</div>}
				</div>
				{actions && <div className="flex shrink-0 items-center gap-1">{actions}</div>}
			</div>
			{children && <div className="mt-3">{children}</div>}
		</header>
	);
}
