import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type EmptyStateProps = {
	icon: LucideIcon;
	title: string;
	description?: string;
	/** Botão de ação principal (ex.: "Adicionar primeiro item"). */
	action?: ReactNode;
	className?: string;
};

export function EmptyState({ icon: Icon, title, description, action, className }: EmptyStateProps) {
	return (
		<div className={cn("flex flex-col items-center px-6 py-10 text-center", className)}>
			<div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-accent text-accent-foreground">
				<Icon className="h-8 w-8" aria-hidden="true" />
			</div>
			<h2 className="text-base font-semibold text-foreground">{title}</h2>
			{description && <p className="mt-1 max-w-xs text-sm text-muted-foreground">{description}</p>}
			{action && <div className="mt-5">{action}</div>}
		</div>
	);
}
