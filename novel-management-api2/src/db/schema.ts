import {
  integer,
  pgTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";

// ユーザー
export const userAccounts = pgTable("user_accounts", {
  id: varchar("id", { length: 100 }).primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  googleId: varchar("google_id", { length: 255 }).notNull().unique(),
  imageUrl: varchar("image_url", { length: 255 }),
  apiToken: varchar("api_token", { length: 255 }),
  createdAt: timestamp("created_at", {
    withTimezone: true,
  })
    .defaultNow()
    .notNull(),
  loginAt: timestamp("login_at", {
    withTimezone: true,
  })
    .defaultNow()
    .notNull(),
});

export type UserAccount = typeof userAccounts.$inferSelect;

// 小説
export const novels = pgTable("novels", {
  id: varchar("id", { length: 100 }).primaryKey(),
  userAccountId: varchar("user_account_id", { length: 100 }).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  createdAt: timestamp("created_at", {
    withTimezone: true,
  })
    .defaultNow()
    .notNull(),
});

export type Novel = typeof novels.$inferSelect;

// 属性設定
export const novelAttributeCategories = pgTable("novel_attribute_categories", {
  id: varchar("id", { length: 100 }).primaryKey(),
  userAccountId: varchar("user_account_id", { length: 100 }).notNull(),
  parentId: varchar("parent_id", { length: 100 }),
  name: varchar("name", { length: 255 }),
  nameProposals: varchar("name_proposals", { length: 255 }).array().notNull(),
  description: text("description"),
  descriptionProposals: text("description_proposals").array().notNull(),
  sortOrder: integer("sort_order"),
});

export type NovelAttributeCategory =
  typeof novelAttributeCategories.$inferSelect;
