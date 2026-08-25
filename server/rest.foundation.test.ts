import { describe, expect, it, vi } from "vitest";
import { jwtVerify } from "jose";
import { requireRole } from "./routes/rest";
import { issueAccessToken } from "./middleware/auth";
import { validateUpload } from "./services/uploadPolicy";
import { getHealthStatus } from "./services/health";
import * as dbModule from "./db";
import { runtimeConfig } from "./config/runtime";

describe("role authorization foundation", () => {
  it("rejects a non-admin account at the server boundary", () => {
    const status = vi.fn().mockReturnThis(); const json = vi.fn(); const next = vi.fn();
    requireRole("admin")({ user: { accountType: "artisan" } } as never, { status, json } as never, next);
    expect(status).toHaveBeenCalledWith(403); expect(json).toHaveBeenCalledWith({ error: "Insufficient permissions" }); expect(next).not.toHaveBeenCalled();
  });
  it("allows an admin account through", () => { const next = vi.fn(); requireRole("admin")({ user: { accountType: "admin" } } as never, {} as never, next); expect(next).toHaveBeenCalledOnce(); });
});

describe("authentication and upload foundation", () => {
  it("issues a short-lived token with the account type claim", async () => {
    const token = await issueAccessToken({ id: 7, accountType: "artisan", role: "user" });
    const { payload } = await jwtVerify(token, new TextEncoder().encode(process.env.JWT_SECRET ?? "development-only-secret"));
    expect(payload.sub).toBe("7"); expect(payload.accountType).toBe("artisan"); expect(payload.exp).toBeTypeOf("number");
  });
  it("validates supported assets and returns an object-storage reference", () => {
    const ref = validateUpload({ filename: "basket.png", mimeType: "image/png", size: 1024, kind: "product" });
    expect(ref.key).toMatch(/^handicraft-uploads\/product\/.+\.png$/);
    expect(() => validateUpload({ filename: "script.svg", mimeType: "image/svg+xml", size: 10, kind: "branding" })).toThrow();
  });
});

describe("health and runtime configuration", () => {
  it("reports unavailable when the database is not configured", async () => {
    vi.spyOn(dbModule, "getDb").mockResolvedValueOnce(null);
    await expect(getHealthStatus()).resolves.toMatchObject({ ok: false, server: "up", database: "unavailable" });
  });
  it("uses explicit environment-driven upload and JWT settings", () => {
    expect(runtimeConfig.upload.maxBytes).toBeGreaterThan(0); expect(runtimeConfig.upload.allowedTypes).toContain("image/png");
    expect(typeof runtimeConfig.jwtSecretConfigured).toBe("boolean"); expect(Object.keys(runtimeConfig)).not.toContain("password");
  });
});
