import {
  pgTable,
  text,
  varchar,
  integer,
  boolean,
  timestamp,
  jsonb,
  numeric,
  index,
  serial,
  pgEnum,
  type AnyPgColumn,
} from "drizzle-orm/pg-core";

// ============================================================================
// Enums
// ============================================================================

export const productStatusEnum = pgEnum("product_status", [
  "draft",
  "published",
  "archived",
]);

export const orderStatusEnum = pgEnum("order_status", [
  "pending",
  "confirmed",
  "processing",
  "fulfilled",
  "shipped",
  "delivered",
  "completed",
  "cancelled",
  "refunded",
]);

export const fulfillmentStatusEnum = pgEnum("fulfillment_status", [
  "not_fulfilled",
  "partially_fulfilled",
  "fulfilled",
  "shipped",
  "delivered",
]);

export const paymentStatusEnum = pgEnum("payment_status", [
  "pending",
  "authorized",
  "captured",
  "refunded",
  "cancelled",
]);

export const invoiceStatusEnum = pgEnum("invoice_status", [
  "draft",
  "paid",
  "cancelled",
  "refunded",
]);

export const cartStatusEnum = pgEnum("cart_status", [
  "active",
  "completed",
  "abandoned",
]);

export const logLevelEnum = pgEnum("log_level", [
  "debug",
  "info",
  "warn",
  "error",
  "fatal",
]);

// ============================================================================
// Categories
// ============================================================================

export const categories = pgTable(
  "categories",
  {
    id: varchar("id", { length: 255 }).primaryKey(),
    name: varchar("name", { length: 500 }).notNull(),
    handle: varchar("handle", { length: 500 }).notNull().unique(),
    description: text("description"),
    parentId: varchar("parent_id", { length: 255 }).references(
      (): AnyPgColumn => categories.id
    ),
    rank: integer("rank").default(0).notNull(),
    isActive: boolean("is_active").default(true).notNull(),
    metadata: jsonb("metadata").default({}).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("idx_categories_handle").on(table.handle),
    index("idx_categories_parent").on(table.parentId),
  ]
);

// ============================================================================
// Brands
// ============================================================================

