/** Espelha o ProductOutput da API (grocery-shopping-service). */
export type Product = {
  id: string;
  name: string;
  quantity: number;
  price: number;
  subtotal: number;
  completed: boolean;
};

export type AddProductInput = Pick<Product, "name" | "quantity" | "price">;

export type UpdateProductInput = Partial<Pick<Product, "name" | "quantity" | "price" | "completed">>;
