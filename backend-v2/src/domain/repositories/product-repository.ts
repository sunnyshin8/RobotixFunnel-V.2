import type { Product, ProductVariant, ProductStatus } from "../entities/product.js";

// ============================================================================
// Repository Interfaces (Ports)
// These are contracts that the infrastructure layer must fulfill.
// The domain layer NEVER imports database/ORM code.
// ============================================================================

export interface PaginationParams {
  offset: number;
  limit: number;
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  offset: number;
  limit: number;
}

export interface ProductFilters {
  status?: ProductStatus;
  categoryId?: string;
  brandId?: string;
  search?: string;
  b2bId?: string;
  tags?: string[];
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
}

export interface IProductRepository {
  findById(id: string): Promise<Product | null>;
  findByHandle(handle: string): Promise<Product | null>;
  findByB2bId(b2bId: string): Promise<Product | null>;
  findAll(
    filters?: ProductFilters,
    pagination?: PaginationParams
  ): Promise<PaginatedResult<Product>>;
  save(product: Product): Promise<Product>;
  saveMany(products: Product[]): Promise<void>;
  delete(id: string): Promise<void>;
  deleteMany(ids: string[]): Promise<void>;
  count(filters?: ProductFilters): Promise<number>;

  // Variant operations
  findVariantById(id: string): Promise<ProductVariant | null>;
  findVariantBySku(sku: string): Promise<ProductVariant | null>;
  saveVariant(variant: ProductVariant): Promise<ProductVariant>;
  updateVariantStock(variantId: string, quantity: number): Promise<void>;
  updateVariantPrice(
    variantId: string,
    price: number,
    costPrice?: number | null
  ): Promise<void>;
  bulkUpdateStock(
    updates: Array<{ variantId: string; quantity: number }>
  ): Promise<void>;
}
