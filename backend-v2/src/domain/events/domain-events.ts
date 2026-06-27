/**
 * Base Domain Event
 * All domain events extend this. Events are dispatched through the event bus
 * and handled by application-layer subscribers.
 */
export abstract class DomainEvent {
  public readonly occurredAt: Date;
  public abstract readonly eventName: string;

  constructor(public readonly aggregateId: string) {
    this.occurredAt = new Date();
  }
}

// ============================================================================
// Order Events
// ============================================================================

export class OrderPlacedEvent extends DomainEvent {
  readonly eventName = "order.placed";
  constructor(
    aggregateId: string,
    public readonly customerId: string,
    public readonly email: string,
    public readonly total: number
  ) {
    super(aggregateId);
  }
}

export class OrderFulfilledEvent extends DomainEvent {
  readonly eventName = "order.fulfilled";
  constructor(aggregateId: string) {
    super(aggregateId);
  }
}

export class OrderShippedEvent extends DomainEvent {
  readonly eventName = "order.shipped";
  constructor(
    aggregateId: string,
    public readonly trackingNumber: string
  ) {
    super(aggregateId);
  }
}

export class OrderCompletedEvent extends DomainEvent {
  readonly eventName = "order.completed";
  constructor(aggregateId: string) {
    super(aggregateId);
  }
}

export class OrderCancelledEvent extends DomainEvent {
  readonly eventName = "order.cancelled";
  constructor(aggregateId: string) {
    super(aggregateId);
  }
}

// ============================================================================
// Invoice Events
// ============================================================================

export class InvoiceGeneratedEvent extends DomainEvent {
  readonly eventName = "invoice.generated";
  constructor(
    aggregateId: string,
    public readonly orderId: string,
    public readonly invoiceNumber: string
  ) {
    super(aggregateId);
  }
}

export class InvoiceCancelledEvent extends DomainEvent {
  readonly eventName = "invoice.cancelled";
  constructor(
    aggregateId: string,
    public readonly reason: string
  ) {
    super(aggregateId);
  }
}

// ============================================================================
// Product Events
// ============================================================================

export class ProductSyncedEvent extends DomainEvent {
  readonly eventName = "product.synced";
  constructor(
    aggregateId: string,
    public readonly b2bId: string,
    public readonly action: "created" | "updated"
  ) {
    super(aggregateId);
  }
}

export class StockUpdatedEvent extends DomainEvent {
  readonly eventName = "stock.updated";
  constructor(
    aggregateId: string,
    public readonly variantId: string,
    public readonly oldQuantity: number,
    public readonly newQuantity: number
  ) {
    super(aggregateId);
  }
}

// ============================================================================
// Cart Events
// ============================================================================

export class CartUpdatedEvent extends DomainEvent {
  readonly eventName = "cart.updated";
  constructor(aggregateId: string) {
    super(aggregateId);
  }
}

export class CartItemAddedEvent extends DomainEvent {
  readonly eventName = "cart.item.added";
  constructor(
    aggregateId: string,
    public readonly variantId: string,
    public readonly quantity: number
  ) {
    super(aggregateId);
  }
}

// ============================================================================
// Warehouse Events
// ============================================================================

export class WarehouseFulfillmentCompletedEvent extends DomainEvent {
  readonly eventName = "warehouse.fulfillment.completed";
  constructor(
    aggregateId: string,
    public readonly orderId: string
  ) {
    super(aggregateId);
  }
}
