import type { FastifyInstance } from "fastify";
import type { Container } from "../../../container.js";
import { PaymentService } from "../../../domain/services/payment.service.js";
import { db } from "../../../infrastructure/database/connection.js";
import { carts } from "../../../infrastructure/database/schema/index.js";
import { eq } from "drizzle-orm";

export async function paymentCollectionRoutes(
    fastify: FastifyInstance,
    opts: { container: Container }
) {
    const paymentService = new PaymentService();

    // POST /store/payment-collections — Create payment collection
    fastify.post("/payment-collections", async (request, reply) => {
        const body = request.body as { cart_id: string };

        if (!body.cart_id) {
            return reply.status(400).send({ message: "cart_id is required" });
        }

        const [cart] = await db.select().from(carts).where(eq(carts.id, body.cart_id)).limit(1);
        if (!cart) return reply.status(404).send({ message: "Cart not found" });

        const collection = await paymentService.createPaymentCollection(
            cart.id,
            cart.regionId || "reg_default",
            cart.currencyCode,
            cart.total
        );

        return { payment_collection: collection };
    });

    // POST /store/payment-collections/:id/payment-sessions — Create/Refresh session
    fastify.post("/payment-collections/:id/payment-sessions", async (request, reply) => {
        const { id } = request.params as { id: string };
        const body = request.body as { provider_id: string };

        try {
            const session = await paymentService.createPaymentSession(id, body.provider_id || "stripe");

            // Return structured as frontend expects: { payment_collection: { ... , payment_sessions: [] } }
            // But frontend expects the collection with updated sessions
            // For simplicity, we just return the collection object shape with basic fields + new session
            return {
                payment_collection: {
                    id,
                    payment_sessions: [session]
                }
            };
        } catch (e: any) {
            request.log.error(e);
            return reply.status(400).send({ message: e.message });
        }
    });
    // GET /store/payment-collections/:id — Retrieve and sync
    fastify.get("/payment-collections/:id", async (request, reply) => {
        const { id } = request.params as { id: string };

        try {
            const collection = await paymentService.getPaymentCollectionWithSync(id);
            if (!collection) return reply.status(404).send({ message: "Payment collection not found" });

            return { payment_collection: collection };
        } catch (e: any) {
            request.log.error(e);
            return reply.status(400).send({ message: e.message });
        }
    });
}
