import type { Invoice, InvoiceStatus } from "../entities/invoice.js";
import type { PaginationParams, PaginatedResult } from "./product-repository.js";

export interface InvoiceFilters {
  status?: InvoiceStatus;
  customerId?: string;
  orderId?: string;
  search?: string;
  dateFrom?: Date;
  dateTo?: Date;
}

export interface InvoiceStatusCounts {
  all: number;
  paid: number;
  cancelled: number;
  refunded: number;
  draft: number;
}

export interface IInvoiceRepository {
  findById(id: string): Promise<Invoice | null>;
  findByOrderId(orderId: string): Promise<Invoice | null>;
  findAll(
    filters?: InvoiceFilters,
    pagination?: PaginationParams
  ): Promise<PaginatedResult<Invoice>>;
  findByCustomerId(
    customerId: string,
    pagination?: PaginationParams
  ): Promise<PaginatedResult<Invoice>>;
  save(invoice: Invoice): Promise<Invoice>;
  update(invoice: Invoice): Promise<Invoice>;
  delete(id: string): Promise<void>;
  deleteMany(ids: string[]): Promise<void>;
  count(filters?: InvoiceFilters): Promise<number>;
  getStatusCounts(filters?: Omit<InvoiceFilters, "status">): Promise<InvoiceStatusCounts>;
  generateInvoiceNumber(): Promise<string>;
}
