import type { AppEnv } from "@/common/type";
import { OpenAPIHono } from "@hono/zod-openapi";

import { usersRoute } from "./controller/userAccountRouteHandler";
import { novelRoute } from "./controller/novelRouteHandler";

const routes = new OpenAPIHono<AppEnv>();

routes.route("/user", usersRoute);
routes.route("/novel", novelRoute);

export default routes;
