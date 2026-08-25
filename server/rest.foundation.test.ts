import { describe, expect, it, vi } from "vitest";
import { jwtVerify } from "jose";
import { requireAuth, requireRole } from "./routes/rest";
import { authenticateToken, issueAccessToken, assertAuthConfiguration } from "./middleware/auth";
import { validateUpload } from "./services/uploadPolicy";
import { getHealthStatus } from "./services/health";
import * as dbModule from "./db";
import { runtimeConfig, assertProductionConfiguration } from "./config/runtime";

describe("role authorization foundation", () => {
  it("rejects an unauthenticated request", () => { const status = vi.fn().mockReturnThis(); const json = vi.fn(); requireAuth({} as never, { status, json } as never, vi.fn()); expect(status).toHaveBeenCalledWith(401); });
  it("rejects a non-admin account at the server boundary", () => { const status = vi.fn().mockReturnThis(); const json = vi.fn(); const next = vi.fn(); requireRole("admin")({ user: { accountType: "artisan" } } as never, { status, json } as never, next); expect(status).toHaveBeenCalledWith(403); expect(next).not.toHaveBeenCalled(); });
  it("allows an admin account through", () => { const next = vi.fn(); requireRole("admin")({ user: { accountType: "admin" } } as never, {} as never, next); expect(next).toHaveBeenCalledOnce(); });
});

describe("authentication and upload foundation", () => {
  it("issues and authenticates short-lived tokens for customer, artisan, and admin account types", async () => {
    for (const accountType of ["customer", "artisan", "admin"] as const) {
      const token = await issueAccessToken({ id: 7, accountType, role: accountType === "admin" ? "admin" : "user" });
      const request = { headers: { authorization: `Bearer ${token}` }, header(name: string) { return name.toLowerCase() === "authorization" ? this.headers.authorization : undefined; } };
      const next = vi.fn();
      await authenticateToken(request as never, {} as never, next);
      expect((request as never as { user?: { accountType: string } }).user?.accountType).toBe(accountType);
    }
  });
  it("issues a token with a verifiable account claim", async () => { const token = await issueAccessToken({ id: 7, accountType: "artisan", role: "user" }); const { payload } = await jwtVerify(token, new TextEncoder().encode(process.env.JWT_SECRET ?? "development-only-secret")); expect(payload.sub).toBe("7"); expect(payload.accountType).toBe("artisan"); });
  it("validates supported assets and returns an object-storage reference", () => { const ref = validateUpload({ filename: "basket.png", mimeType: "image/png", size: 1024, kind: "product" }); expect(ref.key).toMatch(/^handicraft-uploads\/product\/.+\.png$/); expect(() => validateUpload({ filename: "script.svg", mimeType: "image/svg+xml", size: 10, kind: "branding" })).toThrow(); });
});

describe("health and runtime configuration", () => {
  it("reports unavailable when the database is not configured", async () => { vi.spyOn(dbModule, "getDb").mockResolvedValueOnce(null); await expect(getHealthStatus()).resolves.toMatchObject({ ok: false, server: "up", database: "unavailable" }); });
  it("reports connected when the database query succeeds", async () => { vi.spyOn(dbModule, "getDb").mockResolvedValueOnce({ execute: vi.fn().mockResolvedValue([]) } as never); await expect(getHealthStatus()).resolves.toMatchObject({ ok: true, server: "up", database: "connected" }); });
  it("reports an error when the database query throws", async () => { vi.spyOn(dbModule, "getDb").mockResolvedValueOnce({ execute: vi.fn().mockRejectedValue(new Error("offline")) } as never); await expect(getHealthStatus()).resolves.toMatchObject({ ok: false, server: "up", database: "error" }); });
  it("executes runtime assertions and keeps credentials out of config shape", () => { expect(() => assertProductionConfiguration()).not.toThrow(); expect(() => assertAuthConfiguration()).not.toThrow(); expect(runtimeConfig.upload.maxBytes).toBeGreaterThan(0); expect(Object.keys(runtimeConfig)).not.toContain("password"); });
});
