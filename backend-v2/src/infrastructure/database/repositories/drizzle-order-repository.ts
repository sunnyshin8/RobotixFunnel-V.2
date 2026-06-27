import { eq, and, ilike, gte, lte, count as drizzleCount, desc, inArray } from "drizzle-orm";
import type { Database } from "../connection.js";
import { orders, orderItems } from "../schema/index.js";
import { Order, OrderItem, type OrderStatus } from "../../../domain/entities/order.js";
import { Address } from "../../../domain/value-objects/address.js";
import type {
  IOrderRepository,
  OrderFilters,
} from "../../../domain/repositories/order-repository.js";
import type { PaginationParams, PaginatedResult } from "../../../domain/repositories/product-repository.js";

export class DrizzleOrderRepository implements IOrderRepository {
  constructor(private db: Database) {}

  async findById(id: string): Promise<Order | null> {
    const rows = await this.db.select().from(orders).where(eq(orders.id, id)).limit(1);
    if (rows.length === 0) return null;
    const items = await this.db.select().from(orderItems).where(eq(orderItems.orderId, id));
    return this.toDomain(rows[0], items);
  }

  async findByDisplayId(displayId: number): Promise<Order | null> {
    const rows = await this.db.select().from(orders).where(eq(orders.displayId, displayId)).limit(1);
    if (rows.length === 0) return null;
    const items = await this.db.select().from(orderItems).where(eq(orderItems.orderId, rows[0].id));
    return this.toDomain(rows[0], items);
  }

  async findAll(filters?: OrderFilters, pagination?: PaginationParams): Promise<PaginatedResult<Order>> {
    const conditions = this.buildFilters(filters);
    const offset = pagination?.offset ?? 0;
    const limit = pagination?.limit ?? 20;

    const [rows, totalResult] = await Promise.all([
      this.db.select().from(orders)
        .where(conditions ? and(...conditions) : undefined)
        .offset(offset).limit(limit).orderBy(desc(orders.createdAt)),
      this.db.select({ count: drizzleCount() }).from(orders)
        .where(conditions ? and(...conditions) : undefined),
    ]);

    const orderIds = rows.map((r) => r.id);
    const allItems = orderIds.length > 0
      ? await this.db.select().from(orderItems).where(inArray(orderItems.orderId, orderIds))
      : [];

    const itemMap = new Map<string, typeof allItems>();
    for (const item of allItems) {
      const existing = itemMap.get(item.orderId) ?? [];
      existing.push(item);
      itemMap.set(item.orderId, existing);
    }

    return {
      data: rows.map((row) => this.toDomain(row, itemMap.get(row.id) ?? [])),
      total: totalResult[0]?.count ?? 0,
      offset, limit,
    };
  }

  async findByCustomerId(customerId: string, pagination?: PaginationParams): Promise<PaginatedResult<Order>> {
    return this.findAll({ customerId }, pagination);
  }

  async save(order: Order): Promise<Order> {
    const row = this.toRow(order);
    await this.db.insert(orders).values(row).onConflictDoUpdate({
      target: orders.id,
      set: { ...row, updatedAt: new Date() },
    });

    for (const item of order.items) {
      const itemRow = this.itemToRow(item);
      await this.db.insert(orderItems).values(itemRow).onConflictDoUpdate({
        target: orderItems.id,
        set: { ...itemRow, updatedAt: new Date() },
      });
    }
    return order;
  }

  async updateStatus(id: string, status: OrderStatus): Promise<void> {
    await this.db.update(orders).set({ status: status as any, updatedAt: new Date() }).where(eq(orders.id, id));
  }

  async delete(id: string): Promise<void> {
    await this.db.delete(orders).where(eq(orders.id, id));
  }

  async count(filters?: OrderFilters): Promise<number> {
    const conditions = this.buildFilters(filters);
    const result = await this.db.select({ count: drizzleCount() }).from(orders)
      .where(conditions ? and(...conditions) : undefined);
    return result[0]?.count ?? 0;
  }

  async getNextDisplayId(): Promise<number> {
    const result = await this.db.select({ maxId: orders.displayId }).from(orders)
      .orderBy(desc(orders.displayId)).limit(1);
    return (result[0]?.maxId ?? 0) + 1;
  }

  // ---- Mapping helpers ----

