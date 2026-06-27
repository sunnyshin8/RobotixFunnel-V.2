

import { db } from "./infrastructure/database/connection.js";

// Infrastructure
import { RedisCache } from "./infrastructure/cache/redis-cache.js";
import { PlatformLogger } from "./infrastructure/logger/platform-logger.js";
import { AuthService } from "./infrastructure/auth/auth-service.js";
import { PNIApiClient } from "./infrastructure/external/pni/pni-api-client.js";
import { PNIImporter } from "./infrastructure/external/pni/pni-importer.js";
import { WarehouseClient } from "./infrastructure/external/warehouse/warehouse-client.js";

// Repositories
import {
  DrizzleProductRepository,
  DrizzleInvoiceRepository,
  DrizzleOrderRepository,
  DrizzleCartRepository,
  DrizzleSystemConfigRepository,
} from "./infrastructure/database/repositories/index.js";

// Application services
import { EventBus } from "./application/services/event-bus.js";

// Use cases — Invoices
import { CreateInvoiceUseCase } from "./application/use-cases/invoices/create-invoice.js";
import {
  ListInvoicesUseCase,
  GetInvoiceUseCase,
  UpdateInvoiceUseCase,
  DeleteInvoiceUseCase,
} from "./application/use-cases/invoices/manage-invoices.js";

// Use cases — Products / PNI
import {
  SyncProductsUseCase,
  ListProductsUseCase,
  TestPNIConnectionUseCase,
} from "./application/use-cases/products/sync-products.js";

// Use cases — Orders
import {
  PlaceOrderUseCase,
  ProcessWarehouseCallbackUseCase,
} from "./application/use-cases/orders/order-use-cases.js";

// Use cases — Cart
import { ApplyTierPricingUseCase } from "./application/use-cases/cart/apply-tier-pricing.js";

// ============================================================================
// Container type
// ============================================================================

export interface Container {
  infra: {
    db: typeof db;
    cache: RedisCache;
    logger: PlatformLogger;
    authService: AuthService;
    pniClient: PNIApiClient;
    pniImporter: PNIImporter;
    warehouseClient: WarehouseClient;
    eventBus: EventBus;
  };
  repos: {
    productRepo: DrizzleProductRepository;
    invoiceRepo: DrizzleInvoiceRepository;
    orderRepo: DrizzleOrderRepository;
    cartRepo: DrizzleCartRepository;
    configRepo: DrizzleSystemConfigRepository;
  };
  useCases: {
    // Invoices
    createInvoice: CreateInvoiceUseCase;
    listInvoices: ListInvoicesUseCase;
    getInvoice: GetInvoiceUseCase;
    updateInvoice: UpdateInvoiceUseCase;
    deleteInvoice: DeleteInvoiceUseCase;
    // Products / PNI
    syncProducts: SyncProductsUseCase;
    listProducts: ListProductsUseCase;
    testPNIConnection: TestPNIConnectionUseCase;
    // Orders
    placeOrder: PlaceOrderUseCase;
    processWarehouseCallback: ProcessWarehouseCallbackUseCase;
    // Cart
    applyTierPricing: ApplyTierPricingUseCase;
  };
}

// ============================================================================
// Build container (called once at startup)
// ============================================================================

export function createContainer(): Container {
  // ── Infrastructure singletons ──────────────────────────────────────────
  const cache = new RedisCache();
  const logger = new PlatformLogger(db);
  const authService = new AuthService(db);
  const pniClient = new PNIApiClient();
  const warehouseClient = new WarehouseClient();
  const eventBus = new EventBus();

  // ── Repositories ───────────────────────────────────────────────────────
  const productRepo = new DrizzleProductRepository(db);
  const invoiceRepo = new DrizzleInvoiceRepository(db);
  const orderRepo = new DrizzleOrderRepository(db);
  const cartRepo = new DrizzleCartRepository(db);
  const configRepo = new DrizzleSystemConfigRepository(db);

  // ── PNI Importer (depends on repos) ────────────────────────────────────
  const pniImporter = new PNIImporter(pniClient, productRepo, configRepo);

  // ── Use Cases — Invoices ───────────────────────────────────────────────
  const createInvoice = new CreateInvoiceUseCase(invoiceRepo, eventBus);
  const listInvoices = new ListInvoicesUseCase(invoiceRepo);
  const getInvoice = new GetInvoiceUseCase(invoiceRepo);
  const updateInvoice = new UpdateInvoiceUseCase(invoiceRepo);
  const deleteInvoice = new DeleteInvoiceUseCase(invoiceRepo);

  // ── Use Cases — Products / PNI ─────────────────────────────────────────
  const syncProducts = new SyncProductsUseCase(pniImporter, productRepo, configRepo);
  const listProducts = new ListProductsUseCase(productRepo);
  const testPNIConnection = new TestPNIConnectionUseCase(pniClient);

  // ── Use Cases — Orders ─────────────────────────────────────────────────
  const placeOrder = new PlaceOrderUseCase(orderRepo, productRepo, eventBus, warehouseClient);
  const processWarehouseCallback = new ProcessWarehouseCallbackUseCase(
    orderRepo,
    createInvoice,
    eventBus
  );

  // ── Use Cases — Cart ───────────────────────────────────────────────────
  const applyTierPricing = new ApplyTierPricingUseCase(cartRepo, productRepo);

  return {
    infra: {
      db,
      cache,
      logger,
      authService,
      pniClient,
      pniImporter,
      warehouseClient,
      eventBus,
    },
    repos: {
      productRepo,
      invoiceRepo,
      orderRepo,
      cartRepo,
      configRepo,
    },
    useCases: {
      createInvoice,
      listInvoices,
      getInvoice,
      updateInvoice,
      deleteInvoice,
      syncProducts,
      listProducts,
      testPNIConnection,
      placeOrder,
      processWarehouseCallback,
      applyTierPricing,
    },
  };
}

// ============================================================================
// Graceful shutdown helper
// ============================================================================

export async function destroyContainer(container: Container): Promise<void> {
  await container.infra.logger.shutdown();
  await container.infra.cache.disconnect();
  // db is closed via closeDatabase() in the entry point
}
