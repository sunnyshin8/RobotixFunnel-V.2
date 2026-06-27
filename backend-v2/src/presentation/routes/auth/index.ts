import type { FastifyInstance } from "fastify";
import type { Container } from "../../../container.js";
import { loginSchema } from "../../schemas/index.js";
import { db } from "../../../infrastructure/database/connection.js";
import { customers } from "../../../infrastructure/database/schema/index.js";
import { eq } from "drizzle-orm";
import bcrypt from "bcrypt";
import { nanoid } from "nanoid";

export async function authRoutes(
  fastify: FastifyInstance,
  opts: { container: Container }
) {
  const { authService } = opts.container.infra;

  // POST /auth/admin — Admin login (named to match old shape)
  fastify.post("/admin", async (request, reply) => {
    const { email, password } = loginSchema.parse(request.body);
    const user = await authService.authenticateAdmin(email, password);
    const token = await reply.jwtSign(user, { expiresIn: "24h" });

    reply.setCookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 24 * 60 * 60,
    });

    return { token, user };
  });

  // POST /auth/user/emailpass — Admin login (Platform-compatible path used by Admin01 proxy)
  fastify.post("/user/emailpass", async (request, reply) => {
    const { email, password } = loginSchema.parse(request.body);
    const user = await authService.authenticateAdmin(email, password);
    const token = await reply.jwtSign(user, { expiresIn: "24h" });

    reply.setCookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 24 * 60 * 60,
    });

    return { token, user };
  });

  // POST /auth/customer/emailpass — Customer login (Platform-compatible path)
  fastify.post("/customer/emailpass", async (request, reply) => {
    const { email, password } = loginSchema.parse(request.body);

    const [customer] = await db
      .select()
      .from(customers)
      .where(eq(customers.email, email.toLowerCase()))
      .limit(1);

    if (!customer || !customer.passwordHash) {
      return reply.status(401).send({ message: "Invalid email or password" });
    }

    const valid = await bcrypt.compare(password, customer.passwordHash);
    if (!valid) {
      return reply.status(401).send({ message: "Invalid email or password" });
    }

    const token = await reply.jwtSign(
      { id: customer.id, email: customer.email, type: "customer" },
      { expiresIn: "24h" }
    );

    reply.setCookie("_platform_jwt", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 24 * 60 * 60,
    });

    // Return token string (matches Platform SDK expectation)
    return token;
  });

  // POST /auth/customer/emailpass/register — Customer registration
  fastify.post("/customer/emailpass/register", async (request, reply) => {
    const { email, password } = loginSchema.parse(request.body);

    // Check if customer exists
    const [existing] = await db
      .select()
      .from(customers)
      .where(eq(customers.email, email.toLowerCase()))
      .limit(1);

    if (existing) {
      return reply.status(409).send({ message: "Customer with this email already exists" });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const id = `cus_${nanoid()}`;

    await db.insert(customers).values({
      id,
      email: email.toLowerCase(),
      firstName: "",
      lastName: "",
      passwordHash,
    });

    const token = await reply.jwtSign(
      { id, email: email.toLowerCase(), type: "customer" },
      { expiresIn: "24h" }
    );

    reply.setCookie("_platform_jwt", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 24 * 60 * 60,
    });

    return token;
  });

  // POST /auth/customer — Customer login (legacy path)
  fastify.post("/customer", async (request, reply) => {
    const { email, password } = loginSchema.parse(request.body);
    const customer = await authService.authenticateCustomer(email, password);
    const token = await reply.jwtSign(
      { ...customer, type: "customer" },
      { expiresIn: "24h" }
    );

    reply.setCookie("_platform_jwt", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 24 * 60 * 60,
    });

    return { token, customer };
  });

  // DELETE /auth/session — Clear session (Platform-compatible)
  fastify.delete("/session", async (_request, reply) => {
    reply.clearCookie("token", { path: "/" });
    reply.clearCookie("_platform_jwt", { path: "/" });
    return { success: true };
  });

  // POST /auth/logout — Clear session
  fastify.post("/logout", async (_request, reply) => {
    reply.clearCookie("token", { path: "/" });
    reply.clearCookie("_platform_jwt", { path: "/" });
    return { success: true };
  });
}
