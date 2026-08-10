import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

declare global {
  // eslint-disable-next-line no-var
  var __unlived_db__: ReturnType<typeof drizzle<typeof schema>> | undefined;
}

function getDb() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL is not set. add it to .env.local — see .env.example."
    );
  }
  if (global.__unlived_db__) return global.__unlived_db__;
  const sql = neon(url);
  const db = drizzle(sql, { schema });
  global.__unlived_db__ = db;
  return db;
}

export const db = new Proxy({} as ReturnType<typeof drizzle<typeof schema>>, {
  get(_t, prop) {
    return (getDb() as unknown as Record<string | symbol, unknown>)[prop];
  },
});

export { schema };