import { env } from "cloudflare:workers";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";

import * as schema from "./schema";

export function createDb() {
  const connectionString = env.HYPERDRIVE?.connectionString ?? env.DATABASE_URL;

  const client = postgres(connectionString, {
    max: 5,
    prepare: true,
  });

  return drizzle(client, { schema });
}

export type Database = ReturnType<typeof createDb>;
