import {
	ArrowLeft,
	TrendingUp,
	TrendingDown,
	Calendar,
	DollarSign,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useNavigate } from "react-router-dom";
import {
	LineChart,
	Line,
	XAxis,
	YAxis,
	CartesianGrid,
	ResponsiveContainer,
	BarChart,
	Bar,
} from "recharts";
import { cn } from "@/lib/utils";

export function Insights() {
	const navigate = useNavigate();

	// Mock data for charts
	const monthlyData = [
		{ month: "Out", amount: 280 },
		{ month: "Nov", amount: 320 },
		{ month: "Dez", amount: 290 },
		{ month: "Jan", amount: 450 },
	];

	const weeklyData = [
		{ week: "Semana 1", amount: 120 },
		{ week: "Semana 2", amount: 95 },
		{ week: "Semana 3", amount: 180 },
		{ week: "Semana 4", amount: 135 },
	];

	const categoryData = [
		{ category: "Beleza", amount: 120, percentage: 35 },
		{ category: "Limpeza", amount: 85, percentage: 25 },
		{ category: "Comida", amount: 70, percentage: 20 },
		{ category: "Medicamentos", amount: 45, percentage: 13 },
		{ category: "Outros", amount: 25, percentage: 7 },
	];

	const currentMonthTotal = 450;
	const lastMonthTotal = 320;
	const percentageChange =
		((currentMonthTotal - lastMonthTotal) / lastMonthTotal) * 100;

	return (
		<div className="flex flex-col bg-background" style={{ height: "100dvh" }}>
			<div className="shrink-0 bg-background border-b border-border">
				<div className="flex items-center gap-4 p-4">
					<Button
						variant="ghost"
						size="sm"
						onClick={() => navigate(-1)}
						style={{ height: "32px", width: "32px", padding: 0 }}
					>
						<ArrowLeft style={{ height: "16px", width: "16px" }} />
					</Button>
					<h1 className="text-xl font-semibold text-foreground">
						Informações sobre gastos📊
					</h1>
				</div>
			</div>

			<div className="flex-1 overflow-y-auto pb-20">
				<div className="p-4 flex flex-col gap-6">
					<div className="grid grid-cols-2 gap-4">
						<Card style={{ padding: "16px" }}>
							<div className="flex items-center gap-3">
								<div className="h-10 w-10 bg-primary/10 rounded-xl flex items-center justify-center">
									<DollarSign
										style={{
											height: "20px",
											width: "20px",
											color: "hsl(var(--primary))",
										}}
									/>
								</div>
								<div>
									<p className="text-sm text-muted-foreground">Este mês</p>
									<p className="text-xl font-bold text-foreground">
										${currentMonthTotal}
									</p>
								</div>
							</div>
						</Card>

						<Card style={{ padding: "16px" }}>
							<div className="flex items-center gap-3">
								<div
									className={cn(
										"h-10 w-10 rounded-xl flex items-center justify-center",
										percentageChange > 0
											? "bg-warning/10 text-warning"
											: "bg-success/10 text-success",
									)}
								>
									{percentageChange > 0 ? (
										<TrendingUp style={{ height: "20px", width: "20px" }} />
									) : (
										<TrendingDown style={{ height: "20px", width: "20px" }} />
									)}
								</div>
								<div>
									<p className="text-sm text-muted-foreground">Vs mês passado</p>
									<p
										className={cn(
											"text-xl font-bold",
											percentageChange > 0 ? "text-warning" : "text-success",
										)}
									>
										{percentageChange > 0 ? "+" : ""}
										{percentageChange.toFixed(1)}%
									</p>
								</div>
							</div>
						</Card>
					</div>

					<Card style={{ padding: "24px" }}>
						<h3 className="text-lg font-semibold mb-4 text-foreground">
							Tendência de gastos mensais
						</h3>
						<div style={{ height: "192px" }}>
							<ResponsiveContainer width="100%" height="100%">
								<LineChart data={monthlyData}>
									<CartesianGrid
										strokeDasharray="3 3"
										stroke="hsl(var(--border))"
									/>
									<XAxis
										dataKey="month"
										stroke="hsl(var(--muted-foreground))"
										fontSize={12}
									/>
									<YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
									<Line
										type="monotone"
										dataKey="amount"
										stroke="hsl(var(--primary))"
										strokeWidth={3}
										dot={{ fill: "hsl(var(--primary))", strokeWidth: 2, r: 6 }}
									/>
								</LineChart>
							</ResponsiveContainer>
						</div>
					</Card>

					<Card style={{ padding: "24px" }}>
						<h3 className="text-lg font-semibold mb-4 text-foreground">
							Análise semanal deste mês
						</h3>
						<div style={{ height: "192px" }}>
							<ResponsiveContainer width="100%" height="100%">
								<BarChart data={weeklyData}>
									<CartesianGrid
										strokeDasharray="3 3"
										stroke="hsl(var(--border))"
									/>
									<XAxis
										dataKey="week"
										stroke="hsl(var(--muted-foreground))"
										fontSize={12}
									/>
									<YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
									<Bar
										dataKey="amount"
										fill="hsl(var(--primary))"
										radius={[4, 4, 0, 0]}
									/>
								</BarChart>
							</ResponsiveContainer>
						</div>
					</Card>

					<Card style={{ padding: "24px" }}>
						<h3 className="text-lg font-semibold mb-4 text-foreground">
							Spending by Category
						</h3>
						<div className="flex flex-col gap-4">
							{categoryData.map((category) => (
								<div key={category.category} className="flex items-center gap-4">
									<div className="flex-1">
										<div className="flex justify-between items-center mb-1">
											<span className="text-sm font-medium text-foreground">
												{category.category}
											</span>
											<span className="text-sm text-muted-foreground">
												${category.amount}
											</span>
										</div>
										<div className="h-2 bg-muted rounded-full overflow-hidden">
											<div
												className="h-full transition-all duration-300 ease-in"
												style={{
													width: `${category.percentage}%`,
													background: "var(--gradient-primary)",
												}}
											/>
										</div>
									</div>
									<span className="text-xs text-muted-foreground">
										{category.percentage}%
									</span>
								</div>
							))}
						</div>
					</Card>

					<div className="grid grid-cols-2 gap-4">
						<Card style={{ padding: "16px", textAlign: "center" }}>
							<Calendar
								style={{
									height: "32px",
									width: "32px",
									color: "hsl(var(--primary))",
									margin: "0 auto 8px",
								}}
							/>
							<p className="text-sm text-muted-foreground">Média por compra</p>
							<p className="text-xl font-bold text-foreground">$112.50</p>
						</Card>

						<Card style={{ padding: "16px", textAlign: "center" }}>
							<TrendingUp
								style={{
									height: "32px",
									width: "32px",
									color: "hsl(var(--primary))",
									margin: "0 auto 8px",
								}}
							/>
							<p className="text-sm text-muted-foreground">Compras</p>
							<p className="text-xl font-bold text-foreground">4 este mês</p>
						</Card>
					</div>
				</div>
			</div>
		</div>
	);
}
