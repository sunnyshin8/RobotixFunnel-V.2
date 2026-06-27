import { BaseEntity } from "./base-entity.js";
import type { Address } from "../value-objects/address.js";
import { InvalidInvoiceStateError } from "../errors/domain-errors.js";

// ============================================================================
// Invoice Aggregate (Romanian B2B/B2C format)
// ============================================================================

export type InvoiceStatus = "draft" | "paid" | "cancelled" | "refunded";

export class Invoice extends BaseEntity {
  public orderId: string;
  public customerId: string;
  public invoiceNumber: string;
  public status: InvoiceStatus;
  public customerEmail: string;
  public customerPhone: string | null;
  public billingAddress: Address;
  public currencyCode: string;
  public subtotal: number; // in RON (not bani), per original logic
  public discountTotal: number;
  public shippingTotal: number;
  public taxTotal: number;
  public total: number;
  public notes: string | null;
  public items: InvoiceItem[];
  public cancelledAt: Date | null;
  public cancelledBy: string | null;
  public cancellationReason: string | null;

  constructor(props: {
    id: string;
    orderId: string;
    customerId: string;
    invoiceNumber: string;
    status?: InvoiceStatus;
    customerEmail: string;
    customerPhone?: string | null;
    billingAddress: Address;
    currencyCode?: string;
    subtotal: number;
    discountTotal?: number;
    shippingTotal?: number;
    taxTotal?: number;
    total: number;
    notes?: string | null;
    items?: InvoiceItem[];
    cancelledAt?: Date | null;
    cancelledBy?: string | null;
    cancellationReason?: string | null;
    createdAt?: Date;
    updatedAt?: Date;
  }) {
    super(props.id, props.createdAt, props.updatedAt);
    this.orderId = props.orderId;
    this.customerId = props.customerId;
    this.invoiceNumber = props.invoiceNumber;
    this.status = props.status ?? "paid";
    this.customerEmail = props.customerEmail;
    this.customerPhone = props.customerPhone ?? null;
    this.billingAddress = props.billingAddress;
    this.currencyCode = props.currencyCode ?? "RON";
    this.subtotal = props.subtotal;
    this.discountTotal = props.discountTotal ?? 0;
    this.shippingTotal = props.shippingTotal ?? 0;
    this.taxTotal = props.taxTotal ?? 0;
    this.total = props.total;
    this.notes = props.notes ?? null;
    this.items = props.items ?? [];
    this.cancelledAt = props.cancelledAt ?? null;
    this.cancelledBy = props.cancelledBy ?? null;
    this.cancellationReason = props.cancellationReason ?? null;
  }

  cancel(cancelledBy: string, reason: string): void {
    if (this.status === "cancelled") {
      throw new InvalidInvoiceStateError(this.id, this.status, "cancel");
    }
    this.status = "cancelled";
    this.cancelledAt = new Date();
    this.cancelledBy = cancelledBy;
    this.cancellationReason = reason;
    this.touch();
  }

  refund(): void {
    if (this.status !== "paid") {
      throw new InvalidInvoiceStateError(this.id, this.status, "refund");
    }
    this.status = "refunded";
    this.touch();
  }

  addItem(item: InvoiceItem): void {
    this.items.push(item);
    this.recalculate();
  }

  private recalculate(): void {
    this.subtotal = this.items.reduce((sum, item) => sum + item.total, 0);
    this.taxTotal = this.items.reduce(
      (sum, item) => sum + item.total * item.taxRate,
      0
    );
    this.total = this.subtotal - this.discountTotal + this.shippingTotal + this.taxTotal;
    this.touch();
  }

  get isCompany(): boolean {
    return this.billingAddress.isCompany;
  }

  get companyCui(): string | null {
    return this.billingAddress.companyCui;
  }
}

// ============================================================================
// Invoice Item
// ============================================================================

export class InvoiceItem extends BaseEntity {
  public invoiceId: string;
  public productId: string | null;
  public variantId: string | null;
  public title: string;
  public description: string | null;
  public thumbnail: string | null;
  public quantity: number;
  public unitPrice: number; // in RON
  public discount: number;
  public taxRate: number; // default 0.19 (19% Romanian VAT)
  public total: number;

  constructor(props: {
    id: string;
    invoiceId: string;
    productId?: string | null;
    variantId?: string | null;
    title: string;
    description?: string | null;
    thumbnail?: string | null;
    quantity: number;
    unitPrice: number;
    discount?: number;
    taxRate?: number;
    total?: number;
    createdAt?: Date;
  }) {
    super(props.id, props.createdAt);
    this.invoiceId = props.invoiceId;
    this.productId = props.productId ?? null;
    this.variantId = props.variantId ?? null;
    this.title = props.title;
    this.description = props.description ?? null;
    this.thumbnail = props.thumbnail ?? null;
    this.quantity = props.quantity;
    this.unitPrice = props.unitPrice;
    this.discount = props.discount ?? 0;
    this.taxRate = props.taxRate ?? 0.19;
    this.total = props.total ?? this.unitPrice * this.quantity - this.discount;
  }
}
