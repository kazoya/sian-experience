import { z } from "zod";

/** `.env` files often set optional keys to "" — treat as unset. */
function emptyToUndefined(value: unknown): unknown {
  if (value === undefined || value === null) return undefined;
  if (typeof value === "string" && value.trim() === "") return undefined;
  return value;
}

const optionalUrl = z.preprocess(
  emptyToUndefined,
  z.string().url().optional(),
);

const optionalSecretMin16 = z.preprocess(
  emptyToUndefined,
  z.string().min(16).optional(),
);

const optionalSecretMin32 = z.preprocess(
  emptyToUndefined,
  z.string().min(32).optional(),
);

const envSchema = z.object({
  DATABASE_URL: optionalUrl,
  AUTH_SECRET: optionalSecretMin32,
  AUTH_GOOGLE_ID: z.preprocess(emptyToUndefined, z.string().optional()),
  AUTH_GOOGLE_SECRET: z.preprocess(emptyToUndefined, z.string().optional()),
  NEXTAUTH_URL: optionalUrl,
  SIAN_APP_URL: optionalUrl,
  GOOGLE_FORMS_WEBHOOK_SECRET: optionalSecretMin16,
  SIAN_WHATSAPP_NUMBER: z.preprocess(emptyToUndefined, z.string().optional()),
  SIAN_DEMO_MODE: z
    .enum(["true", "false"])
    .optional()
    .transform((v) => v === "true"),
  AI_ANALYSIS_ENABLED: z
    .enum(["true", "false"])
    .optional()
    .transform((v) => v === "true"),
});

export type AppEnv = z.infer<typeof envSchema>;

let cached: AppEnv | null = null;

export function getEnv(): AppEnv {
  if (!cached) {
    cached = envSchema.parse(process.env);
  }
  return cached;
}

export function isDatabaseConfigured(): boolean {
  const url = process.env.DATABASE_URL?.trim();
  return Boolean(url);
}

export function isGoogleAuthConfigured(): boolean {
  const id = process.env.AUTH_GOOGLE_ID?.trim();
  const secret = process.env.AUTH_GOOGLE_SECRET?.trim();
  const authSecret = process.env.AUTH_SECRET?.trim();
  return Boolean(id && secret && authSecret && authSecret.length >= 32);
}

export function getAppBaseUrl(): string {
  const fromEnv = getEnv().SIAN_APP_URL ?? getEnv().NEXTAUTH_URL;
  if (fromEnv) return fromEnv;
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "http://localhost:3000";
}