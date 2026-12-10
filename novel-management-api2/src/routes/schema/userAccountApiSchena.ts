import z from "zod";

export const GoogleAuthCodeRequest = z.object({
  authCode: z.string(),
});

export const UserAccountResponseSchema = z.object({
  token: z.string(),
  id: z.string(),
  name: z.string(),
  imageUrl: z.string().optional(),
  apiToken: z.string().optional(),
});

export const UserAccountInfoResponseSchema = z.object({
  id: z.string(),
  name: z.string(),
  imageUrl: z.string().nullable(),
  apiToken: z.string().nullable(),
});
