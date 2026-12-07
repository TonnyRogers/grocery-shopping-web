import { env } from "@/config/env";
import { getAuthService } from "@/services/auth";

/** Erro da API no formato Problem Details (RFC 9457) devolvido pelo backend. */
export class ApiError extends Error {
	readonly status: number;
	readonly code: string | undefined;

	constructor(status: number, message: string, code?: string) {
		super(message);
		this.name = "ApiError";
		this.status = status;
		this.code = code;
	}
}

interface RequestOptions {
	method?: "GET" | "POST" | "PATCH" | "DELETE";
	body?: unknown;
	signal?: AbortSignal;
}

/** Cliente HTTP único: injeta o Bearer token e normaliza erros. */
export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
	const token = await (await getAuthService()).getIdToken();
	const headers: Record<string, string> = {};
	if (token) headers.authorization = `Bearer ${token}`;
	if (options.body !== undefined) headers["content-type"] = "application/json";

	let response: Response;
	try {
		response = await fetch(`${env.apiUrl}${path}`, {
			method: options.method ?? "GET",
			headers,
			body: options.body === undefined ? undefined : JSON.stringify(options.body),
			signal: options.signal,
		});
	} catch (error) {
		if (error instanceof DOMException && error.name === "AbortError") throw error;
		throw new ApiError(0, "Não foi possível conectar ao servidor", "NETWORK_ERROR");
	}

	if (response.status === 204) return undefined as T;

	const data = await response.json().catch(() => null);
	if (!response.ok) {
		throw new ApiError(
			response.status,
			data?.detail ?? data?.title ?? response.statusText,
			data?.code,
		);
	}
	return data as T;
}

/** Mensagem amigável (pt-BR) para exibir ao usuário. */
export function getErrorMessage(error: unknown): string {
	if (!(error instanceof ApiError)) return "Algo deu errado. Tente novamente.";
	switch (error.status) {
		case 0:
			return "Sem conexão com o servidor. Verifique sua internet.";
		case 400:
			return "Dados inválidos. Revise os campos e tente novamente.";
		case 401:
			return "Sua sessão expirou. Entre novamente.";
		case 403:
			return "Só quem criou o carrinho pode fazer isso.";
		case 404:
			return error.message === "Invite not found or expired"
				? "Este convite é inválido, já foi usado ou expirou. Peça um novo link."
				: "Não encontramos este item. Ele pode ter sido removido.";
		case 409:
			return "Este carrinho foi alterado em outro dispositivo ou pela outra pessoa. Os dados foram atualizados.";
		case 422:
			return businessRuleMessage(error.message);
		case 429:
			return "Muitas requisições. Aguarde um instante.";
		default:
			return "Erro no servidor. Tente novamente em instantes.";
	}
}

/** Traduz as regras de negócio (422) pelo `detail` que o backend envia. */
function businessRuleMessage(detail: string): string {
	if (detail === "An empty cart cannot be completed") {
		return "Adicione ao menos um produto antes de finalizar.";
	}
	if (detail === "You are already a member of this cart") {
		return "Você já participa deste carrinho.";
	}
	if (detail.startsWith("A cart can be shared by at most")) {
		return "Este carrinho já está compartilhado com outra pessoa.";
	}
	if (detail.startsWith("The owner cannot leave the cart")) {
		return "Quem criou o carrinho não pode sair dele. Exclua o carrinho, se quiser.";
	}
	return "Esta ação não é permitida para um carrinho finalizado.";
}
