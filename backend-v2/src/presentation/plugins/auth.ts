import fp from "fastify-plugin";
import type { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import type { AuthService } from "../../infrastructure/auth/auth-service.js";
import {
  DomainError,
  AuthenticationError,
  AuthorizationError,
  EntityNotFoundError,
  ValidationError,
} from "../../domain/errors/domain-errors.js";

/**
 * Authentication plugin — JWT + API Key support.
 * Decorates request with `user` property.
 */
export const authPlugin = fp(async function authPluginInner(
  fastify: FastifyInstance,
  opts: { authService: AuthService }
) {
  // Decorate request
  // user property is managed by @fastify/jwt

  // Admin authentication hook
  fastify.decorate(
    "authenticateAdmin",
    async function (request: FastifyRequest, reply: FastifyReply) {
      try {
        // Try JWT token first
        const authHeader = request.headers.authorization;
        if (authHeader?.startsWith("Bearer ")) {
          const token = authHeader.slice(7);
          const decoded = await request.server.jwt.verify(token);
          (request as any).user = decoded;
          return;
        }

        // Try API key
        const apiKey =
          request.headers["x-api-key"] as string | undefined;
        if (apiKey) {
          const user = await opts.authService.validateApiKey(apiKey);
          if (user) {
            (request as any).user = user;
            return;
          }
        }

        // Try cookie session
        const cookieToken = request.cookies?.token;
        if (cookieToken) {
          const decoded = await request.server.jwt.verify(cookieToken);
          (request as any).user = decoded;
          return;
        }

        throw new AuthenticationError("No valid authentication provided");
      } catch (error) {
        if (error instanceof AuthenticationError) {
          reply.code(401).send({
            error: "Unauthorized",
            message: error.message,
            code: error.code,
          });
          return;
        }
        reply.code(401).send({
          error: "Unauthorized",
          message: "Invalid or expired token",
        });
      }
    }
  );
});

/**
 * Global error handler plugin.
 * Maps domain errors to HTTP status codes.
 */
export const errorHandlerPlugin = fp(async function errorHandlerPluginInner(fastify: FastifyInstance) {
  fastify.setErrorHandler(
    (error: Error, _request: FastifyRequest, reply: FastifyReply) => {
      // Domain errors → appropriate HTTP status
      if (error instanceof EntityNotFoundError) {
        return reply.code(404).send({
          error: "Not Found",
          message: error.message,
          code: error.code,
        });
      }

      if (error instanceof AuthenticationError) {
        return reply.code(401).send({
          error: "Unauthorized",
          message: error.message,
          code: error.code,
        });
      }

      if (error instanceof AuthorizationError) {
        return reply.code(403).send({
          error: "Forbidden",
          message: error.message,
          code: error.code,
        });
      }

      if (error instanceof ValidationError) {
        return reply.code(400).send({
          error: "Validation Error",
          message: error.message,
          code: error.code,
          fields: error.fields,
        });
      }

      if (error instanceof DomainError) {
        return reply.code(409).send({
          error: "Conflict",
          message: error.message,
          code: error.code,
        });
      }

      // Fastify validation errors
      if ("validation" in error) {
        return reply.code(400).send({
          error: "Validation Error",
          message: error.message,
          code: "VALIDATION_ERROR",
        });
      }

      // Unexpected errors
      console.error("[ErrorHandler] Unhandled error:", error);
      return reply.code(500).send({
        error: "Internal Server Error",
        message:
          process.env.NODE_ENV === "production"
            ? "An unexpected error occurred"
            : error.message,
      });
    }
  );
});
