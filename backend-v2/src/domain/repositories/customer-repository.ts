import type { Customer } from "../entities/customer.js";
import type { PaginationParams, PaginatedResult } from "./product-repository.js";

export interface CustomerFilters {
  email?: string;
  search?: string;
  isCompany?: boolean;
}

export interface ICustomerRepository {
  findById(id: string): Promise<Customer | null>;
  findByEmail(email: string): Promise<Customer | null>;
  findAll(
    filters?: CustomerFilters,
    pagination?: PaginationParams
  ): Promise<PaginatedResult<Customer>>;
  save(customer: Customer): Promise<Customer>;
  update(customer: Customer): Promise<Customer>;
  delete(id: string): Promise<void>;
  count(filters?: CustomerFilters): Promise<number>;
}
