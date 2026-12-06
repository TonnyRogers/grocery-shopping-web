export type MonthlySpending = {
  /** YYYY-MM */
  month: string;
  total: number;
  cartCount: number;
};

export type SpendingInsights = {
  monthly: MonthlySpending[];
  currentMonthTotal: number;
  previousMonthTotal: number;
  /** Variação % vs. mês anterior; null quando o mês anterior não teve gastos. */
  changeFromPreviousMonth: number | null;
};
