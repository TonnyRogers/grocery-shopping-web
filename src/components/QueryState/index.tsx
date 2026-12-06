import { AlertCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { getErrorMessage } from "@/services/api/http-client";

export function LoadingState({ label = "Carregando..." }: { label?: string }) {
	return (
		<div className="flex flex-col items-center justify-center gap-2 py-12 text-muted-foreground">
			<Loader2 className="h-6 w-6 animate-spin" />
			<span className="text-sm">{label}</span>
		</div>
	);
}

export function ErrorState({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
	return (
		<div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
			<AlertCircle className="h-8 w-8 text-destructive" />
			<p className="text-sm text-muted-foreground">{getErrorMessage(error)}</p>
			{onRetry && (
				<Button variant="outline" size="sm" onClick={onRetry}>
					Tentar novamente
				</Button>
			)}
		</div>
	);
}
