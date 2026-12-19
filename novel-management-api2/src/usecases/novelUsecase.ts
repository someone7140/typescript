import { v7 as uuidv7 } from "uuid";

import type { Database } from "@/db/connection";
import {
  deleteNovel,
  getNovelById,
  insertNovel,
  listNovelsByUserId,
  updateNovel,
} from "@/repositories/novelRepository";

// 新規小説の作成
export const createNovel = async (
  db: Database,
  userId: string,
  title: string,
  description: string | null,
) => {
  await insertNovel(db, {
    id: uuidv7(),
    userAccountId: userId,
    title,
    description,
    createdAt: new Date(),
  });
};

// 小説の一覧取得
export const getMyNovels = async (db: Database, userId: string) => {
  const novels = await listNovelsByUserId(db, userId);
  return novels.map((novel) => ({
    id: novel.id,
    title: novel.title,
    description: novel.description,
    createdAt: novel.createdAt,
  }));
};

// 小説の取得
export const getMyNovelById = async (
  db: Database,
  userId: string,
  id: string,
) => {
  const novel = await getNovelById(db, userId, id);
  if (!novel) {
    return null;
  }

  return {
    id: novel.id,
    title: novel.title,
    description: novel.description,
    createdAt: novel.createdAt,
  };
};

// 小説の更新
export const updateMyNovel = async (
  db: Database,
  userId: string,
  id: string,
  title: string,
  description: string | null,
) => {
  await updateNovel(db, userId, id, { title, description });
};

// 小説の削除
export const deleteMyNovel = async (
  db: Database,
  userId: string,
  id: string,
) => {
  await deleteNovel(db, userId, id);
};
