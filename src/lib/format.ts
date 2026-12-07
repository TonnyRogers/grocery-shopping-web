/**
 * Formatação e leitura de valores no padrão brasileiro (pt-BR / BRL).
 * Centraliza tudo o que aparece na tela: nenhum componente deve usar toFixed() para exibir valores.
 */

const LOCALE = "pt-BR";

const currencyFormatter = new Intl.NumberFormat(LOCALE, { style: "currency", currency: "BRL" });
const compactCurrencyFormatter = new Intl.NumberFormat(LOCALE, {
	style: "currency",
	currency: "BRL",
	notation: "compact",
	maximumFractionDigits: 1,
});
// Sem separador de milhar: o texto volta para os campos e "1.234" seria lido como 1,234.
const quantityFormatter = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 3, useGrouping: false });
const percentFormatter = new Intl.NumberFormat(LOCALE, {
	maximumFractionDigits: 1,
	signDisplay: "exceptZero",
});

/** 1234.5 -> "R$ 1.234,50" */
export function formatCurrency(value: number): string {
	return currencyFormatter.format(value);
}

/** 1234.5 -> "R$ 1,2 mil" (eixos de gráfico). */
export function formatCompactCurrency(value: number): string {
	return compactCurrencyFormatter.format(value);
}

/** 1.5 -> "1,5"; 2 -> "2" */
export function formatQuantity(value: number): string {
	return quantityFormatter.format(value);
}

/** 12.34 -> "+12,3%" (o valor já vem em pontos percentuais). */
export function formatPercent(value: number): string {
	return `${percentFormatter.format(value)}%`;
}

/** Valor numérico para preencher um campo de texto decimal: 4.5 -> "4,50". */
export function toDecimalInput(value: number, fractionDigits = 2): string {
	return value.toFixed(fractionDigits).replace(".", ",");
}

/**
 * Lê um número digitado pelo usuário aceitando vírgula ou ponto como separador decimal.
 * "4,50" -> 4.5 · "1.234,56" -> 1234.56 · "4.5" -> 4.5 · "" / "abc" -> NaN
 */
export function parseDecimal(input: string): number {
	const value = input.trim().replace(/\s|R\$/g, "");
	if (value === "") return Number.NaN;
	// Com vírgula, o ponto só pode ser separador de milhar.
	const normalized = value.includes(",") ? value.replace(/\./g, "").replace(",", ".") : value;
	return /^-?\d*\.?\d+$/.test(normalized) ? Number(normalized) : Number.NaN;
}

/**
 * Data de compra (YYYY-MM-DD, sem fuso) -> "07 de dez." ou, em outro ano, "07/12/2025".
 * Texto inesperado é devolvido sem alteração.
 */
export function formatShortDate(isoDate: string): string {
	const date = new Date(`${isoDate}T00:00:00`);
	if (Number.isNaN(date.getTime())) return isoDate;
	const sameYear = date.getFullYear() === new Date().getFullYear();
	return date.toLocaleDateString(
		LOCALE,
		sameYear ? { day: "2-digit", month: "short" } : { day: "2-digit", month: "2-digit", year: "numeric" },
	);
}

/** pluralize(1, "item", "itens") -> "1 item"; pluralize(3, ...) -> "3 itens" */
export function pluralize(count: number, singular: string, plural: string): string {
	return `${count} ${count === 1 ? singular : plural}`;
}
