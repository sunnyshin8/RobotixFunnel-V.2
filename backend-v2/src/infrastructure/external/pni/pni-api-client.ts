import axios, { type AxiosInstance } from "axios";
import { config } from "../../../config/index.js";
import { ExternalServiceError } from "../../../domain/errors/domain-errors.js";

// ============================================================================
// PNI B2B API Types
// ============================================================================

export interface PNIProduct {
  id: number;
  name: string;
  code: string;
  ean: string | null;
  brand: string | null;
  category: string | null;
  categoryId: number | null;
  description: string | null;
  price: number;
  rrpPrice: number | null;
  stock: number;
  weight: number | null;
  width: number | null;
  height: number | null;
  length: number | null;
  warranty: number | null;
  taric: string | null;
  images: Array<{ url: string; alt?: string }>;
  documents: Array<{ name: string; url: string; type: string }>;
  characteristics: Record<string, string>;
  priceTiers: Array<{ minQuantity: number; price: number }>;
  videos: string[];
  relatedProducts: number[];
  accessories: number[];
}

export interface PNIProductListResponse {
  data: PNIProduct[];
  total: number;
  page: number;
  perPage: number;
}

export interface PNIStockUpdate {
  productId: number;
  stock: number;
  price: number;
}

// ============================================================================
// PNI API Client
// ============================================================================

export class PNIApiClient {
  private client: AxiosInstance;
  private token: string | null = null;
  private tokenExpiresAt: number = 0;
  private tokenPromise: Promise<string> | null = null;

  // Rate limiting: token bucket
  private readonly maxRequests = 120;
  private readonly windowMs = 60_000;
  private tokens: number;
  private lastRefill: number;

  constructor() {
    this.client = axios.create({
      baseURL: config.pni.apiUrl,
      timeout: 30_000,
      headers: { "Content-Type": "application/json" },
    });
    this.tokens = this.maxRequests;
    this.lastRefill = Date.now();
  }

  /** Authenticate and cache token for 24h */
  private async authenticate(): Promise<string> {
    // Deduplicate concurrent auth requests
    if (this.tokenPromise) return this.tokenPromise;

    if (this.token && Date.now() < this.tokenExpiresAt) {
      return this.token;
    }

    this.tokenPromise = (async () => {
      try {
        const response = await this.client.post("/auth/login", {
          username: config.pni.username,
          password: config.pni.password,
        });
        this.token = response.data.token;
        this.tokenExpiresAt = Date.now() + 23 * 60 * 60 * 1000; // 23h (buffer)
        return this.token!;
      } catch (error: any) {
        throw new ExternalServiceError(
          "PNI B2B",
          `Authentication failed: ${error.message}`
        );
      } finally {
        this.tokenPromise = null;
      }
    })();

    return this.tokenPromise;
  }

  /** Rate-limited request */
  private async request<T>(
    method: "get" | "post",
    url: string,
    data?: unknown
  ): Promise<T> {
    // Token bucket rate limiting
    const now = Date.now();
    const elapsed = now - this.lastRefill;
    this.tokens = Math.min(
      this.maxRequests,
      this.tokens + (elapsed / this.windowMs) * this.maxRequests
    );
    this.lastRefill = now;

    if (this.tokens < 1) {
      const waitMs = Math.ceil(
        ((1 - this.tokens) / this.maxRequests) * this.windowMs
      );
      await new Promise((resolve) => setTimeout(resolve, waitMs));
    }
    this.tokens--;

    const token = await this.authenticate();
    try {
      const response = await this.client.request({
        method,
        url,
        data,
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    } catch (error: any) {
      if (error.response?.status === 401) {
        // Token expired, retry once
        this.token = null;
        const newToken = await this.authenticate();
        const response = await this.client.request({
          method,
          url,
          data,
          headers: { Authorization: `Bearer ${newToken}` },
        });
        return response.data;
      }
      throw new ExternalServiceError("PNI B2B", error.message);
    }
  }

  /** Test API connection */
  async testConnection(): Promise<boolean> {
    try {
      await this.authenticate();
      return true;
    } catch {
      return false;
    }
  }

  /** Fetch paginated product list */
  async getProducts(
    page: number = 1,
    perPage: number = 50
  ): Promise<PNIProductListResponse> {
    return this.request("get", `/products?page=${page}&per_page=${perPage}`);
  }

  /** Fetch full product details */
  async getProduct(id: number): Promise<PNIProduct> {
    return this.request("get", `/products/${id}`);
  }

  /** Fetch stock updates */
  async getStockUpdates(): Promise<PNIStockUpdate[]> {
    return this.request("post", "/products/stock");
  }

  /** Fetch all categories */
  async getCategories(): Promise<Array<{ id: number; name: string; parentId: number | null }>> {
    return this.request("get", "/categories");
  }

  /** Fetch all brands */
  async getBrands(): Promise<Array<{ id: number; name: string }>> {
    return this.request("get", "/brands");
  }
}
