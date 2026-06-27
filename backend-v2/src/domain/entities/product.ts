import { BaseEntity } from "./base-entity.js";
import type { PriceTier } from "../value-objects/pricing.js";

// ============================================================================
// Product Aggregate
// ============================================================================

export type ProductStatus = "draft" | "published" | "archived";

export interface ProductImage {
  url: string;
  alt: string;
  rank: number;
}

export interface DescriptionSection {
  title: string;
  content: string;
  order: number;
}

export interface ProductFile {
  name: string;
  url: string;
  type: string;
}

export interface ProductSpecifications {
  [key: string]: string | number | boolean;
}

export class Product extends BaseEntity {
  public title: string;
  public subtitle: string | null;
  public handle: string;
  public description: string | null;
  public status: ProductStatus;
  public thumbnail: string | null;
  public weight: number | null;
  public width: number | null;
  public height: number | null;
  public length: number | null;
  public hsCode: string | null; // TARIC code
  public ean: string | null;
  public categoryId: string | null;
  public brandId: string | null;
  public tags: string[];
  public images: ProductImage[];
  public descriptionSections: DescriptionSection[];
  public specifications: ProductSpecifications;
  public files: ProductFile[];
  public priceTiers: PriceTier[];
  public rrpPrice: number | null;
  public warrantyMonths: number | null;
  public netWeight: number | null;
  public grossWeight: number | null;
  public unitsPerBox: number | null;
  public b2bId: string | null; // PNI supplier ID
  public variants: ProductVariant[];
  public metadata: Record<string, unknown>;

  constructor(props: {
    id: string;
    title: string;
    subtitle?: string | null;
    handle: string;
    description?: string | null;
    status?: ProductStatus;
    thumbnail?: string | null;
    weight?: number | null;
    width?: number | null;
    height?: number | null;
    length?: number | null;
    hsCode?: string | null;
    ean?: string | null;
    categoryId?: string | null;
    brandId?: string | null;
    tags?: string[];
    images?: ProductImage[];
    descriptionSections?: DescriptionSection[];
    specifications?: ProductSpecifications;
    files?: ProductFile[];
    priceTiers?: PriceTier[];
    rrpPrice?: number | null;
    warrantyMonths?: number | null;
    netWeight?: number | null;
    grossWeight?: number | null;
    unitsPerBox?: number | null;
    b2bId?: string | null;
    variants?: ProductVariant[];
    metadata?: Record<string, unknown>;
    createdAt?: Date;
    updatedAt?: Date;
  }) {
    super(props.id, props.createdAt, props.updatedAt);
    this.title = props.title;
    this.subtitle = props.subtitle ?? null;
    this.handle = props.handle;
    this.description = props.description ?? null;
    this.status = props.status ?? "draft";
    this.thumbnail = props.thumbnail ?? null;
    this.weight = props.weight ?? null;
    this.width = props.width ?? null;
    this.height = props.height ?? null;
    this.length = props.length ?? null;
    this.hsCode = props.hsCode ?? null;
    this.ean = props.ean ?? null;
    this.categoryId = props.categoryId ?? null;
    this.brandId = props.brandId ?? null;
    this.tags = props.tags ?? [];
    this.images = props.images ?? [];
    this.descriptionSections = props.descriptionSections ?? [];
    this.specifications = props.specifications ?? {};
    this.files = props.files ?? [];
    this.priceTiers = props.priceTiers ?? [];
    this.rrpPrice = props.rrpPrice ?? null;
    this.warrantyMonths = props.warrantyMonths ?? null;
    this.netWeight = props.netWeight ?? null;
    this.grossWeight = props.grossWeight ?? null;
    this.unitsPerBox = props.unitsPerBox ?? null;
    this.b2bId = props.b2bId ?? null;
    this.variants = props.variants ?? [];
    this.metadata = props.metadata ?? {};
  }

  publish(): void {
    this.status = "published";
    this.touch();
  }

  unpublish(): void {
    this.status = "draft";
    this.touch();
  }

  archive(): void {
    this.status = "archived";
    this.touch();
  }

  addVariant(variant: ProductVariant): void {
    this.variants.push(variant);
    this.touch();
  }

  isFromPNI(): boolean {
    return this.b2bId !== null;
  }
}

// ============================================================================
// Product Variant
// ============================================================================

export class ProductVariant extends BaseEntity {
  public title: string;
  public sku: string | null;
  public barcode: string | null;
  public productId: string;
  public inventoryQuantity: number;
  public manageInventory: boolean;
  public allowBackorder: boolean;
  public price: number; // in smallest unit (bani)
  public costPrice: number | null;
  public compareAtPrice: number | null;
  public currencyCode: string;
  public weight: number | null;
  public width: number | null;
  public height: number | null;
  public length: number | null;
  public options: Record<string, string>;
  public metadata: Record<string, unknown>;

  constructor(props: {
    id: string;
    title: string;
    sku?: string | null;
    barcode?: string | null;
    productId: string;
    inventoryQuantity?: number;
    manageInventory?: boolean;
    allowBackorder?: boolean;
    price: number;
    costPrice?: number | null;
    compareAtPrice?: number | null;
    currencyCode?: string;
    weight?: number | null;
    width?: number | null;
    height?: number | null;
    length?: number | null;
    options?: Record<string, string>;
    metadata?: Record<string, unknown>;
    createdAt?: Date;
    updatedAt?: Date;
  }) {
    super(props.id, props.createdAt, props.updatedAt);
    this.title = props.title;
    this.sku = props.sku ?? null;
    this.barcode = props.barcode ?? null;
    this.productId = props.productId;
    this.inventoryQuantity = props.inventoryQuantity ?? 0;
    this.manageInventory = props.manageInventory ?? true;
    this.allowBackorder = props.allowBackorder ?? false;
    this.price = props.price;
    this.costPrice = props.costPrice ?? null;
    this.compareAtPrice = props.compareAtPrice ?? null;
    this.currencyCode = props.currencyCode ?? "RON";
    this.weight = props.weight ?? null;
    this.width = props.width ?? null;
    this.height = props.height ?? null;
    this.length = props.length ?? null;
    this.options = props.options ?? {};
    this.metadata = props.metadata ?? {};
  }

  updateStock(quantity: number): void {
    this.inventoryQuantity = quantity;
    this.touch();
  }

  adjustStock(delta: number): void {
    this.inventoryQuantity += delta;
    if (this.inventoryQuantity < 0) this.inventoryQuantity = 0;
    this.touch();
  }

  updatePrice(price: number, costPrice?: number | null): void {
    this.price = price;
    if (costPrice !== undefined) this.costPrice = costPrice;
    this.touch();
  }

  get margin(): number | null {
    if (!this.costPrice || this.costPrice === 0) return null;
    return ((this.price - this.costPrice) / this.price) * 100;
  }

  get markup(): number | null {
    if (!this.costPrice || this.costPrice === 0) return null;
    return ((this.price - this.costPrice) / this.costPrice) * 100;
  }

  isInStock(): boolean {
    return !this.manageInventory || this.inventoryQuantity > 0 || this.allowBackorder;
  }
}
