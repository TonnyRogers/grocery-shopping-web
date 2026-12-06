import type { Product } from "./product";

export type CartStatus = "active" | "completed";

/** Espelha o CartOutput da API. total e itemCount são calculados pelo backend. */
export type ShoppingCart = {
  id: string;
  name: string;
  date: string;
  status: CartStatus;
  completed: boolean;
  total: number;
  itemCount: number;
  products: Product[];
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
};

export type CreateCartInput = Pick<ShoppingCart, "name" | "date">;

export type UpdateCartInput = Partial<CreateCartInput>;
