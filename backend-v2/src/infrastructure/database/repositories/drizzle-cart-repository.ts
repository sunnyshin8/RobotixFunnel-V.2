import { eq } from "drizzle-orm";
import type { Database } from "../connection.js";
import { carts, cartItems } from "../schema/index.js";
import type { ICartRepository } from "../../../domain/repositories/cart-repository.js";
import { Cart, CartItem } from "../../../domain/entities/cart.js";

export class DrizzleCartRepository implements ICartRepository {
  constructor(private db: Database) {}

  async findById(id: string): Promise<Cart | null> {
    const rows = await this.db.select().from(carts).where(eq(carts.id, id)).limit(1);
    if (rows.length === 0) return null;

    const items = await this.db
      .select()
      .from(cartItems)
      .where(eq(cartItems.cartId, id));

    return this.toDomain(rows[0], items);
  }

  async findByCustomerId(customerId: string): Promise<Cart | null> {
    const rows = await this.db
      .select()
      .from(carts)
      .where(eq(carts.customerId, customerId))
      .limit(1);
    if (rows.length === 0) return null;

    const items = await this.db
      .select()
      .from(cartItems)
      .where(eq(cartItems.cartId, rows[0].id));

    return this.toDomain(rows[0], items);
  }

  async save(cart: Cart): Promise<Cart> {
    await this.db.insert(carts).values({
      id: cart.id,
      customerId: cart.customerId,
      email: cart.email,
      status: cart.status,
      currencyCode: cart.currencyCode,
      subtotal: cart.subtotal,
      discountTotal: cart.discountTotal,
      shippingTotal: cart.shippingTotal,
      taxTotal: cart.taxTotal,
      total: cart.total,
      salesChannelId: cart.salesChannelId,
      metadata: cart.metadata,
      createdAt: cart.createdAt,
      updatedAt: cart.updatedAt,
    });

    if (cart.items.length > 0) {
      await this.db.insert(cartItems).values(
        cart.items.map((item) => ({
          id: item.id,
          cartId: cart.id,
          productId: item.productId,
          variantId: item.variantId,
          title: item.title,
          thumbnail: item.thumbnail,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          compareAtUnitPrice: item.compareAtUnitPrice,
          metadata: item.metadata,
          createdAt: item.createdAt,
          updatedAt: item.updatedAt,
        }))
      );
    }

    return cart;
  }

  async update(cart: Cart): Promise<Cart> {
    await this.db
      .update(carts)
      .set({
        customerId: cart.customerId,
        email: cart.email,
        status: cart.status,
        subtotal: cart.subtotal,
        discountTotal: cart.discountTotal,
        shippingTotal: cart.shippingTotal,
        taxTotal: cart.taxTotal,
        total: cart.total,
        metadata: cart.metadata,
        updatedAt: new Date(),
      })
      .where(eq(carts.id, cart.id));

    // Replace all items
    await this.db.delete(cartItems).where(eq(cartItems.cartId, cart.id));

    if (cart.items.length > 0) {
      await this.db.insert(cartItems).values(
        cart.items.map((item) => ({
          id: item.id,
          cartId: cart.id,
          productId: item.productId,
          variantId: item.variantId,
          title: item.title,
          thumbnail: item.thumbnail,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          compareAtUnitPrice: item.compareAtUnitPrice,
          metadata: item.metadata,
          createdAt: item.createdAt,
          updatedAt: item.updatedAt,
        }))
      );
    }

    return cart;
  }

  async delete(id: string): Promise<void> {
    await this.db.delete(carts).where(eq(carts.id, id));
  }

  // ────────────────────────────────────────────────────────────────────────
  // Mapping helpers
  // ────────────────────────────────────────────────────────────────────────

  private toDomain(row: any, itemRows: any[]): Cart {
    return new Cart({
      id: row.id,
      customerId: row.customerId,
      email: row.email,
      status: row.status,
      currencyCode: row.currencyCode,
      items: itemRows.map(
        (ir) =>
          new CartItem({
            id: ir.id,
            cartId: ir.cartId,
            productId: ir.productId,
            variantId: ir.variantId,
            title: ir.title,
            thumbnail: ir.thumbnail,
            quantity: ir.quantity,
            unitPrice: ir.unitPrice,
            compareAtUnitPrice: ir.compareAtUnitPrice,
            metadata: ir.metadata ?? {},
            createdAt: ir.createdAt,
            updatedAt: ir.updatedAt,
          })
      ),
      subtotal: row.subtotal,
      discountTotal: row.discountTotal,
      shippingTotal: row.shippingTotal,
      taxTotal: row.taxTotal,
      total: row.total,
      salesChannelId: row.salesChannelId,
      metadata: row.metadata ?? {},
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    });
  }
}
