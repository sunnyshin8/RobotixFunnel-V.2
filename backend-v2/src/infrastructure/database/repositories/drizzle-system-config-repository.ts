import { eq } from "drizzle-orm";
import type { Database } from "../connection.js";
import { systemConfig } from "../schema/index.js";
import type { ISystemConfigRepository } from "../../../domain/repositories/system-config-repository.js";

export class DrizzleSystemConfigRepository implements ISystemConfigRepository {
  constructor(private db: Database) {}

  async get<T = unknown>(key: string): Promise<T | null> {
    const rows = await this.db
      .select()
      .from(systemConfig)
      .where(eq(systemConfig.key, key))
      .limit(1);
    return rows.length > 0 ? (rows[0].value as T) : null;
  }

  async set<T = unknown>(key: string, value: T): Promise<void> {
    await this.db
      .insert(systemConfig)
      .values({ key, value, updatedAt: new Date() } as any)
      .onConflictDoUpdate({
        target: systemConfig.key,
        set: { value, updatedAt: new Date() },
      });
  }

  async delete(key: string): Promise<void> {
    await this.db.delete(systemConfig).where(eq(systemConfig.key, key));
  }
}
