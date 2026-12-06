import { Navigate, Outlet, useLocation } from "react-router-dom";
import { LoadingState } from "@/components/QueryState";
import { useAuthStore } from "@/stores/auth-store";

/** Protege as rotas filhas: sem usuário autenticado, redireciona para /login. */
export function RequireAuth() {
	const status = useAuthStore((s) => s.status);
	const location = useLocation();

	if (status === "loading") {
		return (
			<div className="flex h-dvh items-center justify-center">
				<LoadingState />
			</div>
		);
	}

	if (status !== "authenticated") {
		// search + hash preservam, por exemplo, o código do convite em /join#<código>
		// para quem abre o link ainda deslogado.
		const from = `${location.pathname}${location.search}${location.hash}`;
		return <Navigate to="/login" replace state={{ from }} />;
	}

	return <Outlet />;
}
