import { and, eq } from "drizzle-orm";

import type { Database } from "@/db/connection";
import { novels, type Novel } from "@/db/schema";

export const getNovelById = async (
  db: Database,
  userId: string,
  id: string,
) => {
  return await db.query.novels.findFirst({
    where: and(eq(novels.id, id), eq(novels.userAccountId, userId)),
  });
};

export const insertNovel = async (db: Database, novel: Novel) => {
  await db.insert(novels).values(novel);
};

export const listNovelsByUserId = async (db: Database, userId: string) => {
  return await db.query.novels.findMany({
    where: eq(novels.userAccountId, userId),
    orderBy: (t, { desc }) => [desc(t.createdAt)],
    limit: 500,
  });
};

export const updateNovel = async (
  db: Database,
  userId: string,
  id: string,
  data: Partial<Novel>,
) => {
  await db
    .update(novels)
    .set(data)
    .where(and(eq(novels.id, id), eq(novels.userAccountId, userId)));
};

export const deleteNovel = async (db: Database, userId: string, id: string) => {
  await db
    .delete(novels)
    .where(and(eq(novels.id, id), eq(novels.userAccountId, userId)));
};
