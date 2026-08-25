import path from "node:path";
import { randomUUID } from "node:crypto";
import { runtimeConfig } from "../config/runtime";

export type UploadKind = "product" | "artisan" | "branding";

export function validateUpload(input: { filename: string; mimeType: string; size: number; kind: UploadKind }) {
  if (input.size <= 0 || input.size > runtimeConfig.upload.maxBytes) throw new Error("Upload exceeds the configured size limit");
  if (!runtimeConfig.upload.allowedTypes.includes(input.mimeType)) throw new Error("Unsupported upload type");
  const extension = path.extname(input.filename).toLowerCase();
  if (!extension || !/^\.(jpe?g|png|webp)$/.test(extension)) throw new Error("Unsupported upload extension");
  return { key: `${runtimeConfig.upload.prefix}/${input.kind}/${randomUUID()}${extension}`, contentType: input.mimeType };
}
