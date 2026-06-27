import { eq, and, ilike, sql, inArray, gte, lte, count as drizzleCount, desc } from "drizzle-orm";
import type { Database } from "../connection.js";
import { invoices, invoiceItems, invoiceSequence } from "../schema/index.js";
import { Invoice, InvoiceItem, type InvoiceStatus } from "../../../domain/entities/invoice.js";
import { Address } from "../../../domain/value-objects/address.js";
import type {
  IInvoiceRepository,
  InvoiceFilters,
  InvoiceStatusCounts,
} from "../../../domain/repositories/invoice-repository.js";
import type { PaginationParams, PaginatedResult } from "../../../domain/repositories/product-repository.js";

export class DrizzleInvoiceRepository implements IInvoiceRepository {
  constructor(private db: Database) {}

  async findById(id: string): Promise<Invoice | null> {
    const rows = await this.db
      .select()
      .from(invoices)
      .where(eq(invoices.id, id))
      .limit(1);
    if (rows.length === 0) return null;

    const items = await this.db
      .select()
      .from(invoiceItems)
      .where(eq(invoiceItems.invoiceId, id));

    return this.toDomain(rows[0], items);
  }

  async findByOrderId(orderId: string): Promise<Invoice | null> {
    const rows = await this.db
      .select()
      .from(invoices)
      .where(eq(invoices.orderId, orderId))
      .limit(1);
    if (rows.length === 0) return null;

    const items = await this.db
      .select()
      .from(invoiceItems)
      .where(eq(invoiceItems.invoiceId, rows[0].id));

    return this.toDomain(rows[0], items);
  }

  async findAll(
    filters?: InvoiceFilters,
    pagination?: PaginationParams
  ): Promise<PaginatedResult<Invoice>> {
    const conditions = this.buildFilters(filters);
    const offset = pagination?.offset ?? 0;
    const limit = pagination?.limit ?? 20;

    const [rows, totalResult] = await Promise.all([
      this.db
        .select()
        .from(invoices)
        .where(conditions ? and(...conditions) : undefined)
        .offset(offset)
        .limit(limit)
        .orderBy(desc(invoices.createdAt)),
      this.db
        .select({ count: drizzleCount() })
        .from(invoices)
        .where(conditions ? and(...conditions) : undefined),
    ]);

    const invoiceIds = rows.map((r) => r.id);
    const allItems =
      invoiceIds.length > 0
        ? await this.db
            .select()
            .from(invoiceItems)
            .where(inArray(invoiceItems.invoiceId, invoiceIds))
        : [];

    const itemMap = new Map<string, typeof allItems>();
    for (const item of allItems) {
      const existing = itemMap.get(item.invoiceId) ?? [];
      existing.push(item);
      itemMap.set(item.invoiceId, existing);
    }

    const data = rows.map((row) =>
      this.toDomain(row, itemMap.get(row.id) ?? [])
    );

    return { data, total: totalResult[0]?.count ?? 0, offset, limit };
  }

  async findByCustomerId(
    customerId: string,
    pagination?: PaginationParams
  ): Promise<PaginatedResult<Invoice>> {
    return this.findAll({ customerId }, pagination);
  }

  async save(invoice: Invoice): Promise<Invoice> {
    const row = this.toRow(invoice);
    await this.db.insert(invoices).values(row);

    for (const item of invoice.items) {
      await this.db.insert(invoiceItems).values(this.itemToRow(item));
    }

    return invoice;
  }

  async update(invoice: Invoice): Promise<Invoice> {
    const row = this.toRow(invoice);
    await this.db
      .update(invoices)
      .set({ ...row, updatedAt: new Date() })
      .where(eq(invoices.id, invoice.id));
    return invoice;
  }

  async delete(id: string): Promise<void> {
    await this.db.delete(invoices).where(eq(invoices.id, id));
  }

  async deleteMany(ids: string[]): Promise<void> {
    if (ids.length === 0) return;
    await this.db.delete(invoices).where(inArray(invoices.id, ids));
  }

  async count(filters?: InvoiceFilters): Promise<number> {
    const conditions = this.buildFilters(filters);
    const result = await this.db
      .select({ count: drizzleCount() })
      .from(invoices)
      .where(conditions ? and(...conditions) : undefined);
    return result[0]?.count ?? 0;
  }

  async getStatusCounts(
    filters?: Omit<InvoiceFilters, "status">
  ): Promise<InvoiceStatusCounts> {
    const baseConditions = this.buildFilters(filters as InvoiceFilters);
    const where = baseConditions ? and(...baseConditions) : undefined;

    const result = await this.db
      .select({
        status: invoices.status,
        count: drizzleCount(),
      })
      .from(invoices)
      .where(where)
      .groupBy(invoices.status);

    const counts: InvoiceStatusCounts = {
      all: 0,
      paid: 0,
      cancelled: 0,
      refunded: 0,
      draft: 0,
    };

    for (const row of result) {
      const status = row.status as keyof Omit<InvoiceStatusCounts, "all">;
      counts[status] = row.count;
      counts.all += row.count;
    }

    return counts;
  }

  async generateInvoiceNumber(): Promise<string> {
    const year = new Date().getFullYear();

    // Upsert: increment sequence for current year
    await this.db
      .insert(invoiceSequence)
      .values({ year, lastNumber: 1 })
      .onConflictDoUpdate({
        target: invoiceSequence.year,
        set: { lastNumber: sql`${invoiceSequence.lastNumber} + 1` },
      });

    const result = await this.db
      .select()
      .from(invoiceSequence)
      .where(eq(invoiceSequence.year, year))
      .limit(1);

    const seq = result[0]?.lastNumber ?? 1;
    return `RF-${year}-${String(seq).padStart(6, "0")}`;
  }