export const brands = pgTable("brands", {
  id: varchar("id", { length: 255 }).primaryKey(),
  name: varchar("name", { length: 500 }).notNull(),
  handle: varchar("handle", { length: 500 }).notNull().unique(),
  logo: text("logo"),
  description: text("description"),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

// ============================================================================
// Sales Channels
// ============================================================================

export const salesChannels = pgTable("sales_channels", {
  id: varchar("id", { length: 255 }).primaryKey(),
  name: varchar("name", { length: 500 }).notNull(),
  description: text("description"),
  isDisabled: boolean("is_disabled").default(false).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

// ============================================================================
// Products
// ============================================================================

export const products = pgTable(
  "products",
  {
    id: varchar("id", { length: 255 }).primaryKey(),
    title: varchar("title", { length: 1000 }).notNull(),
    subtitle: varchar("subtitle", { length: 1000 }),
    handle: varchar("handle", { length: 1000 }).notNull().unique(),
    description: text("description"),
    status: productStatusEnum("status").default("draft").notNull(),
    thumbnail: text("thumbnail"),
    weight: numeric("weight", { precision: 12, scale: 2 }),
    width: numeric("width", { precision: 12, scale: 2 }),
    height: numeric("height", { precision: 12, scale: 2 }),
    length: numeric("length", { precision: 12, scale: 2 }),
    hsCode: varchar("hs_code", { length: 50 }),
    ean: varchar("ean", { length: 100 }),
    categoryId: varchar("category_id", { length: 255 }).references(
      () => categories.id
    ),
    brandId: varchar("brand_id", { length: 255 }).references(() => brands.id),
    tags: jsonb("tags").default([]).notNull(),
    images: jsonb("images").default([]).notNull(),
    descriptionSections: jsonb("description_sections").default([]).notNull(),
    specifications: jsonb("specifications").default({}).notNull(),
    files: jsonb("files").default([]).notNull(),
    priceTiers: jsonb("price_tiers").default([]).notNull(),
    rrpPrice: integer("rrp_price"),
    warrantyMonths: integer("warranty_months"),
    netWeight: numeric("net_weight", { precision: 12, scale: 4 }),
    grossWeight: numeric("gross_weight", { precision: 12, scale: 4 }),
    unitsPerBox: integer("units_per_box"),
    b2bId: varchar("b2b_id", { length: 255 }),
    metadata: jsonb("metadata").default({}).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("idx_products_handle").on(table.handle),
    index("idx_products_status").on(table.status),
    index("idx_products_category").on(table.categoryId),
    index("idx_products_brand").on(table.brandId),
    index("idx_products_b2b_id").on(table.b2bId),
  ]
);

// ============================================================================
// Product Variants
// ============================================================================

export const productVariants = pgTable(
  "product_variants",
  {
    id: varchar("id", { length: 255 }).primaryKey(),
    title: varchar("title", { length: 1000 }).notNull(),
    sku: varchar("sku", { length: 255 }),
    barcode: varchar("barcode", { length: 255 }),
    productId: varchar("product_id", { length: 255 })
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    inventoryQuantity: integer("inventory_quantity").default(0).notNull(),
    manageInventory: boolean("manage_inventory").default(true).notNull(),
    allowBackorder: boolean("allow_backorder").default(false).notNull(),
    price: integer("price").notNull(), // in bani (smallest unit)
    costPrice: integer("cost_price"),
    compareAtPrice: integer("compare_at_price"),
    currencyCode: varchar("currency_code", { length: 10 }).default("RON").notNull(),
    weight: numeric("weight", { precision: 12, scale: 2 }),
    width: numeric("width", { precision: 12, scale: 2 }),
    height: numeric("height", { precision: 12, scale: 2 }),
    length: numeric("length", { precision: 12, scale: 2 }),
    options: jsonb("options").default({}).notNull(),
    metadata: jsonb("metadata").default({}).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("idx_variants_product").on(table.productId),
    index("idx_variants_sku").on(table.sku),
  ]
);

// ============================================================================
// Customers
// ============================================================================

export const customers = pgTable(
  "customers",
  {
    id: varchar("id", { length: 255 }).primaryKey(),
    email: varchar("email", { length: 500 }).notNull().unique(),
    firstName: varchar("first_name", { length: 255 }).notNull(),
    lastName: varchar("last_name", { length: 255 }).notNull(),
    phone: varchar("phone", { length: 100 }),
    passwordHash: text("password_hash"),
    isCompany: boolean("is_company").default(false).notNull(),
    companyName: varchar("company_name", { length: 500 }),
    companyCui: varchar("company_cui", { length: 50 }),
    companyRegistrationNumber: varchar("company_registration_number", {
      length: 100,
    }),
    metadata: jsonb("metadata").default({}).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("idx_customers_email").on(table.email)]
);

// ============================================================================
// Orders
// ============================================================================

export const orders = pgTable(
  "orders",
  {
    id: varchar("id", { length: 255 }).primaryKey(),
    displayId: serial("display_id"),
    customerId: varchar("customer_id", { length: 255 })
      .notNull()
      .references(() => customers.id),
    email: varchar("email", { length: 500 }).notNull(),
    status: orderStatusEnum("status").default("pending").notNull(),
    fulfillmentStatus: fulfillmentStatusEnum("fulfillment_status")
      .default("not_fulfilled")
      .notNull(),
    paymentStatus: paymentStatusEnum("payment_status")
      .default("pending")
      .notNull(),
    currencyCode: varchar("currency_code", { length: 10 }).default("RON").notNull(),
    shippingAddress: jsonb("shipping_address"),
    billingAddress: jsonb("billing_address"),
    subtotal: integer("subtotal").default(0).notNull(),
    discountTotal: integer("discount_total").default(0).notNull(),
    shippingTotal: integer("shipping_total").default(0).notNull(),
    taxTotal: integer("tax_total").default(0).notNull(),
    total: integer("total").default(0).notNull(),
    taxRate: numeric("tax_rate", { precision: 5, scale: 4 })
      .default("0.1900")
      .notNull(),
    salesChannelId: varchar("sales_channel_id", { length: 255 }).references(
      () => salesChannels.id
    ),
    notes: text("notes"),
    metadata: jsonb("metadata").default({}).notNull(),
    cancelledAt: timestamp("cancelled_at", { withTimezone: true }),
    fulfilledAt: timestamp("fulfilled_at", { withTimezone: true }),
    shippedAt: timestamp("shipped_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("idx_orders_customer").on(table.customerId),
    index("idx_orders_status").on(table.status),
    index("idx_orders_display_id").on(table.displayId),
  ]
);

// ============================================================================
// Order Items
// ============================================================================

export const orderItems = pgTable(
  "order_items",
  {
    id: varchar("id", { length: 255 }).primaryKey(),
    orderId: varchar("order_id", { length: 255 })
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    productId: varchar("product_id", { length: 255 })
      .notNull()
      .references(() => products.id),
    variantId: varchar("variant_id", { length: 255 })
      .notNull()
      .references(() => productVariants.id),
    title: varchar("title", { length: 1000 }).notNull(),
    description: text("description"),
    thumbnail: text("thumbnail"),
    quantity: integer("quantity").notNull(),
    unitPrice: integer("unit_price").notNull(),
    compareAtUnitPrice: integer("compare_at_unit_price"),
    discount: integer("discount").default(0).notNull(),
    taxRate: numeric("tax_rate", { precision: 5, scale: 4 })
      .default("0.1900")
      .notNull(),
    total: integer("total").notNull(),
    metadata: jsonb("metadata").default({}).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("idx_order_items_order").on(table.orderId)]
);

// ============================================================================
// Invoices (Romanian format)
// ============================================================================

export const invoices = pgTable(
  "invoices",
  {
    id: varchar("id", { length: 255 }).primaryKey(),
    orderId: varchar("order_id", { length: 255 }).notNull(),
    customerId: varchar("customer_id", { length: 255 }).notNull(),
    invoiceNumber: varchar("invoice_number", { length: 50 }).notNull().unique(),
    status: invoiceStatusEnum("status").default("paid").notNull(),
    customerEmail: varchar("customer_email", { length: 500 }).notNull(),
    customerPhone: varchar("customer_phone", { length: 100 }),
    // Billing details stored as JSONB for flexibility
    billingAddress: jsonb("billing_address").notNull(),
    currencyCode: varchar("currency_code", { length: 10 }).default("RON").notNull(),
    // Amounts in RON (not bani), per Romanian invoice convention
    subtotal: numeric("subtotal", { precision: 12, scale: 2 }).notNull(),
    discountTotal: numeric("discount_total", { precision: 12, scale: 2 })
      .default("0")
      .notNull(),
    shippingTotal: numeric("shipping_total", { precision: 12, scale: 2 })
      .default("0")
      .notNull(),
    taxTotal: numeric("tax_total", { precision: 12, scale: 2 })
      .default("0")
      .notNull(),
    total: numeric("total", { precision: 12, scale: 2 }).notNull(),
    notes: text("notes"),
    cancelledAt: timestamp("cancelled_at", { withTimezone: true }),
    cancelledBy: varchar("cancelled_by", { length: 255 }),
    cancellationReason: text("cancellation_reason"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("idx_invoices_order").on(table.orderId),
    index("idx_invoices_customer").on(table.customerId),
    index("idx_invoices_number").on(table.invoiceNumber),
    index("idx_invoices_status").on(table.status),
  ]
);

// ============================================================================
// Invoice Items
// ============================================================================

export const invoiceItems = pgTable(
  "invoice_items",
  {
    id: varchar("id", { length: 255 }).primaryKey(),
    invoiceId: varchar("invoice_id", { length: 255 })
      .notNull()
      .references(() => invoices.id, { onDelete: "cascade" }),
    productId: varchar("product_id", { length: 255 }),
    variantId: varchar("variant_id", { length: 255 }),
    title: varchar("title", { length: 1000 }).notNull(),
    description: text("description"),
    thumbnail: text("thumbnail"),
    quantity: integer("quantity").notNull(),
    unitPrice: numeric("unit_price", { precision: 12, scale: 2 }).notNull(),
    discount: numeric("discount", { precision: 12, scale: 2 })
      .default("0")
      .notNull(),
    taxRate: numeric("tax_rate", { precision: 5, scale: 4 })
      .default("0.1900")
      .notNull(),
    total: numeric("total", { precision: 12, scale: 2 }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("idx_invoice_items_invoice").on(table.invoiceId)]
);

// ============================================================================
// Carts
// ============================================================================

export const carts = pgTable(
  "carts",
  {
    id: varchar("id", { length: 255 }).primaryKey(),
    customerId: varchar("customer_id", { length: 255 }),
    email: varchar("email", { length: 500 }),
    regionId: varchar("region_id", { length: 255 }),
    status: cartStatusEnum("status").default("active").notNull(),
    currencyCode: varchar("currency_code", { length: 10 }).default("RON").notNull(),
    shippingAddress: jsonb("shipping_address"),
    billingAddress: jsonb("billing_address"),
    shippingMethodId: varchar("shipping_method_id", { length: 255 }),
    paymentCollectionId: varchar("payment_collection_id", { length: 255 }),
    promoCodes: jsonb("promo_codes").default([]).notNull(),
    locale: varchar("locale", { length: 10 }),
    subtotal: integer("subtotal").default(0).notNull(),
    discountTotal: integer("discount_total").default(0).notNull(),
    shippingTotal: integer("shipping_total").default(0).notNull(),
    taxTotal: integer("tax_total").default(0).notNull(),
    total: integer("total").default(0).notNull(),
    salesChannelId: varchar("sales_channel_id", { length: 255 }),
    metadata: jsonb("metadata").default({}).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("idx_carts_customer").on(table.customerId)]
);

// ============================================================================
// Cart Items
// ============================================================================

export const cartItems = pgTable(
  "cart_items",
  {
    id: varchar("id", { length: 255 }).primaryKey(),
    cartId: varchar("cart_id", { length: 255 })
      .notNull()
      .references(() => carts.id, { onDelete: "cascade" }),
    productId: varchar("product_id", { length: 255 }).notNull(),
    variantId: varchar("variant_id", { length: 255 }).notNull(),
    title: varchar("title", { length: 1000 }).notNull(),
    thumbnail: text("thumbnail"),
    quantity: integer("quantity").notNull(),
    unitPrice: integer("unit_price").notNull(),
    compareAtUnitPrice: integer("compare_at_unit_price"),
    metadata: jsonb("metadata").default({}).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("idx_cart_items_cart").on(table.cartId)]
);

// ============================================================================
// Admin Users (for API key / JWT auth)
// ============================================================================

export const adminUsers = pgTable("admin_users", {
  id: varchar("id", { length: 255 }).primaryKey(),
  email: varchar("email", { length: 500 }).notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  firstName: varchar("first_name", { length: 255 }),
  lastName: varchar("last_name", { length: 255 }),
  role: varchar("role", { length: 50 }).default("admin").notNull(),
  apiKey: varchar("api_key", { length: 255 }),
  isActive: boolean("is_active").default(true).notNull(),
  lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

// ============================================================================
// System Config (key-value store)
// ============================================================================

export const systemConfig = pgTable("system_config", {
  key: varchar("key", { length: 255 }).primaryKey(),
  value: jsonb("value").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

// ============================================================================
// Platform Log
// ============================================================================

export const platformLog = pgTable(
  "platform_log",
  {
    id: serial("id").primaryKey(),
    level: logLevelEnum("level").notNull(),
    source: varchar("source", { length: 255 }),
    category: varchar("category", { length: 255 }),
    action: varchar("action", { length: 255 }),
    message: text("message").notNull(),
    details: jsonb("details"),
    url: text("url"),
    durationMs: integer("duration_ms"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("idx_platform_log_level").on(table.level),
    index("idx_platform_log_created").on(table.createdAt),
  ]
);

// ============================================================================
// Invoice Number Sequence
// ============================================================================

export const invoiceSequence = pgTable("invoice_sequence", {
  year: integer("year").primaryKey(),
  lastNumber: integer("last_number").default(0).notNull(),
});

// ============================================================================
// Regions
// ============================================================================

export const regions = pgTable("regions", {
  id: varchar("id", { length: 255 }).primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  currencyCode: varchar("currency_code", { length: 10 }).notNull().default("RON"),
  taxRate: numeric("tax_rate", { precision: 5, scale: 4 }).default("0.1900").notNull(),
  taxCode: varchar("tax_code", { length: 50 }),
  metadata: jsonb("metadata").default({}).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

// ============================================================================
// Region Countries
// ============================================================================

export const regionCountries = pgTable(
  "region_countries",
  {
    id: serial("id").primaryKey(),
    regionId: varchar("region_id", { length: 255 }).notNull().references(() => regions.id, { onDelete: "cascade" }),
    iso2: varchar("iso_2", { length: 2 }).notNull().unique(),
    iso3: varchar("iso_3", { length: 3 }),
    name: varchar("name", { length: 255 }).notNull(),
    displayName: varchar("display_name", { length: 255 }),
  },
  (table) => [
    index("idx_region_countries_region").on(table.regionId),
    index("idx_region_countries_iso").on(table.iso2),
  ]
);

// ============================================================================
// Customer Addresses
// ============================================================================

export const customerAddresses = pgTable(
  "customer_addresses",
  {
    id: varchar("id", { length: 255 }).primaryKey(),
    customerId: varchar("customer_id", { length: 255 }).notNull().references(() => customers.id, { onDelete: "cascade" }),
    firstName: varchar("first_name", { length: 255 }).notNull(),
    lastName: varchar("last_name", { length: 255 }).notNull(),
    company: varchar("company", { length: 500 }),
    address1: text("address_1").notNull(),
    address2: text("address_2"),
    city: varchar("city", { length: 255 }).notNull(),
    postalCode: varchar("postal_code", { length: 50 }).notNull(),
    province: varchar("province", { length: 255 }),
    countryCode: varchar("country_code", { length: 2 }).notNull().default("RO"),
    phone: varchar("phone", { length: 100 }),
    isCompany: boolean("is_company").default(false).notNull(),
    companyCui: varchar("company_cui", { length: 50 }),
    companyRegistrationNumber: varchar("company_registration_number", { length: 100 }),
    isDefault: boolean("is_default").default(false).notNull(),
    metadata: jsonb("metadata").default({}).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("idx_customer_addresses_customer").on(table.customerId)]
);

// ============================================================================
// Collections
// ============================================================================

export const collections = pgTable(
  "collections",
  {
    id: varchar("id", { length: 255 }).primaryKey(),
    title: varchar("title", { length: 500 }).notNull(),
    handle: varchar("handle", { length: 500 }).notNull().unique(),
    metadata: jsonb("metadata").default({}).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("idx_collections_handle").on(table.handle)]
);

// ============================================================================
// Collection Products (many-to-many)
// ============================================================================

export const collectionProducts = pgTable(
  "collection_products",
  {
    collectionId: varchar("collection_id", { length: 255 }).notNull().references(() => collections.id, { onDelete: "cascade" }),
    productId: varchar("product_id", { length: 255 }).notNull().references(() => products.id, { onDelete: "cascade" }),
  },
  (table) => [
    index("idx_collection_products_collection").on(table.collectionId),
    index("idx_collection_products_product").on(table.productId),
  ]
);

// ============================================================================
// Shipping Options
// ============================================================================

export const shippingOptions = pgTable("shipping_options", {
  id: varchar("id", { length: 255 }).primaryKey(),
  name: varchar("name", { length: 500 }).notNull(),
  regionId: varchar("region_id", { length: 255 }).references(() => regions.id),
  priceType: varchar("price_type", { length: 50 }).default("flat_rate").notNull(),
  amount: integer("amount").default(0).notNull(), // in smallest unit
  currencyCode: varchar("currency_code", { length: 10 }).default("RON").notNull(),
  isReturn: boolean("is_return").default(false).notNull(),
  metadata: jsonb("metadata").default({}).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

// ============================================================================
// Payment Providers
// ============================================================================

export const paymentProviders = pgTable("payment_providers", {
  id: varchar("id", { length: 255 }).primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  isInstalled: boolean("is_installed").default(true).notNull(),
  metadata: jsonb("metadata").default({}).notNull(),
});

// ============================================================================
// Payment Collections
// ============================================================================

export const paymentCollections = pgTable(
  "payment_collections",
  {
    id: varchar("id", { length: 255 }).primaryKey(),
    cartId: varchar("cart_id", { length: 255 }).references(() => carts.id),
    currencyCode: varchar("currency_code", { length: 10 }).default("RON").notNull(),
    amount: integer("amount").default(0).notNull(),
    status: varchar("status", { length: 50 }).default("not_paid").notNull(),
    metadata: jsonb("metadata").default({}).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("idx_payment_collections_cart").on(table.cartId)]
);

// ============================================================================
// Payment Sessions
// ============================================================================

export const paymentSessions = pgTable(
  "payment_sessions",
  {
    id: varchar("id", { length: 255 }).primaryKey(),
    paymentCollectionId: varchar("payment_collection_id", { length: 255 }).notNull().references(() => paymentCollections.id, { onDelete: "cascade" }),
    providerId: varchar("provider_id", { length: 255 }).notNull(),
    status: varchar("status", { length: 50 }).default("pending").notNull(),
    amount: integer("amount").default(0).notNull(),
    currencyCode: varchar("currency_code", { length: 10 }).default("RON").notNull(),
    data: jsonb("data").default({}).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("idx_payment_sessions_collection").on(table.paymentCollectionId)]
);

// ============================================================================
// Promotions / Promo Codes
// ============================================================================

export const promotions = pgTable(
  "promotions",
  {
    id: varchar("id", { length: 255 }).primaryKey(),
    code: varchar("code", { length: 100 }).notNull().unique(),
    type: varchar("type", { length: 50 }).default("percentage").notNull(), // percentage | fixed
    value: numeric("value", { precision: 12, scale: 2 }).notNull(),
    minOrderAmount: integer("min_order_amount"),
    maxUses: integer("max_uses"),
    usedCount: integer("used_count").default(0).notNull(),
    isActive: boolean("is_active").default(true).notNull(),
    startsAt: timestamp("starts_at", { withTimezone: true }),
    endsAt: timestamp("ends_at", { withTimezone: true }),
    metadata: jsonb("metadata").default({}).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("idx_promotions_code").on(table.code)]
);

// ============================================================================
// Blog Posts
// ============================================================================

export const blogPosts = pgTable(
  "blog_posts",
  {
    id: serial("id").primaryKey(),
    title: varchar("title", { length: 1000 }).notNull(),
    slug: varchar("slug", { length: 500 }).notNull().unique(),
    content: text("content"),
    excerpt: text("excerpt"),
    thumbnail: text("thumbnail"),
    categoryId: integer("category_id"),
    author: varchar("author", { length: 255 }),
    isPublished: boolean("is_published").default(false).notNull(),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    metadata: jsonb("metadata").default({}).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("idx_blog_posts_slug").on(table.slug),
    index("idx_blog_posts_published").on(table.isPublished),
  ]
);

// ============================================================================
// Blog Categories
// ============================================================================

export const blogCategories = pgTable("blog_categories", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  description: text("description"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});
