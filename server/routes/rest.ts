import { Router, type RequestHandler } from "express";
import { getDb } from "../db";
import { and, eq } from "drizzle-orm";
import { productImages, products as productRows, users } from "../../drizzle/schema";
import { verifyPassword } from "../utils/password";
import { authenticateToken, issueAccessToken } from "../middleware/auth";
import { validateUpload, type UploadKind } from "../services/uploadPolicy";
import { getHealthStatus } from "../services/health";
import { runtimeConfig } from "../config/runtime";
import { storagePut } from "../storage";

export type AccountType = "customer" | "artisan" | "admin";

export const requireAuth: RequestHandler = (req, res, next) => {
  const user = (req as unknown as { user?: { id: number; accountType?: AccountType; role?: string } }).user;
  if (!user) return res.status(401).json({ error: "Authentication required" });
  next();
};

export function requireRole(...allowed: AccountType[]): RequestHandler {
  return (req, res, next) => {
    const user = (req as unknown as { user?: { accountType?: AccountType; role?: string } }).user;
    const accountType = user?.accountType ?? (user?.role === "admin" ? "admin" : undefined);
    if (!accountType || !allowed.includes(accountType)) return res.status(403).json({ error: "Insufficient permissions" });
    next();
  };
}

export function createRestRouter() {
  const router = Router();
  router.use(authenticateToken);
  router.post("/auth/login", async (req, res) => {
    const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const password = typeof req.body?.password === "string" ? req.body.password : "";
    if (!email || !password) return res.status(400).json({ error: "Email and password are required" });
    const db = await getDb();
    const rows = db ? await db.select().from(users).where(eq(users.email, email)).limit(1) : [];
    const user = rows[0];
    if (!user?.passwordHash || !user.isActive || !(await verifyPassword(password, user.passwordHash))) return res.status(401).json({ error: "Invalid credentials" });
    const token = await issueAccessToken({ id: user.id, accountType: user.accountType, role: user.role });
    return res.json({ token, user: { id: user.id, name: user.name, accountType: user.accountType, preferredLanguage: user.preferredLanguage } });
  });
  router.get("/admin/secure", requireAuth, requireRole("admin"), (_req, res) => res.json({ ok: true, message: "Server-enforced admin access" }));
  router.post("/admin/products/:productSlug/image", requireAuth, requireRole("admin"), async (req, res) => {
    try {
      const productSlug = String(req.params.productSlug ?? "");
      const filename = typeof req.body?.filename === "string" ? req.body.filename : "";
      const mimeType = typeof req.body?.mimeType === "string" ? req.body.mimeType : "";
      const dataBase64 = typeof req.body?.dataBase64 === "string" ? req.body.dataBase64 : "";
      const altText = typeof req.body?.altText === "string" ? req.body.altText.slice(0, 255) : null;
      const data = Buffer.from(dataBase64, "base64");
      if (!productSlug || !dataBase64 || data.length === 0) return res.status(400).json({ error: "Image bytes are required" });
      const upload = validateUpload({ filename, mimeType, size: data.length, kind: "product" });
      const stored = await storagePut(upload.key, data, upload.contentType);
      const db = await getDb();
      if (!db) return res.status(503).json({ error: "Database unavailable" });
      const product = (await db.select({ id: productRows.id }).from(productRows).where(eq(productRows.slug, productSlug)).limit(1))[0];
      if (!product) return res.status(404).json({ error: "Product not found" });
      const inserted = await db.insert(productImages).values({ productId: product.id, fileKey: stored.key, fileUrl: stored.url, altText, sortOrder: 0 });
      return res.status(201).json({ id: Number(inserted[0]?.insertId ?? 0), productId: product.id, fileKey: stored.key, fileUrl: stored.url, altText });
    } catch (error) {
      return res.status(400).json({ error: error instanceof Error ? error.message : "Invalid product image" });
    }
  });
  router.delete("/admin/products/:productSlug/image/:imageId", requireAuth, requireRole("admin"), async (req, res) => {
    const productSlug = String(req.params.productSlug ?? "");
    const imageId = Number(req.params.imageId);
    if (!productSlug || !Number.isInteger(imageId) || imageId < 1) return res.status(400).json({ error: "Invalid image reference" });
    const db = await getDb();
    if (!db) return res.status(503).json({ error: "Database unavailable" });
    const product = (await db.select({ id: productRows.id }).from(productRows).where(eq(productRows.slug, productSlug)).limit(1))[0];
    if (!product) return res.status(404).json({ error: "Product not found" });
    await db.delete(productImages).where(and(eq(productImages.id, imageId), eq(productImages.productId, product.id)));
    return res.status(204).end();
  });
  router.post("/uploads/prepare", requireAuth, (req, res) => {
    try {
      const kind = req.body?.kind as UploadKind;
      if (!["product", "artisan", "branding"].includes(kind)) return res.status(400).json({ error: "Invalid upload kind" });
      const reference = validateUpload({ filename: String(req.body.filename ?? ""), mimeType: String(req.body.mimeType ?? ""), size: Number(req.body.size ?? 0), kind });
      return res.status(201).json({ reference, storage: "object-storage", note: "Upload bytes through the configured storage adapter; MySQL stores this reference only." });
    } catch (error) {
      return res.status(400).json({ error: error instanceof Error ? error.message : "Invalid upload" });
    }
  });
  router.get("/products/catalog", async (_req, res) => {
    const db = await getDb();
    if (!db) return res.status(503).json({ error: "Database unavailable" });
    const catalog = await db.select().from(productRows);
    const images = await db.select().from(productImages);
    const imageByProduct = new Map<number, (typeof images)[number]>();
    for (const image of images) if (!imageByProduct.has(image.productId)) imageByProduct.set(image.productId, image);
    return res.json(catalog.map((product) => ({ ...product, image: imageByProduct.get(product.id) ?? null })));
  });
  router.get("/admin/products", requireAuth, requireRole("admin"), async (_req, res) => {
    const db = await getDb();
    if (!db) return res.status(503).json({ error: "Database unavailable" });
    const catalog = await db.select().from(productRows);
    const images = await db.select().from(productImages);
    const imageByProduct = new Map<number, (typeof images)[number]>();
    for (const image of images) if (!imageByProduct.has(image.productId)) imageByProduct.set(image.productId, image);
    return res.json(catalog.map((product) => ({ ...product, image: imageByProduct.get(product.id) ?? null })));
  });
  router.get("/health", async (_req, res) => {
    const health = await getHealthStatus();
    return res.status(health.ok ? 200 : 503).json(health);
  });

  const foundationResources = ["auth", "products", "categories", "cart", "wishlist", "orders", "payments", "refunds", "reviews", "messages", "notifications", "artisans", "admin"];
  for (const resource of foundationResources) {
    router.get(`/${resource}`, (_req, res) => res.status(501).json({ resource, status: "foundation-ready", message: "Business operations are scheduled for a later module." }));
  }
  return router;
}
