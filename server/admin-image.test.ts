import { describe, expect, it, vi } from "vitest";
import { requireAuth, requireRole } from "./routes/rest";
import { validateUpload } from "./services/uploadPolicy";

describe("admin product image boundaries", () => {
  it("rejects anonymous image-management requests", () => {
    const status = vi.fn().mockReturnThis();
    requireAuth({} as never, { status, json: vi.fn() } as never, vi.fn());
    expect(status).toHaveBeenCalledWith(401);
  });

  it("rejects non-admin image-management requests", () => {
    const status = vi.fn().mockReturnThis();
    const next = vi.fn();
    requireRole("admin")({ user: { accountType: "artisan" } } as never, { status, json: vi.fn() } as never, next);
    expect(status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  it("accepts supported product images and rejects unsafe formats", () => {
    expect(validateUpload({ filename: "basket.webp", mimeType: "image/webp", size: 2048, kind: "product" }).contentType).toBe("image/webp");
    expect(() => validateUpload({ filename: "payload.svg", mimeType: "image/svg+xml", size: 2048, kind: "product" })).toThrow("Unsupported upload type");
  });
});
