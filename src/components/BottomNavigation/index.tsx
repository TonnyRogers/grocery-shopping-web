import { Home, Plus, BarChart3, ShoppingCart } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { Button } from "../ui/Button";
import { cn } from "@/lib/utils";

const BottomNavigation = () => {
	const navigate = useNavigate();
	const location = useLocation();

	const navItems = [
		{ icon: Home, label: "Home", path: "/" },
		{ icon: ShoppingCart, label: "Carrinhos", path: "/carts" },
		{ icon: Plus, label: "Add", path: "/create-cart", special: true },
		{ icon: BarChart3, label: "Métricas", path: "/insights" },
	];

	const isActive = (path: string) => {
		if (path === "/") {
			return location.pathname === "/";
		}
		return location.pathname.startsWith(path);
	};

	return (
		<div
			className="fixed bottom-0 left-0 right-0 bg-card border-t border-border z-50"
			style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
		>
			<div className="grid grid-cols-4 h-16">
				{navItems.map((item) => {
					const Icon = item.icon;
					const active = isActive(item.path);

					if (item.special) {
						return (
							<div key={item.path} className="flex justify-center items-center">
								<Button
									variant="primary"
									onClick={() => navigate(item.path)}
									className="h-12 w-12 rounded-full p-0 shadow-card"
								>
									<Icon className="h-6 w-6" />
								</Button>
							</div>
						);
					}

					return (
						<button
							key={item.path}
							onClick={() => navigate(item.path)}
							className={cn(
								"flex flex-col items-center justify-center gap-1 border-0 cursor-pointer transition-all duration-300",
								active
									? "text-primary bg-primary/5"
									: "text-muted-foreground bg-transparent",
								"hover:text-foreground",
							)}
						>
							<Icon className="h-5 w-5" />
							<span className="text-xs">{item.label}</span>
						</button>
					);
				})}
			</div>
		</div>
	);
};

export default BottomNavigation;
