import type { FastifyInstance } from "fastify";
import type { Container } from "../../../container.js";
import { db } from "../../../infrastructure/database/connection.js";
import { promotions } from "../../../infrastructure/database/schema/index.js";
import { eq, count, desc } from "drizzle-orm";

export async function adminPromotionRoutes(
  fastify: FastifyInstance,
  opts: { container: Container }
) {
  // Auth guard
  fastify.addHook("onRequest", (fastify as any).authenticateAdmin);

  // GET /admin/promotions
  fastify.get("/", async (request) => {
    const q = request.query as Record<string, string>;
    const limit = Math.min(parseInt(q.limit || "50", 10), 200);
    const offset = parseInt(q.offset || "0", 10);

    const rows = await db
      .select()
      .from(promotions)
      .orderBy(desc(promotions.createdAt))
      .limit(limit)
      .offset(offset);

    const [{ value: total }] = await db
      .select({ value: count() })
      .from(promotions);

    return {
      promotions: rows.map((p) => ({
        id: p.id,
        code: p.code,
        type: p.type,
        is_active: p.isActive,
        value: p.value,
        min_order_amount: p.minOrderAmount,
        max_uses: p.maxUses,
        used_count: p.usedCount,
        starts_at: p.startsAt,
        ends_at: p.endsAt,
        created_at: p.createdAt,
        updated_at: p.updatedAt,
      })),
      count: Number(total),
      offset,
      limit,
    };
  });

  // POST /admin/promotions — Create promotion
  fastify.post("/", async (request, reply) => {
    const body = request.body as any;

    const id = `promo_${Date.now()}`;
    const value = body.application_method?.value?.toString() || body.value?.toString() || "0";

    const [created] = await db
      .insert(promotions)
      .values({
        id,
        code: body.code,
        type: body.type === "standard"
          ? (body.application_method?.type || "percentage")
          : (body.type || "percentage"),
        value,
        isActive: true,
        startsAt: body.starts_at ? new Date(body.starts_at) : null,
        endsAt: body.ends_at ? new Date(body.ends_at) : null,
      })
      .returning();

    reply.code(201);
    return {
      promotion: {
        id: created.id,
        code: created.code,
        type: created.type,
        is_active: created.isActive,
        value: created.value,
      },
    };
  });

  // POST /admin/promotions/:id — Update promotion
  fastify.post("/:id", async (request, reply) => {
    const { id } = request.params as { id: string };
    const body = request.body as any;

    const updates: Record<string, any> = {};
    if (body.code !== undefined) updates.code = body.code;
    if (body.is_disabled !== undefined) updates.isActive = !body.is_disabled;
    if (body.ends_at !== undefined)
      updates.endsAt = body.ends_at ? new Date(body.ends_at) : null;
    updates.updatedAt = new Date();

    const [updated] = await db
      .update(promotions)
      .set(updates)
      .where(eq(promotions.id, id))
      .returning();

    if (!updated) {
      reply.code(404);
      return { message: "Promotion not found" };
    }

    return {
      promotion: {
        id: updated.id,
        code: updated.code,
        type: updated.type,
      },
    };
  });

  // DELETE /admin/promotions/:id
  fastify.delete("/:id", async (request, reply) => {
    const { id } = request.params as { id: string };
    await db.delete(promotions).where(eq(promotions.id, id));
    reply.code(200);
    return { id, object: "promotion", deleted: true };
  });
}
