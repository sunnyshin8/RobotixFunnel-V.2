import type { FastifyInstance } from "fastify";
import type { Container } from "../../../container.js";
import { db } from "../../../infrastructure/database/connection.js";
import {
  categories,
  collections,
  collectionProducts,
  products,
  shippingOptions,
  paymentProviders,
  carts,
} from "../../../infrastructure/database/schema/index.js";
import { eq, and, sql, inArray } from "drizzle-orm";

export async function catalogRoutes(
  fastify: FastifyInstance,
  opts: { container: Container }
) {
  // ========================================================================
  // Product Categories
  // ========================================================================

  // GET /store/product-categories — List categories
  fastify.get("/product-categories", async (request) => {
    const query = request.query as Record<string, string>;
    const limit = parseInt(query.limit ?? "200");
    const handle = query.handle;
    const includeDescendants = query.include_descendants_tree === "true";

    let rows;
    if (handle) {
      rows = await db
        .select()
        .from(categories)
        .where(and(eq(categories.handle, handle), eq(categories.isActive, true)));
    } else {
      rows = await db
        .select()
        .from(categories)
        .where(eq(categories.isActive, true))
        .limit(limit);
    }

    // Build category tree
    const allCategories = await db
      .select()
      .from(categories)
      .where(eq(categories.isActive, true));

    function buildChildren(parentId: string): any[] {
      return allCategories
        .filter((c) => c.parentId === parentId)
        .map((c) => ({
          id: c.id,
          name: c.name,
          handle: c.handle,
          description: c.description,
          parent_category_id: c.parentId,
          rank: c.rank,
          metadata: c.metadata,
          created_at: c.createdAt.toISOString(),
          updated_at: c.updatedAt.toISOString(),
          category_children: includeDescendants ? buildChildren(c.id) : [],
        }));
    }

    const serialized = rows.map((c) => ({
      id: c.id,
      name: c.name,
      handle: c.handle,
      description: c.description,
      parent_category_id: c.parentId,
      rank: c.rank,
      metadata: c.metadata,
      created_at: c.createdAt.toISOString(),
      updated_at: c.updatedAt.toISOString(),
      category_children: buildChildren(c.id),
    }));

    return { product_categories: serialized };
  });

  // ========================================================================
  // Collections
  // ========================================================================

  // GET /store/collections — List collections
  fastify.get("/collections", async (request) => {
    const query = request.query as Record<string, string>;
    const limit = parseInt(query.limit ?? "50");
    const offset = parseInt(query.offset ?? "0");
    const handle = query.handle;

    let rows;
    if (handle) {
      rows = await db
        .select()
        .from(collections)
        .where(eq(collections.handle, handle));
    } else {
      rows = await db
        .select()
        .from(collections)
        .limit(limit)
        .offset(offset);
    }

    const [countResult] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(collections);

    // If requesting by handle, include products
    const serialized = await Promise.all(
      rows.map(async (c) => {
        const result: any = {
          id: c.id,
          title: c.title,
          handle: c.handle,
          metadata: c.metadata,
          created_at: c.createdAt.toISOString(),
          updated_at: c.updatedAt.toISOString(),
        };

        if (handle) {
          // Include related products
          const collProds = await db
            .select()
            .from(collectionProducts)
            .where(eq(collectionProducts.collectionId, c.id));
          const productIds = collProds.map((cp) => cp.productId);
          if (productIds.length > 0) {
            const prods = await db
              .select()
              .from(products)
              .where(inArray(products.id, productIds));
            result.products = prods.map((p) => ({
              id: p.id,
              title: p.title,
              handle: p.handle,
              thumbnail: p.thumbnail,
            }));
          } else {
            result.products = [];
          }
        }

        return result;
      })
    );

    return { collections: serialized, count: countResult.count };
  });

  // GET /store/collections/:id — Get a single collection
  fastify.get("/collections/:id", async (request, reply) => {
    const { id } = request.params as { id: string };

    const [collection] = await db
      .select()
      .from(collections)
      .where(eq(collections.id, id))
      .limit(1);

    if (!collection) return reply.status(404).send({ message: "Collection not found" });

    return {
      collection: {
        id: collection.id,
        title: collection.title,
        handle: collection.handle,
        metadata: collection.metadata,
        created_at: collection.createdAt.toISOString(),
        updated_at: collection.updatedAt.toISOString(),
      },
    };
  });

  // ========================================================================
  // Shipping Options
  // ========================================================================

  // GET /store/shipping-options — List shipping options
  fastify.get("/shipping-options", async (request) => {
    const query = request.query as Record<string, string>;
    const cartId = query.cart_id;

    let regionId: string | undefined;
    if (cartId) {
      const [cart] = await db
        .select()
        .from(carts)
        .where(eq(carts.id, cartId))
        .limit(1);
      if (cart) regionId = cart.regionId ?? undefined;
    }

    let rows;
    if (regionId) {
      rows = await db
        .select()
        .from(shippingOptions)
        .where(eq(shippingOptions.regionId, regionId));
    } else {
      rows = await db.select().from(shippingOptions);
    }

    return {
      shipping_options: rows.map((o) => ({
        id: o.id,
        name: o.name,
        region_id: o.regionId,
        price_type: o.priceType,
        amount: o.amount,
        currency_code: o.currencyCode,
        is_return: o.isReturn,
        metadata: o.metadata,
      })),
    };
  });

  // POST /store/shipping-options/:id/calculate — Calculate shipping price
  fastify.post("/shipping-options/:id/calculate", async (request, reply) => {
    const { id } = request.params as { id: string };
    const body = request.body as any;

    const [option] = await db
      .select()
      .from(shippingOptions)
      .where(eq(shippingOptions.id, id))
      .limit(1);

    if (!option) return reply.status(404).send({ message: "Shipping option not found" });

    return {
      shipping_option: {
        id: option.id,
        name: option.name,
        amount: option.amount,
        price_type: option.priceType,
        currency_code: option.currencyCode,
      },
    };
  });

  // ========================================================================
  // Payment Providers
  // ========================================================================

  // GET /store/payment-providers — List payment providers
  fastify.get("/payment-providers", async (request) => {
    const rows = await db.select().from(paymentProviders);
    return {
      payment_providers: rows.map((p) => ({
        id: p.id,
        is_installed: p.isInstalled,
      })),
    };
  });



  // ========================================================================
  // Locales
  // ========================================================================

  // GET /store/locales — List supported locales
  fastify.get("/locales", async () => {
    return {
      locales: [
        { code: "ro", name: "Română" },
        { code: "en", name: "English" },
      ],
    };
  });

  // ========================================================================
  // Invoices (store-facing)
  // ========================================================================

  // GET /store/invoices — Customer-facing invoice list
  fastify.get("/invoices", async (request) => {
    const query = request.query as Record<string, string>;
    const { listInvoices } = opts.container.useCases;
    const result = await listInvoices.execute({
      customerId: query.customer_id,
      orderId: query.order_id,
      offset: parseInt(query.offset ?? "0"),
      limit: parseInt(query.limit ?? "20"),
    });
    return {
      invoices: result.invoices.data,
      total: result.invoices.total,
    };
  });
}
