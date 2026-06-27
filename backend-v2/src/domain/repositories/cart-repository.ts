import type { Cart } from "../entities/cart.js";

export interface ICartRepository {
  findById(id: string): Promise<Cart | null>;
  findByCustomerId(customerId: string): Promise<Cart | null>;
  save(cart: Cart): Promise<Cart>;
  update(cart: Cart): Promise<Cart>;
  delete(id: string): Promise<void>;
}
