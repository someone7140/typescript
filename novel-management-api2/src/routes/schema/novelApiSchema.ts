import z from "zod";

export const NovelCreateRequestSchema = z.object({
  title: z.string(),
  description: z.string().nullable(),
});

export const NovelGetRequestParamsSchema = z.object({
  id: z.string(),
});

export const NovelResponseSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string().nullable(),
  createdAt: z.date(),
});

export const NovelListResponseSchema = z.object({
  novels: z.array(NovelResponseSchema),
});

export const NovelUpdateRequestSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string().nullable(),
});

export const NovelDeleteRequestSchema = z.object({
  id: z.string(),
});
