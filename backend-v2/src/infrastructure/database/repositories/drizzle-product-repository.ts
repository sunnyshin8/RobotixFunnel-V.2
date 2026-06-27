import { eq, and, or, ilike, sql, inArray, gte, lte, count as drizzleCount } from "drizzle-orm";
import type { Database } from "../connection.js";
import { products, productVariants } from "../schema/index.js";
import {
  Product,
  ProductVariant,
  type ProductImage,
  type DescriptionSection,
  type ProductFile,
  type ProductSpecifications,
  type ProductStatus,
} from "../../../domain/entities/product.js";
import { PriceTier } from "../../../domain/value-objects/pricing.js";
import type {
  IProductRepository,
  ProductFilters,
  PaginationParams,
  PaginatedResult,
} from "../../../domain/repositories/product-repository.js";

export class DrizzleProductRepository implements IProductRepository {
  constructor(private db: Database) {}

  async findById(id: string): Promise<Product | null> {
    const rows = await this.db
      .select()
      .from(products)
      .where(eq(products.id, id))
      .limit(1);
    if (rows.length === 0) return null;

    const variants = await this.db
      .select()
      .from(productVariants)
      .where(eq(productVariants.productId, id));

    return this.toDomain(rows[0], variants);
  }

  async findByHandle(handle: string): Promise<Product | null> {
    const rows = await this.db
      .select()
      .from(products)
      .where(eq(products.handle, handle))
      .limit(1);
    if (rows.length === 0) return null;

    const variants = await this.db
      .select()
      .from(productVariants)
      .where(eq(productVariants.productId, rows[0].id));

    return this.toDomain(rows[0], variants);
  }

  async findByB2bId(b2bId: string): Promise<Product | null> {
    const rows = await this.db
      .select()
      .from(products)
      .where(eq(products.b2bId, b2bId))
      .limit(1);
    if (rows.length === 0) return null;

    const variants = await this.db
      .select()
      .from(productVariants)
      .where(eq(productVariants.productId, rows[0].id));

    return this.toDomain(rows[0], variants);
  }

  async findAll(
    filters?: ProductFilters,
    pagination?: PaginationParams
  ): Promise<PaginatedResult<Product>> {
    const conditions = this.buildFilters(filters);
    const offset = pagination?.offset ?? 0;
    const limit = pagination?.limit ?? 20;

    const [rows, totalResult] = await Promise.all([
      this.db
        .select()
        .from(products)
        .where(conditions ? and(...conditions) : undefined)
        .offset(offset)
        .limit(limit)
        .orderBy(products.createdAt),
      this.db
        .select({ count: drizzleCount() })
        .from(products)
        .where(conditions ? and(...conditions) : undefined),
    ]);

    const productIds = rows.map((r) => r.id);
    const allVariants =
      productIds.length > 0
        ? await this.db
            .select()
            .from(productVariants)
            .where(inArray(productVariants.productId, productIds))
        : [];

    const variantMap = new Map<string, typeof allVariants>();
    for (const v of allVariants) {
      const existing = variantMap.get(v.productId) ?? [];
      existing.push(v);
      variantMap.set(v.productId, existing);
    }

    const data = rows.map((row) =>
      this.toDomain(row, variantMap.get(row.id) ?? [])
    );

    return {
      data,
      total: totalResult[0]?.count ?? 0,
      offset,
      limit,
    };
  }

  async save(product: Product): Promise<Product> {
    const row = this.toRow(product);
    await this.db
      .insert(products)
      .values(row)
      .onConflictDoUpdate({
        target: products.id,
        set: { ...row, updatedAt: new Date() },
      });

    // Save variants
    for (const variant of product.variants) {
      const variantRow = this.variantToRow(variant);
      await this.db
        .insert(productVariants)
        .values(variantRow)
        .onConflictDoUpdate({
          target: productVariants.id,
          set: { ...variantRow, updatedAt: new Date() },
        });
    }

    return product;
  }

