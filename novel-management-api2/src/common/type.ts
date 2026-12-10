import type { Database } from "@/db/connection";

export type ContextVariables = {
  dbConnection: Database;
  loginUserAccountId?: string;
};

export type AppEnv = {
  Variables: ContextVariables;
};
