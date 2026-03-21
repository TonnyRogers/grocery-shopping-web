import { useState } from "react";
import { ArrowLeft, Package, DollarSign, Hash } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input, Label } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "@/hooks/use-toast";
import useShoppingCartContext from "@/hooks/use-shopping-cart-context";

function generateId() {
	return `${Date.now().toString().slice(9, 13)}`;
}

export function AddProduct() {
	const navigate = useNavigate();
	const { cartId } = useParams();
	const [productName, setProductName] = useState("");
	const [quantity, setQuantity] = useState("1");
	const [price, setPrice] = useState("");
	const { items, addProduct, edit } = useShoppingCartContext();

	const handleAddProduct = () => {
		if (!cartId) return;
		if (!productName.trim() || !quantity || !price) {
			toast({
				title: "All fields required",
				description: "Please fill in all product details.",
				variant: "destructive",
			});
			return;
		}

		const numQuantity = parseInt(quantity);
		const numPrice = parseFloat(price);

		if (numQuantity <= 0 || numPrice <= 0) {
			toast({
				title: "Invalid values",
				description: "Quantity and price must be greater than zero.",
				variant: "destructive",
			});
			return;
		}

		const productId = generateId();

		addProduct(cartId, {
			id: productId,
			completed: false,
			name: productName,
			price: numPrice,
			quantity: numQuantity,
		});

		// Simulate adding product
		toast({
			title: "Product added!",
			description: `${productName} has been added to your cart.`,
		});

		// Reset form
		setProductName("");
		setQuantity("1");
		setPrice("");

		edit(cartId, {
			itemCount:
				Number(items.find((cartItem) => cartItem.id === cartId)?.itemCount) +
				numQuantity,
			total:
				Number(items.find((cartItem) => cartItem.id === cartId)?.total) +
				numQuantity * numPrice,
		});

		// Navigate back or stay for more items
		setTimeout(() => {
			navigate(-1);
		}, 1000);
	};

	const quickProducts = [
		{ name: "Bananas", price: "3.50" },
		{ name: "Leite Integral", price: "4.20" },
		{ name: "Pão de Forma", price: "5.80" },
		{ name: "Ovos", price: "6.50" },
		{ name: "Abacate", price: "2.80" },
		{ name: "Yogurt", price: "7.20" },
	];

	const fillQuickProduct = (product: (typeof quickProducts)[0]) => {
		setProductName(product.name);
		setPrice(product.price);
	};

	return (
		<div className="flex flex-col bg-background" style={{ height: "100dvh" }}>
			<div className="shrink-0 bg-background border-b border-border">
				<div className="flex items-center gap-4 p-4">
					<Button
						variant="ghost"
						size="sm"
						onClick={() => navigate(-1)}
						className="h-8 w-8 p-0"
					>
						<ArrowLeft className="h-4 w-4" />
					</Button>
					<h1 className="text-xl font-semibold text-foreground">
						Adc Produtos 🛍️
					</h1>
				</div>
			</div>

			{/* Scrollable content */}
			<div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-4">
					<div className="flex justify-center mb-2">
						<div
							className="h-20 w-20 rounded-full flex items-center justify-center shadow-glow"
							style={{ background: "var(--gradient-primary)" }}
						>
							<Package
								style={{ height: "40px", width: "40px", color: "white" }}
							/>
						</div>
					</div>

					<Card style={{ padding: "24px" }}>
						<div className="flex flex-col gap-6">
							<div className="flex flex-col gap-2">
								<Label htmlFor="productName">Nome</Label>
								<div className="relative">
									<Package
										style={{
											position: "absolute",
											left: "12px",
											top: "50%",
											transform: "translateY(-50%)",
											height: "16px",
											width: "16px",
											color: "hsl(var(--muted-foreground))",
										}}
									/>
									<Input
										id="productName"
										value={productName}
										onChange={(e) => setProductName(e.target.value)}
										placeholder="Enter product name..."
										style={{ paddingLeft: "40px" }}
									/>
								</div>
							</div>

							<div className="grid grid-cols-2 gap-4">
								<div className="flex flex-col gap-2">
									<Label htmlFor="quantity">Quantidade</Label>
									<div className="relative">
										<Hash
											style={{
												position: "absolute",
												left: "12px",
												top: "50%",
												transform: "translateY(-50%)",
												height: "16px",
												width: "16px",
												color: "hsl(var(--muted-foreground))",
											}}
										/>
										<Input
											id="quantity"
											type="number"
											min="1"
											value={quantity}
											onChange={(e) => setQuantity(e.target.value)}
											placeholder="1"
											style={{ paddingLeft: "40px" }}
										/>
									</div>
								</div>

								<div className="flex flex-col gap-2">
									<Label htmlFor="price">Preço ($)</Label>
									<div className="relative">
										<DollarSign
											style={{
												position: "absolute",
												left: "12px",
												top: "50%",
												transform: "translateY(-50%)",
												height: "16px",
												width: "16px",
												color: "hsl(var(--muted-foreground))",
											}}
										/>
										<Input
											id="price"
											type="number"
											step="0.01"
											min="0"
											value={price}
											onChange={(e) => setPrice(e.target.value)}
											placeholder="0.00"
											style={{ paddingLeft: "40px" }}
										/>
									</div>
								</div>
							</div>

							{quantity && price && (
								<div className="bg-muted/50 rounded-xl p-4">
									<div className="flex justify-between items-center">
										<span className="text-sm text-muted-foreground">
											Custo total:
										</span>
										<span className="text-lg font-semibold text-foreground">
											$
											{(
												parseInt(quantity || "0") * parseFloat(price || "0")
											).toFixed(2)}
										</span>
									</div>
								</div>
							)}
						</div>
					</Card>

					<div className="mt-2">
						<h3 className="text-lg font-medium mb-3 text-foreground">
							Lista Rápida
						</h3>
						<div className="flex flex-col gap-2">
							{quickProducts.map((product) => (
								<Button
									key={product.name}
									variant="outline"
									onClick={() => fillQuickProduct(product)}
									className="h-12 justify-between bg-card hover:bg-accent"
								>
									<span>{product.name}</span>
									<span className="text-muted-foreground">${product.price}</span>
								</Button>
							))}
						</div>
					</div>

				<Card style={{ padding: "16px" }}>
					<Button
						onClick={handleAddProduct}
						variant="primary"
						style={{
							width: "100%",
							height: "48px",
							fontSize: "1.125rem",
						}}
						disabled={!productName.trim() || !quantity || !price}
					>
						Adc ao Carrinho
					</Button>
				</Card>
			</div>
		</div>
	);
}
