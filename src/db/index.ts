import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

let _pool: Pool | null = null;

function getPool(): Pool {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is required. Set it in your environment variables.");
  }

  if (!_pool) {
    _pool = new Pool({
      connectionString: databaseUrl,
    });
  }
  return _pool;
}

// Lazy initialization — only connects when the db is actually used
export const db = drizzle({
  client: getPool(),
});
