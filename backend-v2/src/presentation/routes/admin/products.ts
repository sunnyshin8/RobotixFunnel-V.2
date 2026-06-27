import type { FastifyInstance } from "fastify";
import type { Container } from "../../../container.js";
import { db } from "../../../infrastructure/database/connection.js";
import {
  products,
  productVariants,
  categories,
  brands,
} from "../../../infrastructure/database/schema/index.js";
import { eq, like, sql, desc, asc, count } from "drizzle-orm";

export async function adminProductRoutes(
  fastify: FastifyInstance,
  opts: { container: Container }
) {
  // Auth guard
  fastify.addHook("onRequest", (fastify as any).authenticateAdmin);

  // GET /admin/products — List products with variants & prices
  fastify.get("/", async (request) => {
    const q = request.query as Record<string, string>;
    const limit = Math.min(parseInt(q.limit || "20", 10), 200);
    const offset = parseInt(q.offset || "0", 10);

    const rows = await db
      .select()
      .from(products)
      .orderBy(desc(products.updatedAt))
      .limit(limit)
      .offset(offset);

    const [{ value: total }] = await db
      .select({ value: count() })
      .from(products);

    const enriched = await Promise.all(
      rows.map(async (p) => {
        const vars = await db
          .select()
          .from(productVariants)
          .where(eq(productVariants.productId, p.id));

        return {
          id: p.id,
          title: p.title,
          handle: p.handle,
          subtitle: p.subtitle,
          description: p.description,
          thumbnail: p.thumbnail,
          status: p.status,
          images: (p.images as any[]) || [],
          metadata: p.metadata || {},
          categories: [],
          collection_id: null,
          variants: vars.map((v) => ({
            id: v.id,
            title: v.title,
            sku: v.sku,
            inventory_quantity: v.inventoryQuantity,
            prices: [
              {
                amount: v.price,
                currency_code: "ron",
              },
            ],
          })),
          created_at: p.createdAt,
          updated_at: p.updatedAt,
        };
      })
    );

    return { products: enriched, count: Number(total), offset, limit };
  });

  // GET /admin/products/:id — Get single product
  fastify.get("/:id", async (request, reply) => {
    const { id } = request.params as { id: string };

    const [p] = await db
      .select()
      .from(products)
      .where(eq(products.id, id))
      .limit(1);

    if (!p) {
      reply.code(404);
      return { message: "Product not found" };
    }

    const vars = await db
      .select()
      .from(productVariants)
      .where(eq(productVariants.productId, p.id));

    return {
      product: {
        id: p.id,
        title: p.title,
        handle: p.handle,
        subtitle: p.subtitle,
        description: p.description,
        thumbnail: p.thumbnail,
        status: p.status,
        images: (p.images as any[]) || [],
        metadata: p.metadata || {},
        options: [],
        categories: [],
        variants: vars.map((v) => ({
          id: v.id,
          title: v.title,
          sku: v.sku,
          inventory_quantity: v.inventoryQuantity,
          prices: [{ amount: v.price, currency_code: "ron" }],
          images: [],
        })),
        created_at: p.createdAt,
        updated_at: p.updatedAt,
      },
    };
  });

  // POST /admin/products — Create product
  fastify.post("/", async (request, reply) => {
    const body = request.body as any;
    const handle =
      body.handle ||
      body.title
        ?.toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");

    const id = `prod_${Date.now()}`;

    const [created] = await db
      .insert(products)
      .values({
        id,
        title: body.title,
        handle,
        subtitle: body.subtitle || null,
        description: body.description || null,
        thumbnail: body.thumbnail || null,
        status: body.status || "draft",
        images: body.images || [],
        metadata: body.metadata || {},
      })
      .returning();

    // Create variants if provided
    if (body.variants?.length) {
      for (const v of body.variants) {
        const price =
          v.prices?.[0]?.amount ?? 0;
        await db.insert(productVariants).values({
          id: `var_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          productId: created.id,
          title: v.title || "Default",
          sku: v.sku || null,
          price,
          compareAtPrice: null,
          inventoryQuantity: v.inventory_quantity ?? 0,
          metadata: {},
        });
      }
    }

    reply.code(201);
    return { product: created };
  });

  // POST /admin/products/:id — Update product
  fastify.post("/:id", async (request, reply) => {
    const { id } = request.params as { id: string };
    const body = request.body as any;

    const updates: Record<string, any> = {};
    if (body.title !== undefined) updates.title = body.title;
    if (body.handle !== undefined) updates.handle = body.handle;
    if (body.description !== undefined) updates.description = body.description;
    if (body.subtitle !== undefined) updates.subtitle = body.subtitle;
    if (body.status !== undefined) updates.status = body.status;
    if (body.thumbnail !== undefined) updates.thumbnail = body.thumbnail;
    if (body.images !== undefined) updates.images = body.images;
    if (body.metadata !== undefined) updates.metadata = body.metadata;
    updates.updatedAt = new Date();

    const [updated] = await db
      .update(products)
      .set(updates)
      .where(eq(products.id, id))
      .returning();

    if (!updated) {
      reply.code(404);
      return { message: "Product not found" };
    }

    return { product: updated };
  });

  // DELETE /admin/products/:id — Delete product
  fastify.delete("/:id", async (request, reply) => {
    const { id } = request.params as { id: string };

    // Delete variants first
    await db
      .delete(productVariants)
      .where(eq(productVariants.productId, id));

    await db.delete(products).where(eq(products.id, id));

    reply.code(200);
    return { id, object: "product", deleted: true };
  });

  // POST /admin/products/:productId/variants/:variantId — Update variant
  fastify.post("/:productId/variants/:variantId", async (request, reply) => {
    const { variantId } = request.params as {
      productId: string;
      variantId: string;
    };
    const body = request.body as any;

    const updates: Record<string, any> = {};
    if (body.title !== undefined) updates.title = body.title;
    if (body.sku !== undefined) updates.sku = body.sku;
    if (body.inventory_quantity !== undefined)
      updates.inventoryQuantity = body.inventory_quantity;
    if (body.prices?.[0]?.amount !== undefined)
      updates.price = body.prices[0].amount;
    updates.updatedAt = new Date();

    const [updated] = await db
      .update(productVariants)
      .set(updates)
      .where(eq(productVariants.id, variantId))
      .returning();

    if (!updated) {
      reply.code(404);
      return { message: "Variant not found" };
    }

    return {
      variant: {
        id: updated.id,
        title: updated.title,
        sku: updated.sku,
        inventory_quantity: updated.inventoryQuantity,
        prices: [{ amount: updated.price, currency_code: "ron" }],
      },
    };
  });
}
