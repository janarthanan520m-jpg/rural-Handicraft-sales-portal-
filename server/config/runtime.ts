const csv = (value: string | undefined, fallback: string) => (value ?? fallback).split(",").map((item) => item.trim()).filter(Boolean);

export const runtimeConfig = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  port: Number(process.env.PORT ?? 3000),
  databaseUrl: process.env.DATABASE_URL,
  jwtSecretConfigured: Boolean(process.env.JWT_SECRET),
  upload: {
    maxBytes: Number(process.env.UPLOAD_MAX_BYTES ?? 5 * 1024 * 1024),
    allowedTypes: csv(process.env.UPLOAD_ALLOWED_TYPES, "image/jpeg,image/png,image/webp"),
    prefix: process.env.UPLOAD_PREFIX ?? "handicraft-uploads",
  },
} as const;

export function assertProductionConfiguration() {
  if (runtimeConfig.nodeEnv === "production" && !runtimeConfig.jwtSecretConfigured) {
    throw new Error("JWT_SECRET must be configured in production");
  }
}