  async saveMany(prods: Product[]): Promise<void> {
    for (const product of prods) {
      await this.save(product);
    }
  }

  async delete(id: string): Promise<void> {
    await this.db.delete(products).where(eq(products.id, id));
  }

  async deleteMany(ids: string[]): Promise<void> {
    if (ids.length === 0) return;
    await this.db.delete(products).where(inArray(products.id, ids));
  }

  async count(filters?: ProductFilters): Promise<number> {
    const conditions = this.buildFilters(filters);
    const result = await this.db
      .select({ count: drizzleCount() })
      .from(products)
      .where(conditions ? and(...conditions) : undefined);
    return result[0]?.count ?? 0;
  }

  async findVariantById(id: string): Promise<ProductVariant | null> {
    const rows = await this.db
      .select()
      .from(productVariants)
      .where(eq(productVariants.id, id))
      .limit(1);
    return rows.length > 0 ? this.variantToDomain(rows[0]) : null;
  }

  async findVariantBySku(sku: string): Promise<ProductVariant | null> {
    const rows = await this.db
      .select()
      .from(productVariants)
      .where(eq(productVariants.sku, sku))
      .limit(1);
    return rows.length > 0 ? this.variantToDomain(rows[0]) : null;
  }

  async saveVariant(variant: ProductVariant): Promise<ProductVariant> {
    const row = this.variantToRow(variant);
    await this.db
      .insert(productVariants)
      .values(row)
      .onConflictDoUpdate({
        target: productVariants.id,
        set: { ...row, updatedAt: new Date() },
      });
    return variant;
  }

  async updateVariantStock(variantId: string, quantity: number): Promise<void> {
    await this.db
      .update(productVariants)
      .set({ inventoryQuantity: quantity, updatedAt: new Date() })
      .where(eq(productVariants.id, variantId));
  }

  async updateVariantPrice(
    variantId: string,
    price: number,
    costPrice?: number | null
  ): Promise<void> {
    const updates: Record<string, unknown> = { price, updatedAt: new Date() };
    if (costPrice !== undefined) updates.costPrice = costPrice;
    await this.db
      .update(productVariants)
      .set(updates)
      .where(eq(productVariants.id, variantId));
  }

  async bulkUpdateStock(
    updates: Array<{ variantId: string; quantity: number }>
  ): Promise<void> {
    for (const { variantId, quantity } of updates) {
      await this.updateVariantStock(variantId, quantity);
    }
  }

  // ---- Mapping helpers ----

  private buildFilters(filters?: ProductFilters) {
    if (!filters) return undefined;
    const conditions = [];
    if (filters.status)
      conditions.push(eq(products.status, filters.status));
    if (filters.categoryId)
      conditions.push(eq(products.categoryId, filters.categoryId));
    if (filters.brandId)
      conditions.push(eq(products.brandId, filters.brandId));
    if (filters.b2bId)
      conditions.push(eq(products.b2bId, filters.b2bId));
    if (filters.search) {
      conditions.push(
        or(
          ilike(products.title, `%${filters.search}%`),
          ilike(products.handle, `%${filters.search}%`)
        )!
      );
    }
    return conditions.length > 0 ? conditions : undefined;
  }

