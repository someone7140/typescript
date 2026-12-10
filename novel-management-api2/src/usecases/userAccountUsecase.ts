import { HTTPException } from "hono/http-exception";
import { v7 as uuidv7 } from "uuid";

import type { Database } from "@/db/connection";
import {
  createUserAccount,
  getUserAccountByGoogleId,
  getUserAccountById,
  updateUserAccountApiToken,
  updateUserAccountInfo,
} from "@/repositories/userAccountRepository";
import {
  getExternalAuthToken,
  getGoogleUserInfoFromAuthCode,
  getUserAccountAuthToken,
} from "@/services/authenticationService";

// Googleの認証コードから登録済みのユーザーを取得。Googleから取得した最新情報でユーザーのデータを更新。
export const getUserAccountFromGoogleAuthCode = async (
  db: Database,
  authCode: string,
) => {
  const googleUserInfo = await getGoogleUserInfoFromAuthCode(authCode);
  // ユーザーを取得
  let registeredUser = await getUserAccountByGoogleId(db, googleUserInfo.id);
  if (!registeredUser) {
    throw new HTTPException(404, {
      message: "Not found user",
    });
  }

  // jwtトークンとともにレスポンスを返す
  const token = await getUserAccountAuthToken(registeredUser.id);
  // 取得した情報でテーブル更新
  await updateUserAccountInfo(
    db,
    registeredUser.id,
    googleUserInfo.name,
    googleUserInfo.picture,
    new Date(),
  );

  return {
    token,
    id: registeredUser.id,
    name: googleUserInfo.name,
    googleId: googleUserInfo.id,
    imageUrl: googleUserInfo.picture,
    apiToken: registeredUser.apiToken,
  };
};

// Googleの認証コードからユーザーを登録
export const registerUserAccountFromGoogle = async (
  db: Database,
  authCode: string,
) => {
  const googleUserInfo = await getGoogleUserInfoFromAuthCode(authCode);

  // すでに登録済みのユーザーかチェック
  let registeredUser = await getUserAccountByGoogleId(db, googleUserInfo.id);
  if (registeredUser) {
    throw new HTTPException(403, {
      message: "Already regsitered user",
    });
  }

  // ユーザーを保存する
  const userAccountId = uuidv7();
  const externalApiToken = await getExternalAuthToken(userAccountId);
  const newUser = {
    id: uuidv7(),
    name: googleUserInfo.name,
    googleId: googleUserInfo.id,
    imageUrl: googleUserInfo.picture,
    apiToken: externalApiToken,
    createdAt: new Date(),
    loginAt: new Date(),
  };
  await createUserAccount(db, newUser);

  // jwtトークンとともにレスポンスを返す
  const token = await getUserAccountAuthToken(userAccountId);
  return { ...newUser, token };
};

// ユーザーのIDからユーザーを取得
export const getUserAccountByUserAccountId = async (
  db: Database,
  userAccountId: string,
) => {
  const registeredUser = await getUserAccountById(db, userAccountId);
  if (!registeredUser) {
    throw new HTTPException(404, {
      message: "Not found user",
    });
  }

  // jwtトークンとともにレスポンスを返す
  const token = await getUserAccountAuthToken(userAccountId);
  return {
    token: token,
    id: userAccountId,
    name: registeredUser.name,
    googleId: registeredUser.id,
    imageUrl: registeredUser.imageUrl,
    apiToken: registeredUser.apiToken,
  };
};

// API連携トークンを再発行してユーザー情報を返す
export const updateUserAccountApiTokenForUser = async (
  db: Database,
  userAccountId: string,
) => {
  const user = await getUserAccountByUserAccountId(db, userAccountId);

  const apiToken = await getExternalAuthToken(userAccountId);
  await updateUserAccountApiToken(db, userAccountId, apiToken);

  return {
    ...user,
    apiToken,
  };
};
