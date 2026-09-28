import express from "express";
import request from "supertest";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createRestRouter } from "./routes/rest";
import { issueAccessToken } from "./middleware/auth";
import * as dbModule from "./db";
import * as storageModule from "./storage";

vi.mock("./storage", () => ({ storagePut: vi.fn() }));

afterEach(() => vi.restoreAllMocks());

const body = { filename: "basket.webp", mimeType: "image/webp", dataBase64: Buffer.from("image-bytes").toString("base64"), altText: "Basket" };
const app = () => { const instance = express(); instance.use(express.json()); instance.use(createRestRouter()); return instance; };

function dbWithProduct(product: { id: number } | null = { id: 42 }) {
  return {
    select: vi.fn(() => ({ from: vi.fn(() => ({ where: vi.fn(() => ({ limit: vi.fn(async () => product ? [product] : []) })) })) })),
    insert: vi.fn(() => ({ values: vi.fn(async () => [{ insertId: 11 }]) })),
    delete: vi.fn(() => ({ where: vi.fn(async () => undefined) })),
  };
}

describe("admin product image routes", () => {
  it("rejects an anonymous upload before touching storage", async () => {
    const response = await request(app()).post("/admin/products/db-basket/image").send(body);
    expect(response.status).toBe(401);
    expect(storageModule.storagePut).not.toHaveBeenCalled();
  });

  it("rejects a non-admin upload", async () => {
    const token = await issueAccessToken({ id: 7, accountType: "artisan", role: "user" });
    const response = await request(app()).post("/admin/products/db-basket/image").set("Authorization", `Bearer ${token}`).send(body);
    expect(response.status).toBe(403);
  });

  it("returns not found for an unknown product slug", async () => {
    vi.spyOn(dbModule, "getDb").mockResolvedValue(dbWithProduct(null) as never);
    vi.mocked(storageModule.storagePut).mockResolvedValue({ key: "handicraft-uploads/product/test.webp", url: "/manus-storage/test.webp" });
    const token = await issueAccessToken({ id: 1, accountType: "admin", role: "admin" });
    const response = await request(app()).post("/admin/products/missing/image").set("Authorization", `Bearer ${token}`).send(body);
    expect(response.status).toBe(404);
  });

  it("uploads and persists an image reference for a verified product", async () => {
    vi.spyOn(dbModule, "getDb").mockResolvedValue(dbWithProduct({ id: 42 }) as never);
    vi.mocked(storageModule.storagePut).mockResolvedValue({ key: "handicraft-uploads/product/test.webp", url: "/manus-storage/test.webp" });
    const token = await issueAccessToken({ id: 1, accountType: "admin", role: "admin" });
    const response = await request(app()).post("/admin/products/db-basket/image").set("Authorization", `Bearer ${token}`).send(body);
    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({ id: 11, productId: 42, fileUrl: "/manus-storage/test.webp" });
    expect(storageModule.storagePut).toHaveBeenCalledOnce();
  });

  it("deletes an image reference for a verified product", async () => {
    const fakeDb = dbWithProduct({ id: 42 });
    vi.spyOn(dbModule, "getDb").mockResolvedValue(fakeDb as never);
    const token = await issueAccessToken({ id: 1, accountType: "admin", role: "admin" });
    const response = await request(app()).delete("/admin/products/db-basket/image/11").set("Authorization", `Bearer ${token}`);
    expect(response.status).toBe(204);
    expect(fakeDb.delete).toHaveBeenCalledOnce();
  });
});

describe("role workspace boundaries", () => {
  it("protects admin reports from anonymous and artisan sessions", async () => {
    const anonymous = await request(app()).get("/admin/overview");
    expect(anonymous.status).toBe(401);
    const artisanToken = await issueAccessToken({ id: 7, accountType: "artisan", role: "user" });
    const artisan = await request(app()).get("/admin/overview").set("Authorization", `Bearer ${artisanToken}`);
    expect(artisan.status).toBe(403);
  });

  it("protects customer commerce endpoints from anonymous sessions", async () => {
    expect((await request(app()).get("/cart")).status).toBe(401);
    expect((await request(app()).get("/orders")).status).toBe(401);
    expect((await request(app()).post("/orders").send({ addressId: 1 })).status).toBe(401);
    expect((await request(app()).get("/notifications")).status).toBe(401);
  });

  it("allows an artisan token to reach the artisan workspace boundary only", async () => {
    const token = await issueAccessToken({ id: 7, accountType: "artisan", role: "user" });
    const response = await request(app()).get("/artisan/dashboard").set("Authorization", `Bearer ${token}`);
    expect([404, 503]).toContain(response.status);
  });

  it("requires authentication before creating an artisan product", async () => {
    const response = await request(app()).post("/artisan/products").send({ nameEn: "Test", descriptionEn: "Test", price: 1, stockQuantity: 1 });
    expect(response.status).toBe(401);
  });
});
