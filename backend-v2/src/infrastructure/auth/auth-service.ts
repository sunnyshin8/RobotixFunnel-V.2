import bcrypt from "bcrypt";
import { eq } from "drizzle-orm";
import type { Database } from "../database/connection.js";
import { adminUsers, customers } from "../database/schema/index.js";
import { AuthenticationError } from "../../domain/errors/domain-errors.js";

/**
 * Authentication service for admin users and customers.
 * Provides password hashing/verification and user lookup.
 */
export class AuthService {
  private readonly SALT_ROUNDS = 12;

  constructor(private db: Database) {}

  async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, this.SALT_ROUNDS);
  }

  async verifyPassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  /** Authenticate admin user by email/password */
  async authenticateAdmin(
    email: string,
    password: string
  ): Promise<{ id: string; email: string; role: string }> {
    const rows = await this.db
      .select()
      .from(adminUsers)
      .where(eq(adminUsers.email, email))
      .limit(1);

    if (rows.length === 0) {
      throw new AuthenticationError("Invalid email or password");
    }

    const user = rows[0];
    if (!user.isActive) {
      throw new AuthenticationError("Account is disabled");
    }

    const valid = await this.verifyPassword(password, user.passwordHash);
    if (!valid) {
      throw new AuthenticationError("Invalid email or password");
    }

    // Update last login
    await this.db
      .update(adminUsers)
      .set({ lastLoginAt: new Date() })
      .where(eq(adminUsers.id, user.id));

    return { id: user.id, email: user.email, role: user.role };
  }

  /** Authenticate customer by email/password */
  async authenticateCustomer(
    email: string,
    password: string
  ): Promise<{ id: string; email: string }> {
    const rows = await this.db
      .select()
      .from(customers)
      .where(eq(customers.email, email))
      .limit(1);

    if (rows.length === 0) {
      throw new AuthenticationError("Invalid email or password");
    }

    const customer = rows[0];
    if (!customer.passwordHash) {
      throw new AuthenticationError("No password set — use social login");
    }

    const valid = await this.verifyPassword(password, customer.passwordHash);
    if (!valid) {
      throw new AuthenticationError("Invalid email or password");
    }

    return { id: customer.id, email: customer.email };
  }

  /** Validate admin API key */
  async validateApiKey(apiKey: string): Promise<{ id: string; email: string; role: string } | null> {
    const rows = await this.db
      .select()
      .from(adminUsers)
      .where(eq(adminUsers.apiKey, apiKey))
      .limit(1);

    if (rows.length === 0) return null;
    const user = rows[0];
    if (!user.isActive) return null;
    return { id: user.id, email: user.email, role: user.role };
  }
}
