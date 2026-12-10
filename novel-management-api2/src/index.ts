import { env } from "cloudflare:workers";
import { cors } from "hono/cors";
import { OpenAPIHono } from "@hono/zod-openapi";

import type { ContextVariables } from "@/common/type";
import { createDb } from "@/db/connection";
import routes from "@/routes/routes";

const app = new OpenAPIHono<{ Variables: ContextVariables }>();

// CORSの設定
app.use(
  "*",
  cors({
    origin: env.FRONTEND_DOMAIN,
    allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  }),
);

// DBの設定
app.use("*", async (c, next) => {
  c.set("dbConnection", createDb());
  await next();
});

app.route("/", routes);

export default app;
