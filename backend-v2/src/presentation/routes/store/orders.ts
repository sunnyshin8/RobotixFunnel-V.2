import type { FastifyInstance } from "fastify";
import type { Container } from "../../../container.js";
import { db } from "../../../infrastructure/database/connection.js";
import { orders, orderItems, products, productVariants } from "../../../infrastructure/database/schema/index.js";
import { eq, desc, and, inArray, sql } from "drizzle-orm";

function serializeOrder(order: any, items: any[] = []) {
  return {
    id: order.id,
    display_id: order.displayId,
    customer_id: order.customerId,
    email: order.email,
    status: order.status,
    fulfillment_status: order.fulfillmentStatus,
    payment_status: order.paymentStatus,
    currency_code: order.currencyCode,
    shipping_address: order.shippingAddress,
    billing_address: order.billingAddress,
    subtotal: order.subtotal,
    discount_total: order.discountTotal,
    shipping_total: order.shippingTotal,
    tax_total: order.taxTotal,
    total: order.total,
    notes: order.notes,
    metadata: order.metadata,
    cancelled_at: order.cancelledAt?.toISOString() ?? null,
    fulfilled_at: order.fulfilledAt?.toISOString() ?? null,
    shipped_at: order.shippedAt?.toISOString() ?? null,
    created_at: order.createdAt.toISOString(),
    updated_at: order.updatedAt.toISOString(),
    items: items.map((i) => ({
      id: i.id,
      order_id: i.orderId,
      product_id: i.productId,
      variant_id: i.variantId,
      title: i.title,
      description: i.description,
      thumbnail: i.thumbnail,
      quantity: i.quantity,
      unit_price: i.unitPrice,
      compare_at_unit_price: i.compareAtUnitPrice,
      discount: i.discount,
      tax_total: Math.round(i.unitPrice * i.quantity * parseFloat(i.taxRate ?? "0.19")),
      total: i.total,
      subtotal: i.unitPrice * i.quantity,
      original_total: (i.compareAtUnitPrice ?? i.unitPrice) * i.quantity,
      metadata: i.metadata,
      variant: null,
      product: null,
    })),
    payment_collections: [],
  };
}

export async function orderRoutes(
  fastify: FastifyInstance,
  opts: { container: Container }
) {
  // GET /store/orders — List orders for the current customer
  fastify.get("/orders", async (request, reply) => {
    const user = (request as any).user;
    const query = request.query as Record<string, string>;
    const limit = parseInt(query.limit ?? "10");
    const offset = parseInt(query.offset ?? "0");

    const conditions: any[] = [];
    if (user?.id) {
      conditions.push(eq(orders.customerId, user.id));
    }
    if (query.status) {
      conditions.push(eq(orders.status, query.status as any));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [countResult] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(orders)
      .where(whereClause);

    const orderRows = await db
      .select()
      .from(orders)
      .where(whereClause)
      .orderBy(desc(orders.createdAt))
      .limit(limit)
      .offset(offset);

    // Get items for all orders
    const orderIds = orderRows.map((o) => o.id);
    const allItems = orderIds.length > 0
      ? await db.select().from(orderItems).where(inArray(orderItems.orderId, orderIds))
      : [];

    const itemsByOrder = new Map<string, typeof allItems>();
    for (const item of allItems) {
      const existing = itemsByOrder.get(item.orderId) ?? [];
      existing.push(item);
      itemsByOrder.set(item.orderId, existing);
    }

    return {
      orders: orderRows.map((o) => serializeOrder(o, itemsByOrder.get(o.id) ?? [])),
      count: countResult.count,
      offset,
      limit,
    };
  });

  // GET /store/orders/:id — Get a single order
  fastify.get("/orders/:id", async (request, reply) => {
    const { id } = request.params as { id: string };

    const [order] = await db.select().from(orders).where(eq(orders.id, id)).limit(1);
    if (!order) return reply.status(404).send({ message: "Order not found" });

    const items = await db.select().from(orderItems).where(eq(orderItems.orderId, id));

    // Enrich items with product/variant data
    for (const item of items) {
      const [variant] = await db
        .select()
        .from(productVariants)
        .where(eq(productVariants.id, item.variantId))
        .limit(1);
      const [product] = await db
        .select()
        .from(products)
        .where(eq(products.id, item.productId))
        .limit(1);
      (item as any)._variant = variant ?? null;
      (item as any)._product = product ?? null;
    }

    const serialized = serializeOrder(order, items);
    // Enrich items with variant/product
    serialized.items = serialized.items.map((si: any, idx: number) => {
      const raw = items[idx] as any;
      return {
        ...si,
        variant: raw._variant
          ? {
              id: raw._variant.id,
              title: raw._variant.title,
              sku: raw._variant.sku,
              product_id: raw._variant.productId,
              options: raw._variant.options,
            }
          : null,
        product: raw._product
          ? {
              id: raw._product.id,
              title: raw._product.title,
              handle: raw._product.handle,
              thumbnail: raw._product.thumbnail,
            }
          : null,
      };
    });

    return { order: serialized };
  });

  // POST /store/orders/:id/transfer/request — Request order transfer
  fastify.post("/orders/:id/transfer/request", async (request, reply) => {
    const { id } = request.params as { id: string };
    const [order] = await db.select().from(orders).where(eq(orders.id, id)).limit(1);
    if (!order) return reply.status(404).send({ message: "Order not found" });

    return { order: { id: order.id, email: order.email } };
  });

  // POST /store/orders/:id/transfer/accept — Accept order transfer
  fastify.post("/orders/:id/transfer/accept", async (request, reply) => {
    const { id } = request.params as { id: string };
    const user = (request as any).user;
    if (!user?.id) return reply.status(401).send({ message: "Not authenticated" });

    await db.update(orders).set({ customerId: user.id, updatedAt: new Date() }).where(eq(orders.id, id));

    const [order] = await db.select().from(orders).where(eq(orders.id, id)).limit(1);
    return { order: serializeOrder(order) };
  });

  // POST /store/orders/:id/transfer/decline — Decline order transfer
  fastify.post("/orders/:id/transfer/decline", async (_request, reply) => {
    return { success: true };
  });
}
