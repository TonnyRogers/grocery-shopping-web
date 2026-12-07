import type { ReactNode } from "react";
import { Receipt, ShoppingBag, TrendingDown, TrendingUp, Wallet } from "lucide-react";
import {
	CartesianGrid,
	Line,
	LineChart,
	ResponsiveContainer,
	Tooltip,
	XAxis,
	YAxis,
} from "recharts";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/PageHeader";
import { ErrorState, LoadingState } from "@/components/QueryState";
import { useSpendingInsights } from "@/hooks/api/use-carts";
import { formatCompactCurrency, formatCurrency, formatPercent, pluralize } from "@/lib/format";
import { cn } from "@/lib/utils";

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
	const insightsQuery = useSpendingInsights(6);
	const insights = insightsQuery.data;

	const monthlyData =
		insights?.monthly.map((m) => ({ month: monthLabel(m.month), amount: m.total })) ?? [];
	const currentMonth = insights?.monthly.at(-1);
	const currentMonthTotal = insights?.currentMonthTotal ?? 0;
	const percentageChange = insights?.changeFromPreviousMonth ?? null;
	const purchasesThisMonth = currentMonth?.cartCount ?? 0;
	const averagePerPurchase = purchasesThisMonth > 0 ? currentMonthTotal / purchasesThisMonth : 0;
	const spentMore = (percentageChange ?? 0) > 0;

	return (
		<div className="flex h-dvh flex-col bg-background">
			<PageHeader title="Seus gastos" subtitle="Resumo das compras finalizadas" />

			<main className="pb-nav flex-1 overflow-y-auto">
				{insightsQuery.isPending && <LoadingState />}
				{insightsQuery.isError && (
					<ErrorState error={insightsQuery.error} onRetry={() => void insightsQuery.refetch()} />
				)}
				{insightsQuery.isSuccess && (
					<div className="mx-auto flex max-w-2xl flex-col gap-4 p-4">
						<div className="grid grid-cols-2 gap-3">
							<StatCard icon={<Wallet className="h-5 w-5" />} label="Neste mês">
								{formatCurrency(currentMonthTotal)}
							</StatCard>
							<StatCard
								icon={spentMore ? <TrendingUp className="h-5 w-5" /> : <TrendingDown className="h-5 w-5" />}
								iconClassName={spentMore ? "bg-warning/20 text-warning-strong" : undefined}
								label="Vs. mês passado"
								valueClassName={
									percentageChange === null ? undefined : spentMore ? "text-warning-strong" : "text-success"
								}
							>
								{percentageChange === null ? "—" : formatPercent(percentageChange)}
							</StatCard>
							<StatCard icon={<Receipt className="h-5 w-5" />} label="Média por compra">
								{formatCurrency(averagePerPurchase)}
							</StatCard>
							<StatCard icon={<ShoppingBag className="h-5 w-5" />} label="Compras no mês">
								{pluralize(purchasesThisMonth, "compra", "compras")}
							</StatCard>
						</div>

						<Card className="p-4">
							<h2 className="mb-4 text-base font-semibold text-foreground">Gastos por mês</h2>
							<div className="h-56">
								<ResponsiveContainer width="100%" height="100%">
									<LineChart data={monthlyData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
										<CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
										<XAxis
											dataKey="month"
											stroke="var(--muted-foreground)"
											fontSize={12}
											tickLine={false}
											axisLine={false}
										/>
										<YAxis
											stroke="var(--muted-foreground)"
											fontSize={12}
											tickLine={false}
											axisLine={false}
											width={64}
											tickFormatter={(value: number) => formatCompactCurrency(value)}
										/>
										<Tooltip
											formatter={(value) => [formatCurrency(Number(value)), "Gasto"]}
											contentStyle={{ borderRadius: 12, borderColor: "var(--border)" }}
										/>
										<Line
											type="monotone"
											dataKey="amount"
											stroke="var(--primary)"
											strokeWidth={3}
											dot={{ fill: "var(--primary)", strokeWidth: 0, r: 4 }}
											activeDot={{ r: 6 }}
										/>
									</LineChart>
								</ResponsiveContainer>
							</div>
						</Card>
					</div>
				)}
			</main>
		</div>
	);
}

function StatCard({
	icon,
	label,
	children,
	iconClassName,
	valueClassName,
}: {
	icon: ReactNode;
	label: string;
	children: ReactNode;
	iconClassName?: string;
	valueClassName?: string;
}) {
	return (
		<Card className="flex flex-col gap-3 p-4">
			<span
				className={cn(
					"flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-accent-foreground",
					iconClassName,
				)}
				aria-hidden="true"
			>
				{icon}
			</span>
			<span>
				<span className="block text-sm text-muted-foreground">{label}</span>
				<span className={cn("block text-xl font-bold tracking-tight tabular-nums text-foreground", valueClassName)}>
					{children}
				</span>
			</span>
		</Card>
	);
}
