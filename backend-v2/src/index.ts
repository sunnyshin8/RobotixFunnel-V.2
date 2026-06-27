/**
 * Entry point — Fastify server bootstrap
 *
 * Builds the DI container, registers plugins, mounts routes,
 * then starts listening. Supports graceful shutdown.
 */

import Fastify from "fastify";
import cors from "@fastify/cors";
import jwt from "@fastify/jwt";
import cookie from "@fastify/cookie";
import helmet from "@fastify/helmet";
import rateLimit from "@fastify/rate-limit";

import { config } from "./config/index.js";
import { createContainer, destroyContainer, type Container } from "./container.js";
import { closeDatabase } from "./infrastructure/database/connection.js";

// Plugins
import { authPlugin } from "./presentation/plugins/auth.js";
import { errorHandlerPlugin } from "./presentation/plugins/auth.js";

// Routes
import { adminInvoiceRoutes } from "./presentation/routes/admin/invoices.js";
import { adminPNIRoutes } from "./presentation/routes/admin/pni.js";
import { adminCustomRoutes } from "./presentation/routes/admin/custom.js";
import { adminProductRoutes } from "./presentation/routes/admin/products.js";
import { adminCategoryRoutes } from "./presentation/routes/admin/categories.js";
import { adminCustomerRoutes } from "./presentation/routes/admin/customers.js";
import { adminOrderRoutes } from "./presentation/routes/admin/orders.js";
import { adminPromotionRoutes } from "./presentation/routes/admin/promotions.js";
import { storeRoutes } from "./presentation/routes/store/index.js";
import { webhookRoutes } from "./presentation/routes/webhooks/index.js";
import { authRoutes } from "./presentation/routes/auth/index.js";

// ============================================================================
// Extend Fastify types
// ============================================================================

declare module "fastify" {
  interface FastifyInstance {
    authenticateAdmin: (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
  }
}

// ============================================================================
// Build & Start
// ============================================================================

async function main() {
  const app = Fastify({
    logger: {
      level: config.server.nodeEnv === "production" ? "info" : "debug",
      transport:
        config.server.nodeEnv !== "production"
          ? { target: "pino-pretty", options: { colorize: true } }
          : undefined,
    },
    trustProxy: true,
  });

  // ── Container ────────────────────────────────────────────────────────
  const container: Container = createContainer();

  // Connect Redis cache (non-blocking; logs on failure)
  container.infra.cache.connect().catch((err) => {
    app.log.warn({ err }, "Redis connection failed — cache disabled");
  });

  // ── Global Plugins ──────────────────────────────────────────────────
  await app.register(helmet, { global: true });

  await app.register(cors, {
    origin: [
      ...config.cors.admin,
      ...config.cors.store,
      ...config.cors.auth,
    ],
    credentials: true,
  });

  await app.register(rateLimit, {
    max: 1000000,
    timeWindow: "1 minute",
  });

  await app.register(jwt, {
    secret: config.jwt.secret,
  });

  await app.register(cookie, {
    secret: config.cookie.secret,
    parseOptions: {},
  });

  // ── Auth Plugin ─────────────────────────────────────────────────────
  await app.register(authPlugin, {
    authService: container.infra.authService,
  });

  // ── Error Handler ───────────────────────────────────────────────────
  await app.register(errorHandlerPlugin);

  // ── Root ────────────────────────────────────────────────────────────
  app.get("/", async () => ({
    name: "RobotixFunnel Backend API",
    version: process.env.npm_package_version ?? "0.1.0",
    status: "running",
    timestamp: new Date().toISOString(),
    endpoints: {
      health: "/health",
      store: "/store/*",
      admin: "/admin/*",
      auth: "/auth/*",
    },
  }));

  // ── Health Check ────────────────────────────────────────────────────
  app.get("/health", async () => ({
    status: "ok",
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    version: process.env.npm_package_version ?? "0.1.0",
  }));

  // ── Routes ──────────────────────────────────────────────────────────

  // Admin routes — prefixed with /admin
  await app.register(adminInvoiceRoutes, {
    prefix: "/admin/invoices",
    container,
  } as any);

  await app.register(adminPNIRoutes, {
    prefix: "/admin/pni",
    container,
  } as any);

  await app.register(adminCustomRoutes, {
    prefix: "/admin/custom",
    container,
  } as any);

  await app.register(adminProductRoutes, {
    prefix: "/admin/products",
    container,
  } as any);

  await app.register(adminCategoryRoutes, {
    prefix: "/admin/product-categories",
    container,
  } as any);

  await app.register(adminCustomerRoutes, {
    prefix: "/admin/customers",
    container,
  } as any);

  await app.register(adminOrderRoutes, {
    prefix: "/admin/orders",
    container,
  } as any);

  await app.register(adminPromotionRoutes, {
    prefix: "/admin/promotions",
    container,
  } as any);

  // Store routes — prefixed with /store
  await app.register(storeRoutes, {
    prefix: "/store",
    container,
  } as any);

  // Webhook routes — prefixed with /webhooks
  await app.register(webhookRoutes, {
    prefix: "/webhooks",
    container,
  } as any);

  // Auth routes — prefixed with /auth
  await app.register(authRoutes, {
    prefix: "/auth",
    container,
  } as any);

  // ── Graceful Shutdown ───────────────────────────────────────────────
  const gracefulShutdown = async (signal: string) => {
    app.log.info(`Received ${signal}, shutting down gracefully…`);
    try {
      await app.close();
      await destroyContainer(container);
      await closeDatabase();
      app.log.info("Shutdown complete");
      process.exit(0);
    } catch (err) {
      app.log.error({ err }, "Error during shutdown");
      process.exit(1);
    }
  };

  process.on("SIGINT", () => gracefulShutdown("SIGINT"));
  process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));

  // ── Start ───────────────────────────────────────────────────────────
  try {
    const address = await app.listen({
      port: config.server.port,
      host: config.server.host,
    });

    app.log.info(`✓ Backend-v2 running at ${address}`);
    app.log.info(`  Environment : ${config.server.nodeEnv}`);
    app.log.info(`  Health      : ${address}/health`);
    app.log.info(`  Admin API   : ${address}/admin/*`);
    app.log.info(`  Store API   : ${address}/store/*`);
    app.log.info(`  Webhooks    : ${address}/webhooks/*`);
  } catch (err) {
    app.log.fatal({ err }, "Failed to start server");
    process.exit(1);
  }
}

main();