  // ---- Mapping helpers ----

  private buildFilters(filters?: InvoiceFilters) {
    if (!filters) return undefined;
    const conditions = [];
    if (filters.status)
      conditions.push(eq(invoices.status, filters.status));
    if (filters.customerId)
      conditions.push(eq(invoices.customerId, filters.customerId));
    if (filters.orderId)
      conditions.push(eq(invoices.orderId, filters.orderId));
    if (filters.search) {
      conditions.push(
        ilike(invoices.invoiceNumber, `%${filters.search}%`)
      );
    }
    if (filters.dateFrom)
      conditions.push(gte(invoices.createdAt, filters.dateFrom));
    if (filters.dateTo)
      conditions.push(lte(invoices.createdAt, filters.dateTo));
    return conditions.length > 0 ? conditions : undefined;
  }

  private toDomain(
    row: typeof invoices.$inferSelect,
    itemRows: Array<typeof invoiceItems.$inferSelect>
  ): Invoice {
    const addr = row.billingAddress as Record<string, unknown>;
    return new Invoice({
      id: row.id,
      orderId: row.orderId,
      customerId: row.customerId,
      invoiceNumber: row.invoiceNumber,
      status: row.status as InvoiceStatus,
      customerEmail: row.customerEmail,
      customerPhone: row.customerPhone,
      billingAddress: Address.create({
        firstName: (addr.firstName as string) ?? "",
        lastName: (addr.lastName as string) ?? "",
        company: addr.company as string | null,
        address1: (addr.address1 as string) ?? "",
        address2: addr.address2 as string | null,
        city: (addr.city as string) ?? "",
        postalCode: (addr.postalCode as string) ?? "",
        province: addr.province as string | null,
        countryCode: (addr.countryCode as string) ?? "RO",
        phone: addr.phone as string | null,
        isCompany: (addr.isCompany as boolean) ?? false,
        companyCui: addr.companyCui as string | null,
        companyRegistrationNumber: addr.companyRegistrationNumber as string | null,
      }),
      currencyCode: row.currencyCode,
      subtotal: parseFloat(row.subtotal),
      discountTotal: parseFloat(row.discountTotal),
      shippingTotal: parseFloat(row.shippingTotal),
      taxTotal: parseFloat(row.taxTotal),
      total: parseFloat(row.total),
      notes: row.notes,
      items: itemRows.map((item) => this.itemToDomain(item)),
      cancelledAt: row.cancelledAt,
      cancelledBy: row.cancelledBy,
      cancellationReason: row.cancellationReason,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    });
  }

  private toRow(invoice: Invoice) {
    return {
      id: invoice.id,
      orderId: invoice.orderId,
      customerId: invoice.customerId,
      invoiceNumber: invoice.invoiceNumber,
      status: invoice.status as "draft" | "paid" | "cancelled" | "refunded",
      customerEmail: invoice.customerEmail,
      customerPhone: invoice.customerPhone,
      billingAddress: {
        firstName: invoice.billingAddress.firstName,
        lastName: invoice.billingAddress.lastName,
        company: invoice.billingAddress.company,
        address1: invoice.billingAddress.address1,
        address2: invoice.billingAddress.address2,
        city: invoice.billingAddress.city,
        postalCode: invoice.billingAddress.postalCode,
        province: invoice.billingAddress.province,
        countryCode: invoice.billingAddress.countryCode,
        phone: invoice.billingAddress.phone,
        isCompany: invoice.billingAddress.isCompany,
        companyCui: invoice.billingAddress.companyCui,
        companyRegistrationNumber: invoice.billingAddress.companyRegistrationNumber,
      },
      currencyCode: invoice.currencyCode,
      subtotal: invoice.subtotal.toString(),
      discountTotal: invoice.discountTotal.toString(),
      shippingTotal: invoice.shippingTotal.toString(),
      taxTotal: invoice.taxTotal.toString(),
      total: invoice.total.toString(),
      notes: invoice.notes,
      cancelledAt: invoice.cancelledAt,
      cancelledBy: invoice.cancelledBy,
      cancellationReason: invoice.cancellationReason,
      createdAt: invoice.createdAt,
      updatedAt: invoice.updatedAt,
    };
  }

  private itemToDomain(row: typeof invoiceItems.$inferSelect): InvoiceItem {
    return new InvoiceItem({
      id: row.id,
      invoiceId: row.invoiceId,
      productId: row.productId,
      variantId: row.variantId,
      title: row.title,
      description: row.description,
      thumbnail: row.thumbnail,
      quantity: row.quantity,
      unitPrice: parseFloat(row.unitPrice),
      discount: parseFloat(row.discount),
      taxRate: parseFloat(row.taxRate),
      total: parseFloat(row.total),
      createdAt: row.createdAt,
    });
  }

  private itemToRow(item: InvoiceItem) {
    return {
      id: item.id,
      invoiceId: item.invoiceId,
      productId: item.productId,
      variantId: item.variantId,
      title: item.title,
      description: item.description,
      thumbnail: item.thumbnail,
      quantity: item.quantity,
      unitPrice: item.unitPrice.toString(),
      discount: item.discount.toString(),
      taxRate: item.taxRate.toString(),
      total: item.total.toString(),
      createdAt: item.createdAt,
    };
  }
}
