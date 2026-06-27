import type { FastifyInstance } from "fastify";
import type { Container } from "../../../container.js";
import { db } from "../../../infrastructure/database/connection.js";
import { customers } from "../../../infrastructure/database/schema/index.js";
import { eq, count, desc } from "drizzle-orm";

export async function adminCustomerRoutes(
  fastify: FastifyInstance,
  opts: { container: Container }
) {
  // Auth guard
  fastify.addHook("onRequest", (fastify as any).authenticateAdmin);

  // GET /admin/customers
  fastify.get("/", async (request) => {
    const q = request.query as Record<string, string>;
    const limit = Math.min(parseInt(q.limit || "50", 10), 200);
    const offset = parseInt(q.offset || "0", 10);

    const rows = await db
      .select()
      .from(customers)
      .orderBy(desc(customers.createdAt))
      .limit(limit)
      .offset(offset);

    const [{ value: total }] = await db
      .select({ value: count() })
      .from(customers);

    return {
      customers: rows.map((c) => ({
        id: c.id,
        email: c.email,
        first_name: c.firstName,
        last_name: c.lastName,
        phone: c.phone,
        has_account: true,
        metadata: c.metadata || {},
        created_at: c.createdAt,
        updated_at: c.updatedAt,
      })),
      count: Number(total),
      offset,
      limit,
    };
  });

  // POST /admin/customers — Create customer
  fastify.post("/", async (request, reply) => {
    const body = request.body as any;

    const id = `cus_${Date.now()}`;

    const [created] = await db
      .insert(customers)
      .values({
        id,
        email: body.email,
        firstName: body.first_name || "",
        lastName: body.last_name || "",
        phone: body.phone || null,
        passwordHash: "",
        metadata: body.metadata || {},
      })
      .returning();

    reply.code(201);
    return {
      customer: {
        id: created.id,
        email: created.email,
        first_name: created.firstName,
        last_name: created.lastName,
        phone: created.phone,
        has_account: true,
        created_at: created.createdAt,
        updated_at: created.updatedAt,
      },
    };
  });

  // POST /admin/customers/:id — Update customer
  fastify.post("/:id", async (request, reply) => {
    const { id } = request.params as { id: string };
    const body = request.body as any;

    const updates: Record<string, any> = {};
    if (body.first_name !== undefined) updates.firstName = body.first_name;
    if (body.last_name !== undefined) updates.lastName = body.last_name;
    if (body.email !== undefined) updates.email = body.email;
    if (body.phone !== undefined) updates.phone = body.phone;
    if (body.metadata !== undefined) updates.metadata = body.metadata;
    updates.updatedAt = new Date();

    const [updated] = await db
      .update(customers)
      .set(updates)
      .where(eq(customers.id, id))
      .returning();

    if (!updated) {
      reply.code(404);
      return { message: "Customer not found" };
    }

    return {
      customer: {
        id: updated.id,
        email: updated.email,
        first_name: updated.firstName,
        last_name: updated.lastName,
        phone: updated.phone,
        has_account: true,
      },
    };
  });

  // DELETE /admin/customers/:id
  fastify.delete("/:id", async (request, reply) => {
    const { id } = request.params as { id: string };
    await db.delete(customers).where(eq(customers.id, id));
    reply.code(200);
    return { id, object: "customer", deleted: true };
  });
}
