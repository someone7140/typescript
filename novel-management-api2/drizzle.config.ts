import dotenv from "dotenv";
import { defineConfig } from "drizzle-kit";

dotenv.config({
  path: `.env${process.env.NODE_ENV === "development" ? ".development" : ""}`,
});

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./src/db/migration",
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
});
