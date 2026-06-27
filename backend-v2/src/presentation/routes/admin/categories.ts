import type { FastifyInstance } from "fastify";
import type { Container } from "../../../container.js";
import { db } from "../../../infrastructure/database/connection.js";
import { categories } from "../../../infrastructure/database/schema/index.js";
import { eq, isNull, count, asc } from "drizzle-orm";

export async function adminCategoryRoutes(
  fastify: FastifyInstance,
  opts: { container: Container }
) {
  // Auth guard
  fastify.addHook("onRequest", (fastify as any).authenticateAdmin);

  // GET /admin/product-categories
  fastify.get("/", async (request) => {
    const q = request.query as Record<string, string>;
    const limit = Math.min(parseInt(q.limit || "100", 10), 500);

    const rows = await db
      .select()
      .from(categories)
      .orderBy(asc(categories.rank), asc(categories.name))
      .limit(limit);

    // Build tree
    const byId = new Map<string, any>();
    const result: any[] = [];

    for (const c of rows) {
      const node = {
        id: c.id,
        name: c.name,
        handle: c.handle,
        description: c.description || null,
        is_active: c.isActive ?? true,
        is_internal: false,
        rank: c.rank ?? 0,
        parent_category_id: c.parentId || null,
        category_children: [] as any[],
        metadata: c.metadata || {},
        created_at: c.createdAt,
        updated_at: c.updatedAt,
      };
      byId.set(c.id, node);
    }

    for (const node of byId.values()) {
      if (node.parent_category_id && byId.has(node.parent_category_id)) {
        byId.get(node.parent_category_id)!.category_children.push(node);
      } else {
        result.push(node);
      }
    }

    return { product_categories: result, count: rows.length };
  });

  // POST /admin/product-categories — Create category
  fastify.post("/", async (request, reply) => {
    const body = request.body as any;
    const handle =
      body.handle ||
      body.name
        ?.toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");

    const [created] = await db
      .insert(categories)
      .values({
        id: `cat_${Date.now()}`,
        name: body.name,
        handle,
        description: body.description || null,
        parentId: body.parent_category_id || null,
        isActive: body.is_active ?? true,
        rank: body.rank ?? 0,
        metadata: body.metadata || {},
      })
      .returning();

    reply.code(201);
    return {
      product_category: {
        id: created.id,
        name: created.name,
        handle: created.handle,
        parent_category_id: created.parentId,
        metadata: created.metadata,
        created_at: created.createdAt,
        updated_at: created.updatedAt,
      },
    };
  });

  // POST /admin/product-categories/:id — Update category
  fastify.post("/:id", async (request, reply) => {
    const { id } = request.params as { id: string };
    const body = request.body as any;

    const updates: Record<string, any> = {};
    if (body.name !== undefined) updates.name = body.name;
    if (body.handle !== undefined) updates.handle = body.handle;
    if (body.description !== undefined) updates.description = body.description;
    if (body.metadata !== undefined) updates.metadata = body.metadata;
    if (body.rank !== undefined) updates.rank = body.rank;
    if (body.is_active !== undefined) updates.isActive = body.is_active;
    updates.updatedAt = new Date();

    const [updated] = await db
      .update(categories)
      .set(updates)
      .where(eq(categories.id, id))
      .returning();

    if (!updated) {
      reply.code(404);
      return { message: "Category not found" };
    }

    return {
      product_category: {
        id: updated.id,
        name: updated.name,
        handle: updated.handle,
        metadata: updated.metadata,
      },
    };
  });

  // DELETE /admin/product-categories/:id
  fastify.delete("/:id", async (request, reply) => {
    const { id } = request.params as { id: string };
    await db.delete(categories).where(eq(categories.id, id));
    reply.code(200);
    return { id, object: "product_category", deleted: true };
  });
}
