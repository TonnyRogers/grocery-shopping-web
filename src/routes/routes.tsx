import { Routes as DomRoutes, Route } from "react-router-dom";
import { RequireAuth } from "@/components/RequireAuth";
import {
	AddProduct,
	CartDetails,
	CartsOverview,
	CreateCart,
	Dashboard,
	Insights,
	Login,
	NotFound,
} from "../pages";

export function Routes() {
	return (
		<DomRoutes>
			<Route path="/login" element={<Login />} />
			<Route element={<RequireAuth />}>
				<Route path="/" element={<Dashboard />} />
				<Route path="/carts" element={<CartsOverview />} />
				<Route path="/create-cart" element={<CreateCart />} />
				<Route path="/cart/:id" element={<CartDetails />} />
				<Route path="/add-product/:cartId" element={<AddProduct />} />
				<Route path="/insights" element={<Insights />} />
			</Route>
			<Route path="*" element={<NotFound />} />
		</DomRoutes>
	);
}
