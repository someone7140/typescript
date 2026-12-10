import type { AppEnv } from "@/common/type";
import { OpenAPIHono } from "@hono/zod-openapi";

import { usersRoute } from "./controller/userAccountRouteHandler";

const routes = new OpenAPIHono<AppEnv>();

routes.route("/user", usersRoute);

export default routes;
