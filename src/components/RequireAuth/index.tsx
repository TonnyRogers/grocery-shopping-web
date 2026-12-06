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
		return <Navigate to="/login" replace state={{ from: location.pathname }} />;
	}

	return <Outlet />;
}
