import { useState } from "react";
import { ArrowLeft, Calendar, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input, Label } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { useNavigate } from "react-router-dom";
import { toast } from "@/hooks/use-toast";
import useShoppingCartContext from "@/hooks/use-shopping-cart-context";

function generateId() {
	return `${Date.now().toString().slice(9, 13)}`;
}

export function CreateCart() {
	const navigate = useNavigate();
	const [cartName, setCartName] = useState("");
	const [selectedDate, setSelectedDate] = useState(
		new Date().toISOString().split("T")[0]
	);
	const { create } = useShoppingCartContext();

	const handleCreateCart = () => {
		if (!cartName.trim()) {
			toast({
				title: "Cart name required",
				description: "Please enter a name for your shopping cart.",
				variant: "destructive",
			});
			return;
		}

		const cartId = generateId();

		create({
			name: cartName,
			date: selectedDate.toString(),
			completed: false,
			id: cartId,
			itemCount: 0,
			products: [],
			total: 0,
		});

		// Simulate cart creation
		toast({
			title: "Cart created successfully!",
			description: `"${cartName}" is ready for shopping.`,
		});

		// Navigate to the new cart (simulated with ID)
		setTimeout(() => {
			navigate(`/cart/${cartId}`);
		}, 1000);
	};

	const quickCartNames = [
		"Compras da semana",
		"Compra rápida",
		"Almoço de domingo",
		"Comida saudavel",
		"Churrasco do final de semana",
	];

	return (
		<div className="flex flex-col bg-background" style={{ height: "100dvh" }}>
			{/* Header */}
			<div className="shrink-0 bg-background border-b border-border">
				<div className="flex items-center gap-4 p-4">
					<Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
						<ArrowLeft className="h-4 w-4" />
					</Button>
					<h1 className="text-xl font-semibold text-foreground">
						Novo carrinho 🛒
					</h1>
				</div>
			</div>

			{/* Scrollable content */}
			<div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-4">
				{/* Cart Icon */}
				<div className="flex justify-center mb-2">
					<div
						className="h-20 w-20 rounded-full flex items-center justify-center text-white shadow-glow"
						style={{ background: "var(--gradient-primary)" }}
					>
						<ShoppingCart className="h-10 w-10" />
					</div>
				</div>

				{/* Cart Name Input */}
				<Card style={{ padding: "1.5rem" }}>
					<div className="flex flex-col gap-4">
						<div className="flex flex-col gap-2">
							<Label htmlFor="cartName">Nome do carrinho</Label>
							<Input
								id="cartName"
								value={cartName}
								onChange={(e) => setCartName(e.target.value)}
								placeholder="Enter cart name..."
							/>
						</div>

						<div className="flex flex-col gap-2">
							<Label htmlFor="cartDate">Data da compra</Label>
							<div className="relative">
								<Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
								<Input
									id="cartDate"
									type="date"
									value={selectedDate}
									onChange={(e) => setSelectedDate(e.target.value)}
									style={{ paddingLeft: "2.5rem" }}
								/>
							</div>
						</div>
					</div>
				</Card>

				{/* Quick Cart Names */}
				<div>
					<h3 className="text-lg font-medium mb-3 text-foreground">
						Lista Básica
					</h3>
					<div className="flex flex-col gap-2">
						{quickCartNames.map((name) => (
							<Button
								key={name}
								variant="outline"
								onClick={() => setCartName(name)}
								className="h-12 justify-start"
							>
								{name}
							</Button>
						))}
					</div>
				</div>
			</div>

			{/* Create Button - pinned at bottom */}
			<div className="shrink-0 px-4 pb-4 pt-2 bg-background border-t border-border">
				<Button
					variant="primary"
					onClick={handleCreateCart}
					disabled={!cartName.trim()}
					className="w-full h-12 text-lg"
				>
					Criar carrinho de compras
				</Button>
			</div>
		</div>
	);
}
