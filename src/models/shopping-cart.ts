import type { Product } from "./product";

export type CartStatus = "active" | "completed";

/** Papel de quem está logado NESTE carrinho (o mesmo carrinho é "owner" para um e "member" para o outro). */
export type CartRole = "owner" | "member";

export type CartMember = {
  id: string;
  role: CartRole;
};

/** Espelha o CartOutput da API. total e itemCount são calculados pelo backend. */
export type ShoppingCart = {
  id: string;
  name: string;
  date: string;
  status: CartStatus;
  completed: boolean;
  /** true quando há um parceiro além do dono. */
  shared: boolean;
  role: CartRole;
  members: CartMember[];
  total: number;
  itemCount: number;
  products: Product[];
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
};

export type CreateCartInput = Pick<ShoppingCart, "name" | "date">;

export type UpdateCartInput = Partial<CreateCartInput>;

/** Resposta de POST /v1/carts/:id/invites. O código só existe nesta resposta. */
export type CartInvite = {
  code: string;
  expiresAt: string;
};
