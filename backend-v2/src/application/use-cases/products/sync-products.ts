import type { IProductRepository } from "../../../domain/repositories/product-repository.js";
import type { ISystemConfigRepository } from "../../../domain/repositories/system-config-repository.js";
import type { PNIImporter, SyncStatus } from "../../../infrastructure/external/pni/pni-importer.js";
import type { PNIApiClient } from "../../../infrastructure/external/pni/pni-api-client.js";
import type { Product } from "../../../domain/entities/product.js";
import type { PaginatedResult } from "../../../domain/repositories/product-repository.js";
import type { PNISyncStatusDTO, ProductFilterDTO } from "../../dtos/index.js";

export class SyncProductsUseCase {
  constructor(
    private importer: PNIImporter,
    private productRepo: IProductRepository,
    private configRepo: ISystemConfigRepository
  ) {}

  async executeFullSync(
    onProgress?: (current: number, total: number) => void
  ) {
    return this.importer.importAllProducts(onProgress);
  }

  async executeQuickSync() {
    return this.importer.updateStockAndPrices();
  }

  async getStatus(): Promise<PNISyncStatusDTO> {
    const status = await this.configRepo.get<SyncStatus>("pni_sync_status");
    const productCount = await this.productRepo.count({ b2bId: undefined });

    return {
      lastSync: status?.lastSync ?? null,
      lastFullSync: status?.lastFullSync ?? null,
      success: status?.success ?? true,
      error: status?.error ?? null,
      productCount,
    };
  }
}

export class ListProductsUseCase {
  constructor(private productRepo: IProductRepository) {}

  async execute(filters: ProductFilterDTO): Promise<PaginatedResult<Product>> {
    return this.productRepo.findAll(
      {
        status: filters.status as any,
        categoryId: filters.categoryId,
        brandId: filters.brandId,
        search: filters.search,
        b2bId: filters.b2bId,
      },
      {
        offset: filters.offset ?? 0,
        limit: filters.limit ?? 20,
      }
    );
  }
}

export class TestPNIConnectionUseCase {
  constructor(private pniClient: PNIApiClient) {}

  async execute(): Promise<boolean> {
    return this.pniClient.testConnection();
  }
}
