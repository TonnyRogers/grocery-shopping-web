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
} from "recharts";
import { cn } from "@/lib/utils";
import { ErrorState, LoadingState } from "@/components/QueryState";
import { useSpendingInsights } from "@/hooks/api/use-carts";

/** "2026-12" -> "Dez" (o backend agrega os meses em UTC). */
function monthLabel(month: string) {
	const label = new Date(`${month}-01T00:00:00Z`).toLocaleDateString("pt-BR", {
		month: "short",
		timeZone: "UTC",
	});
	const clean = label.replace(".", "");
	return clean.charAt(0).toUpperCase() + clean.slice(1);
}

export function Insights() {
	const navigate = useNavigate();
	const insightsQuery = useSpendingInsights(6);
	const insights = insightsQuery.data;

	const monthlyData =
		insights?.monthly.map((m) => ({ month: monthLabel(m.month), amount: m.total })) ?? [];
	const currentMonth = insights?.monthly.at(-1);
	const currentMonthTotal = insights?.currentMonthTotal ?? 0;
	const percentageChange = insights?.changeFromPreviousMonth ?? null;
	const purchasesThisMonth = currentMonth?.cartCount ?? 0;
	const averagePerPurchase =
		purchasesThisMonth > 0 ? currentMonthTotal / purchasesThisMonth : 0;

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
				{insightsQuery.isPending && <LoadingState />}
				{insightsQuery.isError && (
					<ErrorState error={insightsQuery.error} onRetry={() => void insightsQuery.refetch()} />
				)}
				{insightsQuery.isSuccess && (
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
										${currentMonthTotal.toFixed(2)}
									</p>
								</div>
							</div>
						</Card>

						<Card style={{ padding: "16px" }}>
							<div className="flex items-center gap-3">
								<div
									className={cn(
										"h-10 w-10 rounded-xl flex items-center justify-center",
										(percentageChange ?? 0) > 0
											? "bg-warning/10 text-warning"
											: "bg-success/10 text-success",
									)}
								>
									{(percentageChange ?? 0) > 0 ? (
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
											(percentageChange ?? 0) > 0 ? "text-warning" : "text-success",
										)}
									>
										{percentageChange === null
											? "—"
											: `${percentageChange > 0 ? "+" : ""}${percentageChange.toFixed(1)}%`}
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
							<p className="text-xl font-bold text-foreground">
								${averagePerPurchase.toFixed(2)}
							</p>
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
							<p className="text-xl font-bold text-foreground">
								{purchasesThisMonth} este mês
							</p>
						</Card>
					</div>
				</div>
				)}
			</div>
		</div>
	);
}
