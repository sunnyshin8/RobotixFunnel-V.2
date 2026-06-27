import { z } from "zod";

// ============================================================================
// Zod Schemas for request validation (Fastify uses JSON Schema, but we convert)
// ============================================================================

// ---------- Common ----------

export const paginationSchema = z.object({
  offset: z.coerce.number().int().min(0).default(0),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const idParamSchema = z.object({
  id: z.string().min(1),
});

// ---------- Address ----------

export const addressSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  company: z.string().optional(),
  address1: z.string().min(1),
  address2: z.string().optional(),
  city: z.string().min(1),
  postalCode: z.string().min(1),
  province: z.string().optional(),
  countryCode: z.string().length(2).default("RO"),
  phone: z.string().optional(),
  isCompany: z.boolean().default(false),
  companyCui: z.string().optional(),
  companyRegistrationNumber: z.string().optional(),
});

// ---------- Invoice ----------

export const createInvoiceItemSchema = z.object({
  productId: z.string().optional(),
  variantId: z.string().optional(),
  title: z.string().min(1),
  description: z.string().optional(),
  thumbnail: z.string().optional(),
  quantity: z.number().int().min(1),
  unitPrice: z.number().min(0),
  discount: z.number().min(0).default(0),
  taxRate: z.number().min(0).max(1).default(0.19),
});

export const createInvoiceSchema = z.object({
  orderId: z.string().min(1),
  customerId: z.string().min(1),
  customerEmail: z.string().email(),
  customerPhone: z.string().optional(),
  billingAddress: addressSchema,
  currencyCode: z.string().default("RON"),
  subtotal: z.number().min(0),
  discountTotal: z.number().min(0).default(0),
  shippingTotal: z.number().min(0).default(0),
  taxTotal: z.number().min(0).default(0),
  total: z.number().min(0),
  notes: z.string().optional(),
  items: z.array(createInvoiceItemSchema).min(1),
});

export const updateInvoiceSchema = z.object({
  status: z.enum(["draft", "paid", "cancelled", "refunded"]).optional(),
  notes: z.string().optional(),
  cancelledBy: z.string().optional(),
  cancellationReason: z.string().optional(),
});

export const invoiceFilterSchema = paginationSchema.extend({
  status: z.enum(["draft", "paid", "cancelled", "refunded"]).optional(),
  customerId: z.string().optional(),
  orderId: z.string().optional(),
  search: z.string().optional(),
  dateFrom: z.string().optional(),
  dateTo: z.string().optional(),
});

// ---------- Products ----------

export const productFilterSchema = paginationSchema.extend({
  status: z.enum(["draft", "published", "archived"]).optional(),
  categoryId: z.string().optional(),
  brandId: z.string().optional(),
  search: z.string().optional(),
  b2bId: z.string().optional(),
});

// ---------- PNI Sync ----------

export const pniSyncSchema = z.object({
  mode: z.enum(["full", "quick"]),
});

// ---------- Auth ----------

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

// ---------- Order ----------

export const createOrderSchema = z.object({
  customerId: z.string().min(1),
  email: z.string().email(),
  currencyCode: z.string().default("RON"),
  shippingAddress: addressSchema.optional(),
  billingAddress: addressSchema.optional(),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        variantId: z.string().min(1),
        quantity: z.number().int().min(1),
      })
    )
    .min(1),
  salesChannelId: z.string().optional(),
  notes: z.string().optional(),
});

// ---------- Warehouse Callback ----------

export const warehouseCallbackSchema = z.object({
  orderId: z.string().min(1),
  status: z.enum(["COMPLETED", "FAILED", "IN_PROGRESS"]),
  details: z.record(z.unknown()).optional(),
});
