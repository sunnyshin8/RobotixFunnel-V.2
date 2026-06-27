import { nanoid } from "nanoid";
import { PNIApiClient, type PNIProduct } from "./pni-api-client.js";
import { Product, ProductVariant } from "../../../domain/entities/product.js";
import { PriceTier } from "../../../domain/value-objects/pricing.js";
import type { IProductRepository } from "../../../domain/repositories/product-repository.js";
import type { ISystemConfigRepository } from "../../../domain/repositories/system-config-repository.js";
import { PricingService } from "../../../domain/services/pricing-service.js";

// ============================================================================
// PNI Product Importer
// Transforms PNI API data into domain entities and persists via repository.
// ============================================================================

export interface SyncResult {
  created: number;
  updated: number;
  failed: number;
  errors: Array<{ productId: number; error: string }>;
  duration: number;
}

export interface SyncStatus {
  lastSync: string | null;
  lastFullSync: string | null;
  success: boolean;
  error: string | null;
}

export class PNIImporter {
  constructor(
    private pniClient: PNIApiClient,
    private productRepo: IProductRepository,
    private configRepo: ISystemConfigRepository
  ) {}

  /** Full import — fetch all products from PNI and create/update in our system */
  async importAllProducts(
    onProgress?: (current: number, total: number) => void
  ): Promise<SyncResult> {
    const start = Date.now();
    const result: SyncResult = { created: 0, updated: 0, failed: 0, errors: [], duration: 0 };

    try {
      // Fetch first page to get total
      const firstPage = await this.pniClient.getProducts(1, 50);
      const totalProducts = firstPage.total;
      const totalPages = Math.ceil(totalProducts / 50);
      let processed = 0;

      for (let page = 1; page <= totalPages; page++) {
        const pageData = page === 1 ? firstPage : await this.pniClient.getProducts(page, 50);

        for (const pniProduct of pageData.data) {
          try {
            const fullProduct = await this.pniClient.getProduct(pniProduct.id);
            const existing = await this.productRepo.findByB2bId(String(pniProduct.id));

            const domainProduct = this.transformToProduct(fullProduct, existing?.id);

            await this.productRepo.save(domainProduct);

            if (existing) {
              result.updated++;
            } else {
              result.created++;
            }
          } catch (error: any) {
            result.failed++;
            result.errors.push({
              productId: pniProduct.id,
              error: error.message,
            });
          }

          processed++;
          onProgress?.(processed, totalProducts);
        }
      }

      // Update sync status
      await this.configRepo.set<SyncStatus>("pni_sync_status", {
        lastSync: new Date().toISOString(),
        lastFullSync: new Date().toISOString(),
        success: result.failed === 0,
        error: result.errors.length > 0 ? `${result.failed} products failed` : null,
      });
    } catch (error: any) {
      await this.configRepo.set<SyncStatus>("pni_sync_status", {
        lastSync: new Date().toISOString(),
        lastFullSync: null,
        success: false,
        error: error.message,
      });
      throw error;
    }

    result.duration = Date.now() - start;
    return result;
  }

  /** Quick update — only stock and prices, no full product details */
  async updateStockAndPrices(): Promise<SyncResult> {
    const start = Date.now();
    const result: SyncResult = { created: 0, updated: 0, failed: 0, errors: [], duration: 0 };

    try {
      const stockUpdates = await this.pniClient.getStockUpdates();

      for (const update of stockUpdates) {
        try {
          const product = await this.productRepo.findByB2bId(String(update.productId));
          if (!product || product.variants.length === 0) continue;

          const variant = product.variants[0];
          await this.productRepo.updateVariantStock(variant.id, update.stock);
          await this.productRepo.updateVariantPrice(
            variant.id,
            PricingService.ronToBani(update.price),
            variant.costPrice
          );
          result.updated++;
        } catch (error: any) {
          result.failed++;
          result.errors.push({ productId: update.productId, error: error.message });
        }
      }

      await this.configRepo.set<SyncStatus>("pni_sync_status", {
        lastSync: new Date().toISOString(),
        lastFullSync: (await this.configRepo.get<SyncStatus>("pni_sync_status"))?.lastFullSync ?? null,
        success: true,
        error: null,
      });
    } catch (error: any) {
      throw error;
    }

    result.duration = Date.now() - start;
    return result;
  }

  /** Transform PNI product to domain Product entity */
  private transformToProduct(pni: PNIProduct, existingId?: string): Product {
    const id = existingId ?? `prod_${nanoid(12)}`;
    const handle = this.generateHandle(pni.name);

    // Calculate RRP tiers from cost tiers
    const priceTiers =
      pni.priceTiers && pni.rrpPrice && pni.price
        ? PricingService.calculateRRPTiers(
            pni.priceTiers.map((t) =>
              PriceTier.create(t.minQuantity, PricingService.ronToBani(t.price))
            ),
            PricingService.ronToBani(pni.rrpPrice),
            PricingService.ronToBani(pni.price)
          ).map((t) => PriceTier.create(t.minQuantity, t.price))
        : [];

    const variant = new ProductVariant({
      id: existingId ? `variant_${existingId.replace("prod_", "")}` : `variant_${nanoid(12)}`,
      title: "Default",
      sku: pni.code || null,
      barcode: pni.ean || null,
      productId: id,
      inventoryQuantity: pni.stock ?? 0,
      manageInventory: true,
      allowBackorder: false,
      price: PricingService.ronToBani(pni.rrpPrice ?? pni.price),
      costPrice: PricingService.ronToBani(pni.price),
      currencyCode: "RON",
      weight: pni.weight,
      width: pni.width,
      height: pni.height,
      length: pni.length,
    });

    return new Product({
      id,
      title: pni.name,
      handle,
      description: pni.description,
      status: "draft",
      thumbnail: pni.images?.[0]?.url ?? null,
      weight: pni.weight,
      width: pni.width,
      height: pni.height,
      length: pni.length,
      hsCode: pni.taric,
      ean: pni.ean,
      tags: [],
      images: (pni.images ?? []).map((img, i) => ({
        url: img.url,
        alt: img.alt ?? pni.name,
        rank: i,
      })),
      specifications: pni.characteristics ?? {},
      files: (pni.documents ?? []).map((doc) => ({
        name: doc.name,
        url: doc.url,
        type: doc.type,
      })),
      priceTiers,
      rrpPrice: pni.rrpPrice ? PricingService.ronToBani(pni.rrpPrice) : null,
      warrantyMonths: pni.warranty,
      b2bId: String(pni.id),
      variants: [variant],
    });
  }

  private generateHandle(name: string): string {
    return name
      .toLowerCase()
      .replace(/[ăâ]/g, "a")
      .replace(/[îì]/g, "i")
      .replace(/[șş]/g, "s")
      .replace(/[țţ]/g, "t")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .substring(0, 200);
  }
}
