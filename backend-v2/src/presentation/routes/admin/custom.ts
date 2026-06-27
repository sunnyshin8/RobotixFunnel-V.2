import type { FastifyInstance } from "fastify";
import type { Container } from "../../../container.js";

export async function adminCustomRoutes(
  fastify: FastifyInstance,
  opts: { container: Container }
) {
  // Auth guard
  fastify.addHook("onRequest", (fastify as any).authenticateAdmin);

  // GET /admin/custom — Health check
  fastify.get("/", async () => {
    return { status: "ok", timestamp: new Date().toISOString() };
  });
}
