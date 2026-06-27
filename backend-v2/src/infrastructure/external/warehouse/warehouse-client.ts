import { config } from "../../../config/index.js";
import { ExternalServiceError } from "../../../domain/errors/domain-errors.js";
import type { WarehouseZone } from "../../../domain/services/warehouse-zone-classifier.js";

// ============================================================================
// Warehouse Orchestrator Client
// Sends orders to the warehouse digital twin for robotic fulfillment.
// ============================================================================

export interface WarehouseOrderItem {
  productId: string;
  title: string;
  quantity: number;
  zone: WarehouseZone;
}

export interface WarehouseOrderPayload {
  orderId: string;
  items: WarehouseOrderItem[];
  callbackUrl: string;
}

export interface WarehouseCallbackData {
  orderId: string;
  status: "COMPLETED" | "FAILED" | "IN_PROGRESS";
  details?: Record<string, unknown>;
}

export class WarehouseClient {
  private baseUrl: string;

  constructor() {
    this.baseUrl = config.warehouse.orchestratorUrl;
  }

  /** Send an order to the warehouse for robotic fulfillment */
  async sendOrder(payload: WarehouseOrderPayload): Promise<void> {
    try {
      const response = await fetch(`${this.baseUrl}/api/warehouse/order`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(10_000),
      });

      if (!response.ok) {
        const text = await response.text().catch(() => "Unknown error");
        throw new Error(`HTTP ${response.status}: ${text}`);
      }
    } catch (error: any) {
      // Non-blocking: log but don't throw to prevent order processing failure
      console.error(`[WarehouseClient] Failed to send order: ${error.message}`);
      throw new ExternalServiceError(
        "Warehouse Orchestrator",
        error.message
      );
    }
  }

  /** Health check */
  async isHealthy(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/api/warehouse/order`, {
        method: "GET",
        signal: AbortSignal.timeout(5_000),
      });
      return response.ok;
    } catch {
      return false;
    }
  }
}
