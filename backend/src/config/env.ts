import { z } from "zod";

const envSchema = z.object({
  PORT: z.string().default("4000"),
  SUPABASE_URL: z.string().url(),
  SUPABASE_ANON_KEY: z.string().min(10),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(10),
  SUPABASE_STORAGE_BUCKET: z.string().default("products"),
});

export const env = envSchema.parse(process.env);
