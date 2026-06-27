import type { FastifyInstance } from "fastify";
import type { Container } from "../../../container.js";
import { db } from "../../../infrastructure/database/connection.js";
import {
  customers,
  customerAddresses,
  orders,
  orderItems,
} from "../../../infrastructure/database/schema/index.js";
import { eq, desc } from "drizzle-orm";
import { nanoid } from "nanoid";

function serializeCustomer(c: any, includeOrders = false) {
  const result: any = {
    id: c.id,
    email: c.email,
    first_name: c.firstName,
    last_name: c.lastName,
    phone: c.phone,
    has_account: !!c.passwordHash,
    is_company: c.isCompany,
    company_name: c.companyName,
    company_cui: c.companyCui,
    company_registration_number: c.companyRegistrationNumber,
    metadata: c.metadata,
    created_at: c.createdAt?.toISOString?.() ?? c.createdAt,
    updated_at: c.updatedAt?.toISOString?.() ?? c.updatedAt,
  };
  if (includeOrders && c.orders) {
    result.orders = c.orders;
  }
  return result;
}

export async function customerRoutes(
  fastify: FastifyInstance,
  opts: { container: Container }
) {
  // GET /store/customers/me — Get current customer
  fastify.get("/customers/me", async (request, reply) => {
    const user = (request as any).user;
    if (!user?.id) return reply.status(401).send({ message: "Not authenticated" });

    const [customer] = await db
      .select()
      .from(customers)
      .where(eq(customers.id, user.id))
      .limit(1);

    if (!customer) return reply.status(404).send({ message: "Customer not found" });

    // Get customer orders
    const customerOrders = await db
      .select()
      .from(orders)
      .where(eq(orders.customerId, customer.id))
      .orderBy(desc(orders.createdAt));

    // Get addresses
    const addresses = await db
      .select()
      .from(customerAddresses)
      .where(eq(customerAddresses.customerId, customer.id));

    const serialized = serializeCustomer(customer);
    serialized.orders = customerOrders.map((o) => ({
      id: o.id,
      display_id: o.displayId,
      status: o.status,
      fulfillment_status: o.fulfillmentStatus,
      payment_status: o.paymentStatus,
      total: o.total,
      currency_code: o.currencyCode,
      created_at: o.createdAt.toISOString(),
    }));
    serialized.shipping_addresses = addresses.map((a) => ({
      id: a.id,
      first_name: a.firstName,
      last_name: a.lastName,
      company: a.company,
      address_1: a.address1,
      address_2: a.address2,
      city: a.city,
      postal_code: a.postalCode,
      province: a.province,
      country_code: a.countryCode,
      phone: a.phone,
      is_default_shipping: a.isDefault,
      is_company: a.isCompany,
      company_cui: a.companyCui,
      metadata: a.metadata,
    }));

    return { customer: serialized };
  });

  // POST /store/customers/me — Update current customer
  fastify.post("/customers/me", async (request, reply) => {
    const user = (request as any).user;
    if (!user?.id) return reply.status(401).send({ message: "Not authenticated" });

    const body = request.body as any;
    const updates: any = { updatedAt: new Date() };
    if (body.first_name !== undefined) updates.firstName = body.first_name;
    if (body.last_name !== undefined) updates.lastName = body.last_name;
    if (body.phone !== undefined) updates.phone = body.phone;
    if (body.email !== undefined) updates.email = body.email;
    if (body.metadata !== undefined) updates.metadata = body.metadata;

    await db.update(customers).set(updates).where(eq(customers.id, user.id));

    const [customer] = await db
      .select()
      .from(customers)
      .where(eq(customers.id, user.id))
      .limit(1);

    return { customer: serializeCustomer(customer) };
  });

  // POST /store/customers — Create a new customer (after auth registration)
  fastify.post("/customers", async (request) => {
    const body = request.body as any;
    const id = `cus_${nanoid()}`;

    await db.insert(customers).values({
      id,
      email: body.email,
      firstName: body.first_name ?? "",
      lastName: body.last_name ?? "",
      phone: body.phone ?? null,
    });

    const [customer] = await db.select().from(customers).where(eq(customers.id, id)).limit(1);
    return { customer: serializeCustomer(customer) };
  });

  // POST /store/customers/me/addresses — Create address
  fastify.post("/customers/me/addresses", async (request, reply) => {
    const user = (request as any).user;
    if (!user?.id) return reply.status(401).send({ message: "Not authenticated" });

    const body = request.body as any;
    const id = `addr_${nanoid()}`;

    await db.insert(customerAddresses).values({
      id,
      customerId: user.id,
      firstName: body.first_name ?? body.firstName,
      lastName: body.last_name ?? body.lastName,
      company: body.company ?? null,
      address1: body.address_1 ?? body.address1,
      address2: body.address_2 ?? body.address2 ?? null,
      city: body.city,
      postalCode: body.postal_code ?? body.postalCode,
      province: body.province ?? null,
      countryCode: body.country_code ?? body.countryCode ?? "RO",
      phone: body.phone ?? null,
      isCompany: body.is_company ?? false,
      companyCui: body.company_cui ?? null,
      companyRegistrationNumber: body.company_registration_number ?? null,
      metadata: body.metadata ?? {},
    });

    const [customer] = await db
      .select()
      .from(customers)
      .where(eq(customers.id, user.id))
      .limit(1);

    return { customer: serializeCustomer(customer) };
  });

  // POST /store/customers/me/addresses/:addressId — Update address
  fastify.post("/customers/me/addresses/:addressId", async (request, reply) => {
    const user = (request as any).user;
    if (!user?.id) return reply.status(401).send({ message: "Not authenticated" });

    const { addressId } = request.params as { addressId: string };
    const body = request.body as any;

    const updates: any = { updatedAt: new Date() };
    if (body.first_name !== undefined) updates.firstName = body.first_name;
    if (body.last_name !== undefined) updates.lastName = body.last_name;
    if (body.company !== undefined) updates.company = body.company;
    if (body.address_1 !== undefined) updates.address1 = body.address_1;
    if (body.address_2 !== undefined) updates.address2 = body.address_2;
    if (body.city !== undefined) updates.city = body.city;
    if (body.postal_code !== undefined) updates.postalCode = body.postal_code;
    if (body.province !== undefined) updates.province = body.province;
    if (body.country_code !== undefined) updates.countryCode = body.country_code;
    if (body.phone !== undefined) updates.phone = body.phone;

    await db
      .update(customerAddresses)
      .set(updates)
      .where(eq(customerAddresses.id, addressId));

    return { success: true };
  });

  // DELETE /store/customers/me/addresses/:addressId — Delete address
  fastify.delete("/customers/me/addresses/:addressId", async (request, reply) => {
    const user = (request as any).user;
    if (!user?.id) return reply.status(401).send({ message: "Not authenticated" });

    const { addressId } = request.params as { addressId: string };

    await db.delete(customerAddresses).where(eq(customerAddresses.id, addressId));
    return { success: true };
  });
}
