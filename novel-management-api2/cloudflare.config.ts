import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig({
  worker: {
    name: "novel-management-api2",
    compatibilityDate: "2026-11-23",
    entrypoint,
    env: {
      DATABASE_URL: bindings.secret(),
      FRONTEND_DOMAIN: bindings.secret(),
      GOOGLE_CLIENT_ID: bindings.secret(),
      GOOGLE_CLIENT_SECRET: bindings.secret(),
      JWT_SECRET: bindings.secret(),
      JWT_SECRET_EXTERNAL: bindings.secret(),
      HYPERDRIVE:
        process.env.USE_HYPERDRIVE === "true"
          ? bindings.hyperdrive({
              id: process.env.HYPERDRIVE_ID ?? "",
            })
          : undefined,
    },
  },
});
