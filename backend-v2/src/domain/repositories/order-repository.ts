import type { Order, OrderStatus } from "../entities/order.js";
import type { PaginationParams, PaginatedResult } from "./product-repository.js";

export interface OrderFilters {
  status?: OrderStatus;
  customerId?: string;
  email?: string;
  search?: string;
  dateFrom?: Date;
  dateTo?: Date;
  salesChannelId?: string;
}

export interface IOrderRepository {
  findById(id: string): Promise<Order | null>;
  findByDisplayId(displayId: number): Promise<Order | null>;
  findAll(
    filters?: OrderFilters,
    pagination?: PaginationParams
  ): Promise<PaginatedResult<Order>>;
  findByCustomerId(
    customerId: string,
    pagination?: PaginationParams
  ): Promise<PaginatedResult<Order>>;
  save(order: Order): Promise<Order>;
  updateStatus(id: string, status: OrderStatus): Promise<void>;
  delete(id: string): Promise<void>;
  count(filters?: OrderFilters): Promise<number>;
  getNextDisplayId(): Promise<number>;
}
