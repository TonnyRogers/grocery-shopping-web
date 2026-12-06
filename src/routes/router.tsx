import { useLocation } from "react-router-dom";
import { Routes } from "./routes";
import BottomNavigation from "../components/BottomNavigation";
import { useAuthStore } from "@/stores/auth-store";

export function Router() {
	const location = useLocation();
	const status = useAuthStore((s) => s.status);
	const showBottomNav =
		status === "authenticated" &&
		!location.pathname.startsWith("/login") &&
		!location.pathname.startsWith("/create-cart") &&
		!location.pathname.startsWith("/add-product");

	return (
		<>
			<Routes />
			{showBottomNav && <BottomNavigation />}
		</>
	);
}
