import type { FastifyInstance, FastifyRequest } from "fastify";
import type { Container } from "../../../container.js";
import { db } from "../../../infrastructure/database/connection.js";
import {
  products,
  productVariants,
  categories,
  brands,
} from "../../../infrastructure/database/schema/index.js";
import { eq, and, ilike, or, sql, desc, asc, inArray, type SQL, type SQLWrapper } from "drizzle-orm";
import type { InferSelectModel } from "drizzle-orm";

type Product = InferSelectModel<typeof products>;
type ProductVariant = InferSelectModel<typeof productVariants>;

function serializeProduct(product: Product, variants: ProductVariant[] = []) {
  return {
    id: product.id,
    title: product.title,
    subtitle: product.subtitle,
    handle: product.handle,
    description: product.description,
    status: product.status,
    thumbnail: product.thumbnail,
    weight: product.weight ? parseFloat(product.weight) : null,
    width: product.width ? parseFloat(product.width) : null,
    height: product.height ? parseFloat(product.height) : null,
    length: product.length ? parseFloat(product.length) : null,
    hs_code: product.hsCode,
    tags: product.tags ?? [],
    images: (product.images as (string | { url: string })[] ?? []).map((img: string | { url: string }) =>
      typeof img === "string" ? { url: img } : img
    ),
    metadata: product.metadata ?? {},
    created_at: product.createdAt?.toISOString?.() ?? product.createdAt,
    updated_at: product.updatedAt?.toISOString?.() ?? product.updatedAt,
    category_id: product.categoryId,
    collection_id: null,
    type: null,
    type_id: null,
    variants: variants.map((v) => ({
      id: v.id,
      title: v.title,
      sku: v.sku,
      barcode: v.barcode,
      product_id: v.productId,
      inventory_quantity: v.inventoryQuantity,
      manage_inventory: v.manageInventory,
      allow_backorder: v.allowBackorder,
      weight: v.weight ? parseFloat(v.weight) : null,
      width: v.width ? parseFloat(v.width) : null,
      height: v.height ? parseFloat(v.height) : null,
      length: v.length ? parseFloat(v.length) : null,
      options: v.options ?? {},
      metadata: v.metadata ?? {},
      created_at: v.createdAt?.toISOString?.() ?? v.createdAt,
      updated_at: v.updatedAt?.toISOString?.() ?? v.updatedAt,
      calculated_price: {
        calculated_amount: v.price,
        original_amount: v.compareAtPrice ?? v.price,
        currency_code: v.currencyCode ?? "RON",
        calculated_price: {
          money_amount: { amount: v.price, currency_code: v.currencyCode ?? "RON" },
        },
        original_price: {
          money_amount: {
            amount: v.compareAtPrice ?? v.price,
            currency_code: v.currencyCode ?? "RON",
          },
        },
        price_type: v.compareAtPrice ? "sale" : "default",
      },
      images: [],
    })),
  };
}

export async function productRoutes(
  fastify: FastifyInstance,
  opts: { container: Container }
) {
  // GET /store/products — List products with filtering
  fastify.get("/products", async (request: FastifyRequest) => {
    const query = request.query as Record<string, string>;
    const limit = Math.min(parseInt(query.limit ?? "20"), 500);
    const offset = parseInt(query.offset ?? "0");
    const regionId = query.region_id;
    const categoryId = query.category_id ?? (query["category_id[]"] as string);
    const search = query.q;
    const handle = query.handle;
    const id = query.id ?? (query["id[]"] as string);
    const order = query.order;

    const conditions: SQLWrapper[] = [eq(products.status, "published")];

    if (categoryId) {
      const categoryIds = Array.isArray(categoryId) ? categoryId : [categoryId];
      conditions.push(inArray(products.categoryId, categoryIds));
    }
    if (search) {
      conditions.push(
        or(
          ilike(products.title, `%${search}%`),
          ilike(products.handle, `%${search}%`),
          ilike(products.description, `%${search}%`)
        )
      );
    }
    if (handle) {
      conditions.push(eq(products.handle, handle));
    }
    if (id) {
      const ids = Array.isArray(id) ? id : [id];
      conditions.push(inArray(products.id, ids));
    }

    // Get count
    const [countResult] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(products)
      .where(and(...conditions));

    // Determine ordering
    let orderBy: SQL = desc(products.createdAt);
    if (order) {
      if (order === "title") orderBy = asc(products.title);
      else if (order === "-title") orderBy = desc(products.title);
      else if (order === "created_at") orderBy = asc(products.createdAt);
      else if (order === "-created_at") orderBy = desc(products.createdAt);
    }

    // Get products
    const productRows = await db
      .select()
      .from(products)
      .where(and(...conditions))
      .orderBy(orderBy)
      .limit(limit)
      .offset(offset);

    if (productRows.length === 0) {
      return { products: [], count: 0, offset, limit };
    }

    // Get variants for all products
    const productIds = productRows.map((p) => p.id);
    const variantRows = await db
      .select()
      .from(productVariants)
      .where(inArray(productVariants.productId, productIds));

    const variantsByProduct = new Map<string, typeof variantRows>();
    for (const v of variantRows) {
      const existing = variantsByProduct.get(v.productId) ?? [];
      existing.push(v);
      variantsByProduct.set(v.productId, existing);
    }

    const serialized = productRows.map((p) =>
      serializeProduct(p, variantsByProduct.get(p.id) ?? [])
    );

    return {
      products: serialized,
      count: countResult.count,
      offset,
      limit,
    };
  });

  // GET /store/products/:id — Get a single product
  fastify.get("/products/:id", async (request, reply) => {
    const { id } = request.params as { id: string };

    const [product] = await db
      .select()
      .from(products)
      .where(or(eq(products.id, id), eq(products.handle, id)))
      .limit(1);

    if (!product) {
      return reply.status(404).send({ message: "Product not found" });
    }

    const variants = await db
      .select()
      .from(productVariants)
      .where(eq(productVariants.productId, id));

    return { product: serializeProduct(product, variants) };
  });

  // GET /store/product-variants/:id — Get a single variant
  fastify.get("/product-variants/:id", async (request, reply) => {
    const { id } = request.params as { id: string };

    const [variant] = await db
      .select()
      .from(productVariants)
      .where(eq(productVariants.id, id))
      .limit(1);

    if (!variant) {
      return reply.status(404).send({ message: "Variant not found" });
    }

    return {
      variant: {
        id: variant.id,
        title: variant.title,
        sku: variant.sku,
        barcode: variant.barcode,
        product_id: variant.productId,
        inventory_quantity: variant.inventoryQuantity,
        manage_inventory: variant.manageInventory,
        allow_backorder: variant.allowBackorder,
        price: variant.price,
        cost_price: variant.costPrice,
        compare_at_price: variant.compareAtPrice,
        currency_code: variant.currencyCode,
        options: variant.options,
        metadata: variant.metadata,
        images: [],
        created_at: variant.createdAt.toISOString(),
        updated_at: variant.updatedAt.toISOString(),
      },
    };
  });
}
