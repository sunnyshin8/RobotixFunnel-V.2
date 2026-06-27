import type { FastifyInstance } from "fastify";
import type { Container } from "../../../container.js";
import { pniSyncSchema, productFilterSchema } from "../../schemas/index.js";

export async function adminPNIRoutes(
  fastify: FastifyInstance,
  opts: { container: Container }
) {
  const { syncProducts, testPNIConnection, listProducts } =
    opts.container.useCases;

  // Auth guard
  fastify.addHook("onRequest", (fastify as any).authenticateAdmin);

  // GET /admin/pni — PNI status
  fastify.get("/", async (request, reply) => {
    const query = request.query as Record<string, string>;

    if (query.action === "test") {
      const connected = await testPNIConnection.execute();
      return { connected };
    }

    if (query.action === "products") {
      const filters = productFilterSchema.parse(request.query);
      const result = await listProducts.execute(filters);
      return {
        products: result.data,
        total: result.total,
        offset: result.offset,
        limit: result.limit,
      };
    }

    // Default: sync status
    const status = await syncProducts.getStatus();
    return status;
  });

  // POST /admin/pni — Trigger sync
  fastify.post("/", async (request, reply) => {
    const { mode } = pniSyncSchema.parse(request.body);

    if (mode === "full") {
      // Run in background
      syncProducts.executeFullSync().catch((err: unknown) => {
        console.error("[PNI Sync] Full sync error:", err);
      });
      return { message: "Full sync started in background", mode: "full" };
    }

    // Quick sync — immediate
    const result = await syncProducts.executeQuickSync();
    return {
      message: "Quick sync completed",
      mode: "quick",
      result: {
        updated: result.updated,
        failed: result.failed,
        duration_ms: result.duration,
      },
    };
  });
}