  private buildFilters(filters?: OrderFilters) {
    if (!filters) return undefined;
    const conditions = [];
    if (filters.status) conditions.push(eq(orders.status, filters.status as any));
    if (filters.customerId) conditions.push(eq(orders.customerId, filters.customerId));
    if (filters.email) conditions.push(ilike(orders.email, `%${filters.email}%`));
    if (filters.dateFrom) conditions.push(gte(orders.createdAt, filters.dateFrom));
    if (filters.dateTo) conditions.push(lte(orders.createdAt, filters.dateTo));
    return conditions.length > 0 ? conditions : undefined;
  }

  private addressFromJson(json: unknown): Address | null {
    if (!json) return null;
    const a = json as Record<string, unknown>;
    return Address.create({
      firstName: (a.firstName as string) ?? "",
      lastName: (a.lastName as string) ?? "",
      company: a.company as string | null,
      address1: (a.address1 as string) ?? "",
      address2: a.address2 as string | null,
      city: (a.city as string) ?? "",
      postalCode: (a.postalCode as string) ?? "",
      province: a.province as string | null,
      countryCode: (a.countryCode as string) ?? "RO",
      phone: a.phone as string | null,
      isCompany: (a.isCompany as boolean) ?? false,
      companyCui: a.companyCui as string | null,
      companyRegistrationNumber: a.companyRegistrationNumber as string | null,
    });
  }

  private toDomain(row: typeof orders.$inferSelect, itemRows: Array<typeof orderItems.$inferSelect>): Order {
    return new Order({
      id: row.id,
      displayId: row.displayId,
      customerId: row.customerId,
      email: row.email,
      status: row.status as OrderStatus,
      fulfillmentStatus: row.fulfillmentStatus as any,
      paymentStatus: row.paymentStatus as any,
      currencyCode: row.currencyCode,
      shippingAddress: this.addressFromJson(row.shippingAddress),
      billingAddress: this.addressFromJson(row.billingAddress),
      items: itemRows.map((item) => new OrderItem({
        id: item.id,
        orderId: item.orderId,
        productId: item.productId,
        variantId: item.variantId,
        title: item.title,
        description: item.description,
        thumbnail: item.thumbnail,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        compareAtUnitPrice: item.compareAtUnitPrice,
        discount: item.discount,
        taxRate: parseFloat(item.taxRate),
        total: item.total,
        metadata: item.metadata as Record<string, unknown>,
        createdAt: item.createdAt,
        updatedAt: item.updatedAt,
      })),
      subtotal: row.subtotal,
      discountTotal: row.discountTotal,
      shippingTotal: row.shippingTotal,
      taxTotal: row.taxTotal,
      total: row.total,
      taxRate: parseFloat(row.taxRate),
      salesChannelId: row.salesChannelId,
      notes: row.notes,
      metadata: row.metadata as Record<string, unknown>,
      cancelledAt: row.cancelledAt,
      fulfilledAt: row.fulfilledAt,
      shippedAt: row.shippedAt,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    });
  }

  private addressToJson(address: Address | null) {
    if (!address) return null;
    return {
      firstName: address.firstName,
      lastName: address.lastName,
      company: address.company,
      address1: address.address1,
      address2: address.address2,
      city: address.city,
      postalCode: address.postalCode,
      province: address.province,
      countryCode: address.countryCode,
      phone: address.phone,
      isCompany: address.isCompany,
      companyCui: address.companyCui,
      companyRegistrationNumber: address.companyRegistrationNumber,
    };
  }

  private toRow(order: Order) {
    return {
      id: order.id,
      customerId: order.customerId,
      email: order.email,
      status: order.status as any,
      fulfillmentStatus: order.fulfillmentStatus as any,
      paymentStatus: order.paymentStatus as any,
      currencyCode: order.currencyCode,
      shippingAddress: this.addressToJson(order.shippingAddress),
      billingAddress: this.addressToJson(order.billingAddress),
      subtotal: order.subtotal,
      discountTotal: order.discountTotal,
      shippingTotal: order.shippingTotal,
      taxTotal: order.taxTotal,
      total: order.total,
      taxRate: order.taxRate.toString(),
      salesChannelId: order.salesChannelId,
      notes: order.notes,
      metadata: order.metadata,
      cancelledAt: order.cancelledAt,
      fulfilledAt: order.fulfilledAt,
      shippedAt: order.shippedAt,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
    };
  }

  private itemToRow(item: OrderItem) {
    return {
      id: item.id,
      orderId: item.orderId,
      productId: item.productId,
      variantId: item.variantId,
      title: item.title,
      description: item.description,
      thumbnail: item.thumbnail,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      compareAtUnitPrice: item.compareAtUnitPrice,
      discount: item.discount,
      taxRate: item.taxRate.toString(),
      total: item.total,
      metadata: item.metadata,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
    };
  }
}
