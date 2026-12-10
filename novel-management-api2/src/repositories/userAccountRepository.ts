import { eq } from "drizzle-orm";

import type { Database } from "@/db/connection";
import { userAccounts, type UserAccount } from "@/db/schema";

export const getUserAccountById = async (db: Database, id: string) => {
  return await db.query.userAccounts.findFirst({
    where: eq(userAccounts.id, id),
  });
};

export const getUserAccountByGoogleId = async (
  db: Database,
  googleId: string,
) => {
  return await db.query.userAccounts.findFirst({
    where: eq(userAccounts.googleId, googleId),
  });
};

export const createUserAccount = async (db: Database, user: UserAccount) => {
  await db.insert(userAccounts).values(user);
};

export const updateUserAccountInfo = async (
  db: Database,
  id: string,
  name: string,
  imageUrl: string,
  loginAt: Date,
) => {
  await db
    .update(userAccounts)
    .set({ name, imageUrl, loginAt })
    .where(eq(userAccounts.id, id));
};

export const updateUserAccountApiToken = async (
  db: Database,
  id: string,
  apiToken: string,
) => {
  await db
    .update(userAccounts)
    .set({ apiToken })
    .where(eq(userAccounts.id, id));
};
