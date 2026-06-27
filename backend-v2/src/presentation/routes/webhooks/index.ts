import type { FastifyInstance } from "fastify";
import type { Container } from "../../../container.js";
import { warehouseCallbackSchema } from "../../schemas/index.js";

export async function webhookRoutes(
  fastify: FastifyInstance,
  opts: { container: Container }
) {
  const { processWarehouseCallback } = opts.container.useCases;

  // GET /webhooks/warehouse-callback — Health check
  fastify.get("/warehouse-callback", async () => {
    return { status: "ok", endpoint: "warehouse-callback" };
  });

  // POST /webhooks/warehouse-callback — Receive warehouse fulfillment updates
  fastify.post("/warehouse-callback", async (request, reply) => {
    const dto = warehouseCallbackSchema.parse(request.body);
    await processWarehouseCallback.execute(dto);
    return { received: true, orderId: dto.orderId, status: dto.status };
  });
}
