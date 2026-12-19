import { createRoute, OpenAPIHono } from "@hono/zod-openapi";

import {
  NovelCreateRequestSchema,
  NovelDeleteRequestSchema,
  NovelGetRequestParamsSchema,
  NovelListResponseSchema,
  NovelResponseSchema,
  NovelUpdateRequestSchema,
} from "../schema/novelApiSchema";
import type { AppEnv } from "@/common/type";
import { authMiddlewareHandler } from "@/services/authenticationService";
import {
  createNovel,
  deleteMyNovel,
  getMyNovelById,
  getMyNovels,
  updateMyNovel,
} from "@/usecases/novelUsecase";

export const novelRoute = new OpenAPIHono<AppEnv>();

// 新規小説の作成
const createNovelRoute = createRoute({
  method: "post",
  path: "/create",
  middleware: [authMiddlewareHandler()],
  request: {
    body: {
      required: true,
      content: {
        "application/json": {
          schema: NovelCreateRequestSchema,
        },
      },
    },
  },
  responses: {
    201: {
      description: "小説作成成功",
    },
  },
});

novelRoute.openapi(createNovelRoute, async (c) => {
  const body = c.req.valid("json");
  const db = c.get("dbConnection");

  await createNovel(
    db,
    c.get("loginUserAccountId")!,
    body.title,
    body.description,
  );

  return c.body(null, 201);
});

// 小説の一覧取得
const listNovelsRoute = createRoute({
  method: "get",
  path: "/list",
  middleware: [authMiddlewareHandler()],
  responses: {
    200: {
      description: "小説一覧取得成功",
      content: {
        "application/json": {
          schema: NovelListResponseSchema,
        },
      },
    },
  },
});

novelRoute.openapi(listNovelsRoute, async (c) => {
  const db = c.get("dbConnection");
  const userId = c.get("loginUserAccountId")!;

  const novels = await getMyNovels(db, userId);
  return c.json({ novels }, 200);
});

// 小説の取得
const getNovelRoute = createRoute({
  method: "get",
  path: "/get/:id",
  middleware: [authMiddlewareHandler()],
  request: {
    params: NovelGetRequestParamsSchema,
  },
  responses: {
    200: {
      description: "小説取得成功",
      content: {
        "application/json": {
          schema: NovelResponseSchema,
        },
      },
    },
    404: {
      description: "小説が見つかりません",
    },
  },
});

novelRoute.openapi(getNovelRoute, async (c) => {
  const { id } = c.req.valid("param");
  const db = c.get("dbConnection");
  const userId = c.get("loginUserAccountId")!;

  const novel = await getMyNovelById(db, userId, id);
  if (!novel) {
    return c.body(null, 404);
  }

  return c.json(novel, 200);
});

// 小説の更新
const updateNovelRoute = createRoute({
  method: "put",
  path: "/update",
  middleware: [authMiddlewareHandler()],
  request: {
    body: {
      required: true,
      content: {
        "application/json": {
          schema: NovelUpdateRequestSchema,
        },
      },
    },
  },
  responses: {
    200: {
      description: "小説更新成功",
    },
  },
});

novelRoute.openapi(updateNovelRoute, async (c) => {
  const body = c.req.valid("json");
  const db = c.get("dbConnection");
  const userId = c.get("loginUserAccountId")!;

  await updateMyNovel(db, userId, body.id, body.title, body.description);

  return c.body(null, 200);
});

// 小説の削除
const deleteNovelRoute = createRoute({
  method: "delete",
  path: "/delete",
  middleware: [authMiddlewareHandler()],
  request: {
    body: {
      required: true,
      content: {
        "application/json": {
          schema: NovelDeleteRequestSchema,
        },
      },
    },
  },
  responses: {
    200: {
      description: "小説削除成功",
    },
  },
});

novelRoute.openapi(deleteNovelRoute, async (c) => {
  const body = c.req.valid("json");
  const db = c.get("dbConnection");
  const userId = c.get("loginUserAccountId")!;

  await deleteMyNovel(db, userId, body.id);

  return c.body(null, 200);
});
