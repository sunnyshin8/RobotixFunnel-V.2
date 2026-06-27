import type { Category, Brand, SalesChannel } from "../entities/catalog.js";

export interface ICategoryRepository {
  findById(id: string): Promise<Category | null>;
  findByHandle(handle: string): Promise<Category | null>;
  findAll(parentId?: string | null): Promise<Category[]>;
  findTree(): Promise<Category[]>;
  save(category: Category): Promise<Category>;
  delete(id: string): Promise<void>;
}

export interface IBrandRepository {
  findById(id: string): Promise<Brand | null>;
  findByHandle(handle: string): Promise<Brand | null>;
  findAll(): Promise<Brand[]>;
  save(brand: Brand): Promise<Brand>;
  delete(id: string): Promise<void>;
}

export interface ISalesChannelRepository {
  findById(id: string): Promise<SalesChannel | null>;
  findDefault(): Promise<SalesChannel | null>;
  findAll(): Promise<SalesChannel[]>;
  save(channel: SalesChannel): Promise<SalesChannel>;
}
