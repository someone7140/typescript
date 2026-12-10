import { createRoute, OpenAPIHono } from "@hono/zod-openapi";
import { HTTPException } from "hono/http-exception";

import type { AppEnv } from "@/common/type";
import { authMiddlewareHandler } from "@/services/authenticationService";
import z from "zod";
import {
  GoogleAuthCodeRequest,
  UserAccountInfoResponseSchema,
  UserAccountResponseSchema,
} from "../schema/userAccountApiSchena";
import {
  getUserAccountByUserAccountId,
  getUserAccountFromGoogleAuthCode,
  registerUserAccountFromGoogle,
  updateUserAccountApiTokenForUser,
} from "@/usecases/userAccountUsecase";

export const usersRoute = new OpenAPIHono<AppEnv>();

// ユーザーの新規登録
const createUserRoute = createRoute({
  method: "post",
  path: "/create",
  request: {
    body: {
      required: true,
      content: {
        "application/json": {
          schema: GoogleAuthCodeRequest,
        },
      },
    },
  },
  responses: {
    200: {
      description: "ユーザー作成成功",
      content: {
        "application/json": {
          schema: UserAccountResponseSchema,
        },
      },
    },
  },
});

usersRoute.openapi(createUserRoute, async (c) => {
  const body = c.req.valid("json");
  const db = c.get("dbConnection");

  const user = await registerUserAccountFromGoogle(db, body.authCode);

  return c.json(user, 200);
});

// ログイン処理
const loginRoute = createRoute({
  method: "post",
  path: "/login",
  request: {
    body: {
      required: true,
      content: {
        "application/json": {
          schema: GoogleAuthCodeRequest,
        },
      },
    },
  },
  responses: {
    200: {
      description: "ログイン成功",
      content: {
        "application/json": {
          schema: UserAccountInfoResponseSchema,
        },
      },
    },
  },
});

usersRoute.openapi(loginRoute, async (c) => {
  const body = c.req.valid("json");
  const db = c.get("dbConnection");

  const user = await getUserAccountFromGoogleAuthCode(db, body.authCode);

  return c.json(user, 200);
});

// ヘッダーに設定されているトークンから認証情報を取得
const getUserRoute = createRoute({
  method: "get",
  path: "/me",
  middleware: [authMiddlewareHandler()],
  responses: {
    200: {
      description: "ユーザー情報取得成功",
      content: {
        "application/json": {
          schema: UserAccountInfoResponseSchema,
        },
      },
    },
  },
});

usersRoute.openapi(getUserRoute, async (c) => {
  const db = c.get("dbConnection");
  const loginUserAccountId = c.get("loginUserAccountId");

  const user = await getUserAccountByUserAccountId(db, loginUserAccountId!);

  return c.json(user, 200);
});

// API連携トークンの新規発行処理
const updateApiTokenRoute = createRoute({
  method: "post",
  path: "/updateApiToken",
  middleware: [authMiddlewareHandler()],
  responses: {
    200: {
      description: "トークン新規発行成功",
      content: {
        "application/json": {
          schema: UserAccountInfoResponseSchema,
        },
      },
    },
  },
});

usersRoute.openapi(updateApiTokenRoute, async (c) => {
  const db = c.get("dbConnection");
  const user = await updateUserAccountApiTokenForUser(
    db,
    c.get("loginUserAccountId")!,
  );

  return c.json(user, 200);
});
