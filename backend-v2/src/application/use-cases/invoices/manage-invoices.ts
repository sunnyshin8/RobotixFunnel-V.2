import type { IInvoiceRepository } from "../../../domain/repositories/invoice-repository.js";
import type { Invoice } from "../../../domain/entities/invoice.js";
import type { PaginatedResult } from "../../../domain/repositories/product-repository.js";
import type { InvoiceFilterDTO } from "../../dtos/index.js";
import { EntityNotFoundError } from "../../../domain/errors/domain-errors.js";

export class ListInvoicesUseCase {
  constructor(private invoiceRepo: IInvoiceRepository) {}

  async execute(filters: InvoiceFilterDTO): Promise<{
    invoices: PaginatedResult<Invoice>;
    statusCounts: { all: number; paid: number; cancelled: number; refunded: number; draft: number };
  }> {
    const invoiceFilters = {
      status: filters.status as any,
      customerId: filters.customerId,
      orderId: filters.orderId,
      search: filters.search,
      dateFrom: filters.dateFrom ? new Date(filters.dateFrom) : undefined,
      dateTo: filters.dateTo ? new Date(filters.dateTo) : undefined,
    };

    const [invoices, statusCounts] = await Promise.all([
      this.invoiceRepo.findAll(invoiceFilters, {
        offset: filters.offset ?? 0,
        limit: filters.limit ?? 20,
      }),
      this.invoiceRepo.getStatusCounts({
        customerId: filters.customerId,
        orderId: filters.orderId,
        search: filters.search,
      }),
    ]);

    return { invoices, statusCounts };
  }
}

export class GetInvoiceUseCase {
  constructor(private invoiceRepo: IInvoiceRepository) {}

  async execute(id: string): Promise<Invoice> {
    const invoice = await this.invoiceRepo.findById(id);
    if (!invoice) throw new EntityNotFoundError("Invoice", id);
    return invoice;
  }
}

export class UpdateInvoiceUseCase {
  constructor(private invoiceRepo: IInvoiceRepository) {}

  async execute(
    id: string,
    updates: { status?: string; notes?: string; cancelledBy?: string; cancellationReason?: string }
  ): Promise<Invoice> {
    const invoice = await this.invoiceRepo.findById(id);
    if (!invoice) throw new EntityNotFoundError("Invoice", id);

    if (updates.status === "cancelled" && updates.cancelledBy && updates.cancellationReason) {
      invoice.cancel(updates.cancelledBy, updates.cancellationReason);
    } else if (updates.status === "refunded") {
      invoice.refund();
    }

    if (updates.notes !== undefined) {
      invoice.notes = updates.notes;
    }

    return this.invoiceRepo.update(invoice);
  }
}

export class DeleteInvoiceUseCase {
  constructor(private invoiceRepo: IInvoiceRepository) {}

  async execute(id: string): Promise<void> {
    const invoice = await this.invoiceRepo.findById(id);
    if (!invoice) throw new EntityNotFoundError("Invoice", id);
    await this.invoiceRepo.delete(id);
  }

  async executeMany(ids: string[]): Promise<void> {
    await this.invoiceRepo.deleteMany(ids);
  }
}
