import { BaseEntity } from "./base-entity.js";
import type { Address } from "../value-objects/address.js";

// ============================================================================
// Order Aggregate
// ============================================================================

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "fulfilled"
  | "shipped"
  | "delivered"
  | "completed"
  | "cancelled"
  | "refunded";

export type FulfillmentStatus =
  | "not_fulfilled"
  | "partially_fulfilled"
  | "fulfilled"
  | "shipped"
  | "delivered";

export type PaymentStatus = "pending" | "authorized" | "captured" | "refunded" | "cancelled";

export class Order extends BaseEntity {
  public displayId: number;
  public customerId: string;
  public email: string;
  public status: OrderStatus;
  public fulfillmentStatus: FulfillmentStatus;
  public paymentStatus: PaymentStatus;
  public currencyCode: string;
  public shippingAddress: Address | null;
  public billingAddress: Address | null;
  public items: OrderItem[];
  public subtotal: number;
  public discountTotal: number;
  public shippingTotal: number;
  public taxTotal: number;
  public total: number;
  public taxRate: number;
  public salesChannelId: string | null;
  public notes: string | null;
  public metadata: Record<string, unknown>;
  public cancelledAt: Date | null;
  public fulfilledAt: Date | null;
  public shippedAt: Date | null;

  constructor(props: {
    id: string;
    displayId: number;
    customerId: string;
    email: string;
    status?: OrderStatus;
    fulfillmentStatus?: FulfillmentStatus;
    paymentStatus?: PaymentStatus;
    currencyCode?: string;
    shippingAddress?: Address | null;
    billingAddress?: Address | null;
    items?: OrderItem[];
    subtotal?: number;
    discountTotal?: number;
    shippingTotal?: number;
    taxTotal?: number;
    total?: number;
    taxRate?: number;
    salesChannelId?: string | null;
    notes?: string | null;
    metadata?: Record<string, unknown>;
    cancelledAt?: Date | null;
    fulfilledAt?: Date | null;
    shippedAt?: Date | null;
    createdAt?: Date;
    updatedAt?: Date;
  }) {
    super(props.id, props.createdAt, props.updatedAt);
    this.displayId = props.displayId;
    this.customerId = props.customerId;
    this.email = props.email;
    this.status = props.status ?? "pending";
    this.fulfillmentStatus = props.fulfillmentStatus ?? "not_fulfilled";
    this.paymentStatus = props.paymentStatus ?? "pending";
    this.currencyCode = props.currencyCode ?? "RON";
    this.shippingAddress = props.shippingAddress ?? null;
    this.billingAddress = props.billingAddress ?? null;
    this.items = props.items ?? [];
    this.subtotal = props.subtotal ?? 0;
    this.discountTotal = props.discountTotal ?? 0;
    this.shippingTotal = props.shippingTotal ?? 0;
    this.taxTotal = props.taxTotal ?? 0;
    this.total = props.total ?? 0;
    this.taxRate = props.taxRate ?? 0.19; // 19% Romanian VAT
    this.salesChannelId = props.salesChannelId ?? null;
    this.notes = props.notes ?? null;
    this.metadata = props.metadata ?? {};
    this.cancelledAt = props.cancelledAt ?? null;
    this.fulfilledAt = props.fulfilledAt ?? null;
    this.shippedAt = props.shippedAt ?? null;
  }

  confirm(): void {
    if (this.status !== "pending") {
      throw new Error(`Cannot confirm order in status '${this.status}'`);
    }
    this.status = "confirmed";
    this.touch();
  }

  markProcessing(): void {
    this.status = "processing";
    this.touch();
  }

  fulfill(): void {
    this.fulfillmentStatus = "fulfilled";
    this.fulfilledAt = new Date();
    this.status = "fulfilled";
    this.touch();
  }

  ship(trackingNumber?: string): void {
    this.fulfillmentStatus = "shipped";
    this.status = "shipped";
    this.shippedAt = new Date();
    if (trackingNumber) {
      this.metadata.trackingNumber = trackingNumber;
    }
    this.touch();
  }

  complete(): void {
    this.status = "completed";
    this.fulfillmentStatus = "delivered";
    this.touch();
  }

  cancel(): void {
    if (this.status === "completed" || this.status === "cancelled") {
      throw new Error(`Cannot cancel order in status '${this.status}'`);
    }
    this.status = "cancelled";
    this.cancelledAt = new Date();
    this.touch();
  }

  calculateTotals(): void {
    this.subtotal = this.items.reduce(
      (sum, item) => sum + item.unitPrice * item.quantity,
      0
    );
    this.taxTotal = Math.round(this.subtotal * this.taxRate);
    this.total = this.subtotal - this.discountTotal + this.shippingTotal + this.taxTotal;
    this.touch();
  }

  get itemCount(): number {
    return this.items.reduce((sum, item) => sum + item.quantity, 0);
  }
}

// ============================================================================
// Order Item
// ============================================================================

export class OrderItem extends BaseEntity {
  public orderId: string;
  public productId: string;
  public variantId: string;
  public title: string;
  public description: string | null;
  public thumbnail: string | null;
  public quantity: number;
  public unitPrice: number;
  public compareAtUnitPrice: number | null;
  public discount: number;
  public taxRate: number;
  public total: number;
  public metadata: Record<string, unknown>;

  constructor(props: {
    id: string;
    orderId: string;
    productId: string;
    variantId: string;
    title: string;
    description?: string | null;
    thumbnail?: string | null;
    quantity: number;
    unitPrice: number;
    compareAtUnitPrice?: number | null;
    discount?: number;
    taxRate?: number;
    total?: number;
    metadata?: Record<string, unknown>;
    createdAt?: Date;
    updatedAt?: Date;
  }) {
    super(props.id, props.createdAt, props.updatedAt);
    this.orderId = props.orderId;
    this.productId = props.productId;
    this.variantId = props.variantId;
    this.title = props.title;
    this.description = props.description ?? null;
    this.thumbnail = props.thumbnail ?? null;
    this.quantity = props.quantity;
    this.unitPrice = props.unitPrice;
    this.compareAtUnitPrice = props.compareAtUnitPrice ?? null;
    this.discount = props.discount ?? 0;
    this.taxRate = props.taxRate ?? 0.19;
    this.total = props.total ?? this.unitPrice * this.quantity;
    this.metadata = props.metadata ?? {};
  }

  get lineTotal(): number {
    return this.unitPrice * this.quantity - this.discount;
  }

  get lineTax(): number {
    return Math.round(this.lineTotal * this.taxRate);
  }
}
