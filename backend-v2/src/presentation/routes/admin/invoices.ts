import type { FastifyInstance } from "fastify";
import type { Container } from "../../../container.js";
import {
  invoiceFilterSchema,
  createInvoiceSchema,
  updateInvoiceSchema,
  idParamSchema,
} from "../../schemas/index.js";

export async function adminInvoiceRoutes(
  fastify: FastifyInstance,
  opts: { container: Container }
) {
  const { listInvoices, getInvoice, createInvoice, updateInvoice, deleteInvoice } =
    opts.container.useCases;

  // Auth guard for all admin routes
  fastify.addHook("onRequest", (fastify as any).authenticateAdmin);

  // GET /admin/invoices — List invoices with filtering + status counts
  fastify.get("/", async (request, reply) => {
    const filters = invoiceFilterSchema.parse(request.query);
    const result = await listInvoices.execute(filters);
    return {
      invoices: result.invoices.data.map(serializeInvoice),
      total: result.invoices.total,
      offset: result.invoices.offset,
      limit: result.invoices.limit,
      status_counts: result.statusCounts,
    };
  });

  // GET /admin/invoices/:id — Get single invoice
  fastify.get("/:id", async (request, reply) => {
    const { id } = idParamSchema.parse(request.params);
    const invoice = await getInvoice.execute(id);
    return serializeInvoice(invoice);
  });

  // POST /admin/invoices — Create invoice manually
  fastify.post("/", async (request, reply) => {
    const dto = createInvoiceSchema.parse(request.body);
    const invoice = await createInvoice.execute(dto);
    reply.code(201);
    return serializeInvoice(invoice);
  });

  // PATCH /admin/invoices/:id — Update invoice
  fastify.patch("/:id", async (request, reply) => {
    const { id } = idParamSchema.parse(request.params);
    const updates = updateInvoiceSchema.parse(request.body);
    const invoice = await updateInvoice.execute(id, updates);
    return serializeInvoice(invoice);
  });

  // DELETE /admin/invoices/:id — Delete invoice
  fastify.delete("/:id", async (request, reply) => {
    const { id } = idParamSchema.parse(request.params);
    await deleteInvoice.execute(id);
    reply.code(204).send();
  });

  // DELETE /admin/invoices — Bulk delete
  fastify.delete("/", async (request, reply) => {
    const { ids } = request.body as { ids: string[] };
    await deleteInvoice.executeMany(ids);
    reply.code(204).send();
  });
}

function serializeInvoice(invoice: any) {
  return {
    id: invoice.id,
    order_id: invoice.orderId,
    customer_id: invoice.customerId,
    invoice_number: invoice.invoiceNumber,
    status: invoice.status,
    customer_email: invoice.customerEmail,
    customer_phone: invoice.customerPhone,
    billing_address: {
      first_name: invoice.billingAddress?.firstName,
      last_name: invoice.billingAddress?.lastName,
      company: invoice.billingAddress?.company,
      address_1: invoice.billingAddress?.address1,
      address_2: invoice.billingAddress?.address2,
      city: invoice.billingAddress?.city,
      postal_code: invoice.billingAddress?.postalCode,
      province: invoice.billingAddress?.province,
      country_code: invoice.billingAddress?.countryCode,
      is_company: invoice.billingAddress?.isCompany,
      company_cui: invoice.billingAddress?.companyCui,
      company_registration_number:
        invoice.billingAddress?.companyRegistrationNumber,
    },
    currency_code: invoice.currencyCode,
    subtotal: invoice.subtotal,
    discount_total: invoice.discountTotal,
    shipping_total: invoice.shippingTotal,
    tax_total: invoice.taxTotal,
    total: invoice.total,
    notes: invoice.notes,
    items: invoice.items?.map((item: any) => ({
      id: item.id,
      product_id: item.productId,
      variant_id: item.variantId,
      title: item.title,
      description: item.description,
      thumbnail: item.thumbnail,
      quantity: item.quantity,
      unit_price: item.unitPrice,
      discount: item.discount,
      tax_rate: item.taxRate,
      total: item.total,
    })),
    cancelled_at: invoice.cancelledAt,
    cancelled_by: invoice.cancelledBy,
    cancellation_reason: invoice.cancellationReason,
    created_at: invoice.createdAt,
    updated_at: invoice.updatedAt,
  };
}
