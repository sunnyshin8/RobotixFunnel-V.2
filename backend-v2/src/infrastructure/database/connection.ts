import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import { config } from "../../config/index.js";

const pool = new pg.Pool({
  connectionString: config.database.url,
});

export const db = drizzle(pool);

export async function closeDatabase() {
  await pool.end();
}

