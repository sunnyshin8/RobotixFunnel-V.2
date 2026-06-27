import { BaseEntity } from "./base-entity.js";
import type { PriceTier } from "../value-objects/pricing.js";

// ============================================================================
// Cart Aggregate (with tier pricing support)
// ============================================================================

export type CartStatus = "active" | "completed" | "abandoned";

export class Cart extends BaseEntity {
  public customerId: string | null;
  public email: string | null;
  public status: CartStatus;
  public currencyCode: string;
  public items: CartItem[];
  public subtotal: number;
  public discountTotal: number;
  public shippingTotal: number;
  public taxTotal: number;
  public total: number;
  public salesChannelId: string | null;
  public metadata: Record<string, unknown>;

  constructor(props: {
    id: string;
    customerId?: string | null;
    email?: string | null;
    status?: CartStatus;
    currencyCode?: string;
    items?: CartItem[];
    subtotal?: number;
    discountTotal?: number;
    shippingTotal?: number;
    taxTotal?: number;
    total?: number;
    salesChannelId?: string | null;
    metadata?: Record<string, unknown>;
    createdAt?: Date;
    updatedAt?: Date;
  }) {
    super(props.id, props.createdAt, props.updatedAt);
    this.customerId = props.customerId ?? null;
    this.email = props.email ?? null;
    this.status = props.status ?? "active";
    this.currencyCode = props.currencyCode ?? "RON";
    this.items = props.items ?? [];
    this.subtotal = props.subtotal ?? 0;
    this.discountTotal = props.discountTotal ?? 0;
    this.shippingTotal = props.shippingTotal ?? 0;
    this.taxTotal = props.taxTotal ?? 0;
    this.total = props.total ?? 0;
    this.salesChannelId = props.salesChannelId ?? null;
    this.metadata = props.metadata ?? {};
  }

  addItem(item: CartItem): void {
    const existing = this.items.find(
      (i) => i.variantId === item.variantId
    );
    if (existing) {
      existing.quantity += item.quantity;
      existing.touch();
    } else {
      this.items.push(item);
    }
    this.recalculate();
  }

  updateItemQuantity(variantId: string, quantity: number): void {
    const item = this.items.find((i) => i.variantId === variantId);
    if (!item) throw new Error(`Cart item with variant '${variantId}' not found`);
    if (quantity <= 0) {
      this.removeItem(variantId);
      return;
    }
    item.quantity = quantity;
    item.touch();
    this.recalculate();
  }

  removeItem(variantId: string): void {
    this.items = this.items.filter((i) => i.variantId !== variantId);
    this.recalculate();
  }

  /** Apply tier pricing to all items based on their product's price tiers */
  applyTierPricing(tiersByVariant: Map<string, PriceTier[]>): void {
    for (const item of this.items) {
      const tiers = tiersByVariant.get(item.variantId);
      if (!tiers || tiers.length === 0) continue;

      const sorted = [...tiers].sort((a, b) => b.minQuantity - a.minQuantity);
      const applicable = sorted.find((t) => item.quantity >= t.minQuantity);

      if (applicable) {
        if (!item.metadata.originalUnitPrice) {
          item.metadata.originalUnitPrice = item.unitPrice;
        }
        item.compareAtUnitPrice = item.metadata.originalUnitPrice as number;
        item.unitPrice = applicable.price;
      } else if (item.metadata.originalUnitPrice) {
        // Restore original price when tier no longer applies
        item.unitPrice = item.metadata.originalUnitPrice as number;
        item.compareAtUnitPrice = null;
        delete item.metadata.originalUnitPrice;
      }
    }
    this.recalculate();
  }

  complete(): void {
    this.status = "completed";
    this.touch();
  }

  abandon(): void {
    this.status = "abandoned";
    this.touch();
  }

  private recalculate(): void {
    this.subtotal = this.items.reduce(
      (sum, item) => sum + item.unitPrice * item.quantity,
      0
    );
    this.taxTotal = Math.round(this.subtotal * 0.19);
    this.total =
      this.subtotal - this.discountTotal + this.shippingTotal + this.taxTotal;
    this.touch();
  }

  get itemCount(): number {
    return this.items.reduce((sum, item) => sum + item.quantity, 0);
  }

  get isEmpty(): boolean {
    return this.items.length === 0;
  }
}

// ============================================================================
// Cart Item
// ============================================================================

export class CartItem extends BaseEntity {
  public cartId: string;
  public productId: string;
  public variantId: string;
  public title: string;
  public thumbnail: string | null;
  public quantity: number;
  public unitPrice: number;
  public compareAtUnitPrice: number | null;
  public metadata: Record<string, unknown>;

  constructor(props: {
    id: string;
    cartId: string;
    productId: string;
    variantId: string;
    title: string;
    thumbnail?: string | null;
    quantity: number;
    unitPrice: number;
    compareAtUnitPrice?: number | null;
    metadata?: Record<string, unknown>;
    createdAt?: Date;
    updatedAt?: Date;
  }) {
    super(props.id, props.createdAt, props.updatedAt);
    this.cartId = props.cartId;
    this.productId = props.productId;
    this.variantId = props.variantId;
    this.title = props.title;
    this.thumbnail = props.thumbnail ?? null;
    this.quantity = props.quantity;
    this.unitPrice = props.unitPrice;
    this.compareAtUnitPrice = props.compareAtUnitPrice ?? null;
    this.metadata = props.metadata ?? {};
  }

  get lineTotal(): number {
    return this.unitPrice * this.quantity;
  }

  touch(): void {
    super.touch();
  }
}
