import { useLocation } from "react-router-dom";
import { Routes } from "./routes";
import BottomNavigation from "../components/BottomNavigation";

export function Router() {
	const location = useLocation();
	const showBottomNav =
		!location.pathname.startsWith("/create-cart") &&
		!location.pathname.startsWith("/add-product");

	return (
		<>
			<Routes />
			{showBottomNav && <BottomNavigation />}
		</>
	);
}
