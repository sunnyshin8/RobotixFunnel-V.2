// ============================================================================
// Application DTOs — Data Transfer Objects
// Used to decouple domain entities from API request/response shapes.
// ============================================================================

// ---------- Invoice DTOs ----------

export interface CreateInvoiceDTO {
  orderId: string;
  customerId: string;
  customerEmail: string;
  customerPhone?: string;
  billingAddress: {
    firstName: string;
    lastName: string;
    company?: string;
    address1: string;
    address2?: string;
    city: string;
    postalCode: string;
    province?: string;
    countryCode: string;
    phone?: string;
    isCompany?: boolean;
    companyCui?: string;
    companyRegistrationNumber?: string;
  };
  currencyCode?: string;
  subtotal: number;
  discountTotal?: number;
  shippingTotal?: number;
  taxTotal?: number;
  total: number;
  notes?: string;
  items: CreateInvoiceItemDTO[];
}

export interface CreateInvoiceItemDTO {
  productId?: string;
  variantId?: string;
  title: string;
  description?: string;
  thumbnail?: string;
  quantity: number;
  unitPrice: number;
  discount?: number;
  taxRate?: number;
}

export interface UpdateInvoiceDTO {
  status?: "draft" | "paid" | "cancelled" | "refunded";
  notes?: string;
  cancelledBy?: string;
  cancellationReason?: string;
}

export interface InvoiceFilterDTO {
  status?: string;
  customerId?: string;
  orderId?: string;
  search?: string;
  dateFrom?: string;
  dateTo?: string;
  offset?: number;
  limit?: number;
}

// ---------- Product DTOs ----------

export interface ProductFilterDTO {
  status?: string;
  categoryId?: string;
  brandId?: string;
  search?: string;
  b2bId?: string;
  offset?: number;
  limit?: number;
}

// ---------- Order DTOs ----------

export interface CreateOrderDTO {
  customerId: string;
  email: string;
  currencyCode?: string;
  shippingAddress?: CreateInvoiceDTO["billingAddress"];
  billingAddress?: CreateInvoiceDTO["billingAddress"];
  items: Array<{
    productId: string;
    variantId: string;
    quantity: number;
  }>;
  salesChannelId?: string;
  notes?: string;
}

// ---------- PNI Sync DTOs ----------

export interface PNISyncRequestDTO {
  mode: "full" | "quick";
}

export interface PNISyncStatusDTO {
  lastSync: string | null;
  lastFullSync: string | null;
  success: boolean;
  error: string | null;
  productCount: number;
}

// ---------- Warehouse DTOs ----------

export interface WarehouseCallbackDTO {
  orderId: string;
  status: "COMPLETED" | "FAILED" | "IN_PROGRESS";
  details?: Record<string, unknown>;
}
