import { BarChart3, Home, Plus, ShoppingCart } from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
	{ icon: Home, label: "Início", path: "/", end: true },
	{ icon: ShoppingCart, label: "Carrinhos", path: "/carts", end: false },
	{ icon: BarChart3, label: "Gastos", path: "/insights", end: false },
];

/** Barra inferior. A altura (4rem) é a variável --bottom-nav-height do index.css. */
const BottomNavigation = () => {
	const navigate = useNavigate();
	const [home, carts, insights] = NAV_ITEMS;

	return (
		<nav
			aria-label="Navegação principal"
			className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-card/95 backdrop-blur"
			style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
		>
			<div className="mx-auto grid h-16 max-w-2xl grid-cols-4">
				<NavItem {...home} />
				<NavItem {...carts} />
				<div className="flex items-center justify-center">
					<button
						type="button"
						onClick={() => navigate("/create-cart")}
						aria-label="Novo carrinho"
						className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-glow transition-transform hover:bg-primary-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 active:scale-95"
					>
						<Plus className="h-6 w-6" />
					</button>
				</div>
				<NavItem {...insights} />
			</div>
		</nav>
	);
};

function NavItem({ icon: Icon, label, path, end }: (typeof NAV_ITEMS)[number]) {
	return (
		<NavLink
			to={path}
			end={end}
			className={({ isActive }) =>
				cn(
					"relative flex flex-col items-center justify-center gap-1 text-xs font-medium transition-colors focus:outline-none focus-visible:bg-accent",
					isActive ? "text-primary" : "text-muted-foreground hover:text-foreground",
				)
			}
		>
			{({ isActive }) => (
				<>
					{isActive && (
						<span className="absolute top-0 h-0.5 w-8 rounded-full bg-primary" aria-hidden="true" />
					)}
					<Icon className="h-5 w-5" strokeWidth={isActive ? 2.5 : 2} />
					{label}
				</>
			)}
		</NavLink>
	);
}

export default BottomNavigation;
