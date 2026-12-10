import { env } from "cloudflare:workers";
import { type MiddlewareHandler } from "hono";
import { defineMiddleware } from "hono/handler";
import { HTTPException } from "hono/http-exception";
import { sign, verify } from "hono/jwt";

import { getUserAccountById } from "@/repositories/userAccountRepository";

type GoogleUserInfo = {
  id: string;
  name: string;
  picture: string;
};

export type UserAccountJwtPayload = {
  userAccountId: string;
  exp?: number;
  iat?: number;
};

// Googleの認証コードからGoogleのユーザー情報を取得
export const getGoogleUserInfoFromAuthCode = async (authCode: string) => {
  // トークン取得
  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code: authCode,
      client_id: env.GOOGLE_CLIENT_ID,
      client_secret: env.GOOGLE_CLIENT_SECRET,
      redirect_uri: env.FRONTEND_DOMAIN,
      grant_type: "authorization_code",
    }),
  });
  if (!tokenRes.ok) {
    throw new HTTPException(401, {
      message: "Failed to exchange token",
    });
  }

  // ユーザー情報取得
  const { access_token } = await tokenRes.json<{ access_token: string }>();
  const userRes = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
    headers: { Authorization: `Bearer ${access_token}` },
  });
  if (!userRes.ok) {
    throw new HTTPException(401, {
      message: "Failed to fetch user info",
    });
  }

  return await userRes.json<GoogleUserInfo>();
};

// ユーザー認証用のトークンを返す
export const getUserAccountAuthToken = async (userAccountId: string) => {
  const payload: UserAccountJwtPayload = {
    userAccountId: userAccountId,
    exp: Math.floor(Date.now() / 1000) + 60 * 1440 * 90, // 90日
  };
  return await sign(payload, env.JWT_SECRET);
};

// 外部認証用のトークンを返す
export const getExternalAuthToken = async (userAccountId: string) => {
  const payload: UserAccountJwtPayload = {
    userAccountId: userAccountId,
    iat: Math.floor(Date.now() / 1000),
  };
  return await sign(payload, env.JWT_SECRET_EXTERNAL);
};

// 認証用のmiddleware
export const authMiddlewareHandler = (
  isThrowAuthError = true,
): MiddlewareHandler => {
  return defineMiddleware(async (c, next) => {
    const authHeader = c.req.header("Authorization");
    let authSucceed = false;

    if (authHeader?.startsWith("Bearer ")) {
      const token = authHeader.slice(7);
      try {
        // originが画面からであるか
        if (c.req.header("Origin") === env.FRONTEND_DOMAIN) {
          const payload = (await verify(
            token,
            env.JWT_SECRET,
            "HS256",
          )) as UserAccountJwtPayload;
          c.set("loginUserAccountId", payload.userAccountId);
          authSucceed = true;
        } else {
          // 外部接続経由とみなす
          const payload = (await verify(
            token,
            env.JWT_SECRET_EXTERNAL,
            "HS256",
          )) as UserAccountJwtPayload;

          // 登録されているトークンの一致を確認
          const accountUser = await getUserAccountById(
            c.get("dbConnection"),
            payload.userAccountId,
          );
          if (accountUser && accountUser.apiToken === token) {
            c.set("loginUserAccountId", payload.userAccountId);
            authSucceed = true;
          }
        }
      } catch {
        // 無効なトークンはundefinedのまま
      }
    }

    if (isThrowAuthError && !authSucceed) {
      throw new HTTPException(401, { message: "Unauthorized" });
    }

    await next();
  });
};