  private toDomain(
    row: typeof products.$inferSelect,
    variantRows: Array<typeof productVariants.$inferSelect>
  ): Product {
    return new Product({
      id: row.id,
      title: row.title,
      subtitle: row.subtitle,
      handle: row.handle,
      description: row.description,
      status: row.status as ProductStatus,
      thumbnail: row.thumbnail,
      weight: row.weight ? parseFloat(row.weight) : null,
      width: row.width ? parseFloat(row.width) : null,
      height: row.height ? parseFloat(row.height) : null,
      length: row.length ? parseFloat(row.length) : null,
      hsCode: row.hsCode,
      ean: row.ean,
      categoryId: row.categoryId,
      brandId: row.brandId,
      tags: row.tags as string[],
      images: row.images as ProductImage[],
      descriptionSections: row.descriptionSections as DescriptionSection[],
      specifications: row.specifications as ProductSpecifications,
      files: row.files as ProductFile[],
      priceTiers: (row.priceTiers as Array<{ minQuantity: number; price: number }>).map(
        (t) => PriceTier.create(t.minQuantity, t.price)
      ),
      rrpPrice: row.rrpPrice,
      warrantyMonths: row.warrantyMonths,
      netWeight: row.netWeight ? parseFloat(row.netWeight) : null,
      grossWeight: row.grossWeight ? parseFloat(row.grossWeight) : null,
      unitsPerBox: row.unitsPerBox,
      b2bId: row.b2bId,
      metadata: row.metadata as Record<string, unknown>,
      variants: variantRows.map((v) => this.variantToDomain(v)),
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    });
  }

  private toRow(product: Product) {
    return {
      id: product.id,
      title: product.title,
      subtitle: product.subtitle,
      handle: product.handle,
      description: product.description,
      status: product.status as "draft" | "published" | "archived",
      thumbnail: product.thumbnail,
      weight: product.weight?.toString() ?? null,
      width: product.width?.toString() ?? null,
      height: product.height?.toString() ?? null,
      length: product.length?.toString() ?? null,
      hsCode: product.hsCode,
      ean: product.ean,
      categoryId: product.categoryId,
      brandId: product.brandId,
      tags: product.tags,
      images: product.images,
      descriptionSections: product.descriptionSections,
      specifications: product.specifications,
      files: product.files,
      priceTiers: product.priceTiers.map((t) => ({
        minQuantity: t.minQuantity,
        price: t.price,
      })),
      rrpPrice: product.rrpPrice,
      warrantyMonths: product.warrantyMonths,
      netWeight: product.netWeight?.toString() ?? null,
      grossWeight: product.grossWeight?.toString() ?? null,
      unitsPerBox: product.unitsPerBox,
      b2bId: product.b2bId,
      metadata: product.metadata,
      createdAt: product.createdAt,
      updatedAt: product.updatedAt,
    };
  }

  private variantToDomain(
    row: typeof productVariants.$inferSelect
  ): ProductVariant {
    return new ProductVariant({
      id: row.id,
      title: row.title,
      sku: row.sku,
      barcode: row.barcode,
      productId: row.productId,
      inventoryQuantity: row.inventoryQuantity,
      manageInventory: row.manageInventory,
      allowBackorder: row.allowBackorder,
      price: row.price,
      costPrice: row.costPrice,
      compareAtPrice: row.compareAtPrice,
      currencyCode: row.currencyCode,
      weight: row.weight ? parseFloat(row.weight) : null,
      width: row.width ? parseFloat(row.width) : null,
      height: row.height ? parseFloat(row.height) : null,
      length: row.length ? parseFloat(row.length) : null,
      options: row.options as Record<string, string>,
      metadata: row.metadata as Record<string, unknown>,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    });
  }

  private variantToRow(variant: ProductVariant) {
    return {
      id: variant.id,
      title: variant.title,
      sku: variant.sku,
      barcode: variant.barcode,
      productId: variant.productId,
      inventoryQuantity: variant.inventoryQuantity,
      manageInventory: variant.manageInventory,
      allowBackorder: variant.allowBackorder,
      price: variant.price,
      costPrice: variant.costPrice,
      compareAtPrice: variant.compareAtPrice,
      currencyCode: variant.currencyCode,
      weight: variant.weight?.toString() ?? null,
      width: variant.width?.toString() ?? null,
      height: variant.height?.toString() ?? null,
      length: variant.length?.toString() ?? null,
      options: variant.options,
      metadata: variant.metadata,
      createdAt: variant.createdAt,
      updatedAt: variant.updatedAt,
    };
  }
}
