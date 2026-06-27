import type { FastifyInstance } from "fastify";
import type { Container } from "../../../container.js";
import { db } from "../../../infrastructure/database/connection.js";
import { orders, orderItems, customers } from "../../../infrastructure/database/schema/index.js";
import { eq, count, desc } from "drizzle-orm";

export async function adminOrderRoutes(
  fastify: FastifyInstance,
  opts: { container: Container }
) {
  // Auth guard
  fastify.addHook("onRequest", (fastify as any).authenticateAdmin);

  // GET /admin/orders
  fastify.get("/", async (request) => {
    const q = request.query as Record<string, string>;
    const limit = Math.min(parseInt(q.limit || "20", 10), 200);
    const offset = parseInt(q.offset || "0", 10);

    const rows = await db
      .select()
      .from(orders)
      .orderBy(desc(orders.createdAt))
      .limit(limit)
      .offset(offset);

    const [{ value: total }] = await db
      .select({ value: count() })
      .from(orders);

    const enriched = await Promise.all(
      rows.map(async (o) => {
        let customer = null;
        if (o.customerId) {
          const [c] = await db
            .select()
            .from(customers)
            .where(eq(customers.id, o.customerId))
            .limit(1);
          if (c) {
            customer = {
              id: c.id,
              email: c.email,
              first_name: c.firstName,
              last_name: c.lastName,
            };
          }
        }

        return {
          id: o.id,
          display_id: o.displayId,
          status: o.status,
          email: o.email,
          customer_id: o.customerId,
          customer,
          currency_code: o.currencyCode,
          shipping_address: o.shippingAddress || null,
          billing_address: o.billingAddress || null,
          subtotal: o.subtotal,
          total: o.total,
          tax_total: o.taxTotal,
          shipping_total: o.shippingTotal,
          discount_total: o.discountTotal,
          payment_status: o.paymentStatus,
          fulfillment_status: o.fulfillmentStatus,
          created_at: o.createdAt,
          updated_at: o.updatedAt,
        };
      })
    );

    return { orders: enriched, count: Number(total), offset, limit };
  });

  // GET /admin/orders/:id
  fastify.get("/:id", async (request, reply) => {
    const { id } = request.params as { id: string };

    const [o] = await db
      .select()
      .from(orders)
      .where(eq(orders.id, id))
      .limit(1);

    if (!o) {
      reply.code(404);
      return { message: "Order not found" };
    }

    const items = await db
      .select()
      .from(orderItems)
      .where(eq(orderItems.orderId, id));

    let customer = null;
    if (o.customerId) {
      const [c] = await db
        .select()
        .from(customers)
        .where(eq(customers.id, o.customerId))
        .limit(1);
      if (c) {
        customer = {
          id: c.id,
          email: c.email,
          first_name: c.firstName,
          last_name: c.lastName,
          phone: c.phone,
        };
      }
    }

    return {
      order: {
        id: o.id,
        display_id: o.displayId,
        status: o.status,
        email: o.email,
        customer_id: o.customerId,
        customer,
        currency_code: o.currencyCode,
        shipping_address: o.shippingAddress || null,
        billing_address: o.billingAddress || null,
        items: items.map((i) => ({
          id: i.id,
          title: i.title,
          variant_id: i.variantId,
          product_id: i.productId,
          quantity: i.quantity,
          unit_price: i.unitPrice,
          total: i.total,
          thumbnail: i.thumbnail,
          metadata: i.metadata || {},
        })),
        subtotal: o.subtotal,
        total: o.total,
        tax_total: o.taxTotal,
        shipping_total: o.shippingTotal,
        discount_total: o.discountTotal,
        payment_status: o.paymentStatus,
        fulfillment_status: o.fulfillmentStatus,
        metadata: o.metadata || {},
        created_at: o.createdAt,
        updated_at: o.updatedAt,
      },
    };
  });
}
