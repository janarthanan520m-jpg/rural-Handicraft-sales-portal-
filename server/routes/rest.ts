import { Router, type Request, type RequestHandler, type Response } from "express";
import { and, eq } from "drizzle-orm";
import { getDb } from "../db";
import {
  addresses,
  artisanProfiles,
  cartItems,
  categories,
  orderItems,
  orders,
  productImages,
  products as productRows,
  notifications,
  users,
} from "../../drizzle/schema";
import { verifyPassword } from "../utils/password";
import { authenticateToken, issueAccessToken } from "../middleware/auth";
import { validateUpload, type UploadKind } from "../services/uploadPolicy";
import { getHealthStatus } from "../services/health";
import { storagePut } from "../storage";

export type AccountType = "customer" | "artisan" | "admin";
type RequestUser = { id: number; accountType?: AccountType; role?: string };

function currentUser(req: Express.Request) {
  return (req as unknown as { user?: RequestUser }).user;
}

export const requireAuth: RequestHandler = (req, res, next) => {
  if (!currentUser(req)) return res.status(401).json({ error: "Authentication required" });
  next();
};

export function requireRole(...allowed: AccountType[]): RequestHandler {
  return (req, res, next) => {
    const user = currentUser(req);
    const accountType = user?.accountType ?? (user?.role === "admin" ? "admin" : undefined);
    if (!accountType || !allowed.includes(accountType)) return res.status(403).json({ error: "Insufficient permissions" });
    next();
  };
}

function safeUser(user: typeof users.$inferSelect) {
  return { id: user.id, name: user.name, email: user.email, role: user.role, accountType: user.accountType, preferredLanguage: user.preferredLanguage, isActive: user.isActive };
}

async function productCatalog(db: NonNullable<Awaited<ReturnType<typeof getDb>>>) {
  const catalog = await db.select().from(productRows);
  const images = await db.select().from(productImages);
  const imageByProduct = new Map<number, (typeof images)[number]>();
  for (const image of images) if (!imageByProduct.has(image.productId)) imageByProduct.set(image.productId, image);
  return catalog.map((product) => ({ ...product, image: imageByProduct.get(product.id) ?? null }));
}

async function cartPayload(db: NonNullable<Awaited<ReturnType<typeof getDb>>>, userId: number) {
  const rows = await db.select().from(cartItems).where(eq(cartItems.userId, userId));
  const catalog = await productCatalog(db);
  const byId = new Map(catalog.map((product) => [product.id, product]));
  return rows.flatMap((row) => {
    const product = byId.get(row.productId);
    return product ? [{ id: row.id, quantity: row.quantity, product }] : [];
  });
}

async function resolveProduct(db: NonNullable<Awaited<ReturnType<typeof getDb>>>, input: { slug?: unknown; productId?: unknown }) {
  const slug = typeof input.slug === "string" ? input.slug : "";
  const productId = Number(input.productId);
  const rows = slug
    ? await db.select().from(productRows).where(eq(productRows.slug, slug)).limit(1)
    : Number.isInteger(productId) && productId > 0
      ? await db.select().from(productRows).where(eq(productRows.id, productId)).limit(1)
      : [];
  return rows[0];
}

function normalizeQuantity(value: unknown) {
  const quantity = Number(value);
  return Number.isInteger(quantity) ? Math.max(0, Math.min(quantity, 99)) : 0;
}

export const createRestRouter = () => {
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
    return res.json({ token, user: safeUser(user) });
  });

  router.get("/auth/me", requireAuth, async (req, res) => {
    const db = await getDb();
    const user = currentUser(req);
    if (!db || !user) return res.status(401).json({ error: "Authentication required" });
    const rows = await db.select().from(users).where(eq(users.id, user.id)).limit(1);
    return rows[0] ? res.json({ user: safeUser(rows[0]) }) : res.status(401).json({ error: "Account not found" });
  });

  router.get("/admin/secure", requireAuth, requireRole("admin"), (_req, res) => res.json({ ok: true, message: "Server-enforced admin access" }));

  async function saveProductImage(req: Request, res: Response, owner: "admin" | "artisan") {
    try {
      const user = currentUser(req);
      const productSlug = String(req.params.productSlug ?? "");
      const filename = typeof req.body?.filename === "string" ? req.body.filename : "";
      const mimeType = typeof req.body?.mimeType === "string" ? req.body.mimeType : "";
      const dataBase64 = typeof req.body?.dataBase64 === "string" ? req.body.dataBase64 : "";
      const altText = typeof req.body?.altText === "string" ? req.body.altText.slice(0, 255) : null;
      const data = Buffer.from(dataBase64, "base64");
      if (!user || !productSlug || !dataBase64 || data.length === 0) return res.status(400).json({ error: "Image bytes are required" });
      const upload = validateUpload({ filename, mimeType, size: data.length, kind: "product" });
      const db = await getDb();
      if (!db) return res.status(503).json({ error: "Database unavailable" });
      const profile = owner === "artisan" ? (await db.select().from(artisanProfiles).where(eq(artisanProfiles.userId, user.id)).limit(1))[0] : undefined;
      const product = (await db.select().from(productRows).where(eq(productRows.slug, productSlug)).limit(1))[0];
      if (!product || (owner === "artisan" && (!profile || product.artisanId !== profile.id))) return res.status(404).json({ error: "Product not found" });
      const stored = await storagePut(upload.key, data, upload.contentType);
      const inserted = await db.insert(productImages).values({ productId: product.id, fileKey: stored.key, fileUrl: stored.url, altText, sortOrder: 0 });
      return res.status(201).json({ id: Number(inserted[0]?.insertId ?? 0), productId: product.id, fileKey: stored.key, fileUrl: stored.url, altText });
    } catch (error) {
      return res.status(400).json({ error: error instanceof Error ? error.message : "Invalid product image" });
    }
  }

  router.post("/admin/products/:productSlug/image", requireAuth, requireRole("admin"), (req, res) => saveProductImage(req, res, "admin"));
  router.post("/artisan/products/:productSlug/image", requireAuth, requireRole("artisan"), (req, res) => saveProductImage(req, res, "artisan"));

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
    return res.json(await productCatalog(db));
  });

  router.get("/admin/products", requireAuth, requireRole("admin"), async (_req, res) => {
    const db = await getDb();
    if (!db) return res.status(503).json({ error: "Database unavailable" });
    return res.json(await productCatalog(db));
  });

  router.get("/admin/overview", requireAuth, requireRole("admin"), async (_req, res) => {
    const db = await getDb();
    if (!db) return res.status(503).json({ error: "Database unavailable" });
    const [allUsers, allProducts, allOrders] = await Promise.all([db.select().from(users), db.select().from(productRows), db.select().from(orders)]);
    const now = new Date();
    const dayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
    const revenue = (list: typeof allOrders) => list.filter((order) => order.status !== "cancelled" && order.status !== "refunded").reduce((sum, order) => sum + Number(order.total), 0);
    const todayOrders = allOrders.filter((order) => new Date(order.createdAt).getTime() >= dayStart);
    const monthOrders = allOrders.filter((order) => new Date(order.createdAt).getTime() >= monthStart);
    return res.json({ stats: { customers: allUsers.filter((user) => user.accountType === "customer").length, artisans: allUsers.filter((user) => user.accountType === "artisan").length, products: allProducts.length, orders: allOrders.length }, sales: { daily: { orders: todayOrders.length, total: revenue(todayOrders) }, monthly: { orders: monthOrders.length, total: revenue(monthOrders) } }, recentOrders: allOrders.slice(-8).reverse() });
  });

  router.get("/admin/users", requireAuth, requireRole("admin"), async (_req, res) => {
    const db = await getDb();
    if (!db) return res.status(503).json({ error: "Database unavailable" });
    return res.json((await db.select().from(users)).map(safeUser));
  });

  router.patch("/admin/users/:userId/status", requireAuth, requireRole("admin"), async (req, res) => {
    const userId = Number(req.params.userId);
    const db = await getDb();
    if (!db || !Number.isInteger(userId)) return res.status(400).json({ error: "Invalid user" });
    await db.update(users).set({ isActive: Boolean(req.body?.isActive) }).where(eq(users.id, userId));
    const updated = (await db.select().from(users).where(eq(users.id, userId)).limit(1))[0];
    return updated ? res.json(safeUser(updated)) : res.status(404).json({ error: "User not found" });
  });

  router.patch("/admin/orders/:orderId/status", requireAuth, requireRole("admin"), async (req, res) => {
    const orderId = Number(req.params.orderId);
    const status = String(req.body?.status ?? "");
    const allowed = ["pending", "confirmed", "packed", "shipped", "delivered", "cancelled", "refunded"];
    const db = await getDb();
    if (!db || !Number.isInteger(orderId) || !allowed.includes(status)) return res.status(400).json({ error: "Invalid order status" });
    await db.update(orders).set({ status: status as typeof orders.$inferInsert.status }).where(eq(orders.id, orderId));
    const updated = (await db.select().from(orders).where(eq(orders.id, orderId)).limit(1))[0];
    return updated ? res.json(updated) : res.status(404).json({ error: "Order not found" });
  });

  router.get("/artisan/dashboard", requireAuth, requireRole("artisan"), async (req, res) => {
    const db = await getDb();
    const user = currentUser(req);
    if (!db || !user) return res.status(401).json({ error: "Authentication required" });
    const profile = (await db.select().from(artisanProfiles).where(eq(artisanProfiles.userId, user.id)).limit(1))[0];
    if (!profile) return res.status(404).json({ error: "Artisan profile not found" });
    const rows = await db.select().from(productRows).where(eq(productRows.artisanId, profile.id));
    const images = await db.select().from(productImages);
    return res.json({ profile, products: rows.map((product) => ({ ...product, image: images.find((image) => image.productId === product.id) ?? null })) });
  });

  router.post("/artisan/products", requireAuth, requireRole("artisan"), async (req, res) => {
    const db = await getDb();
    const user = currentUser(req);
    const body = req.body ?? {};
    const nameEn = typeof body.nameEn === "string" ? body.nameEn.trim().slice(0, 180) : "";
    const descriptionEn = typeof body.descriptionEn === "string" ? body.descriptionEn.trim().slice(0, 2000) : "";
    const price = Number(body.price);
    const stockQuantity = Number(body.stockQuantity);
    if (!db || !user) return res.status(401).json({ error: "Authentication required" });
    if (!nameEn || !descriptionEn || !Number.isFinite(price) || price <= 0 || price > 800 || !Number.isInteger(stockQuantity) || stockQuantity < 0) return res.status(400).json({ error: "Product name, story, price up to ₹800, and stock are required" });
    const profile = (await db.select().from(artisanProfiles).where(eq(artisanProfiles.userId, user.id)).limit(1))[0];
    const category = (await db.select().from(categories).where(eq(categories.isActive, true)).limit(1))[0];
    if (!profile || !category) return res.status(400).json({ error: "Artisan profile or product category is unavailable" });
    const baseSlug = nameEn.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 160) || "handmade-product";
    const slug = `${baseSlug}-${Date.now().toString(36)}`;
    const inserted = await db.insert(productRows).values({ artisanId: profile.id, categoryId: category.id, nameEn, nameTa: typeof body.nameTa === "string" && body.nameTa.trim() ? body.nameTa.trim().slice(0, 180) : nameEn, slug, descriptionEn, descriptionTa: descriptionEn, price: price.toFixed(2), stockQuantity, isPublished: true });
    const product = (await db.select().from(productRows).where(eq(productRows.id, Number(inserted[0]?.insertId ?? 0))).limit(1))[0];
    return product ? res.status(201).json(product) : res.status(500).json({ error: "Product could not be created" });
  });

  router.patch("/artisan/products/:productSlug", requireAuth, requireRole("artisan"), async (req, res) => {
    const db = await getDb();
    const user = currentUser(req);
    const price = Number(req.body?.price);
    const stockQuantity = Number(req.body?.stockQuantity);
    if (!db || !user) return res.status(401).json({ error: "Authentication required" });
    if (!Number.isFinite(price) || price <= 0 || price > 800 || !Number.isInteger(stockQuantity) || stockQuantity < 0) return res.status(400).json({ error: "Enter a valid price up to ₹800 and stock quantity" });
    const profile = (await db.select().from(artisanProfiles).where(eq(artisanProfiles.userId, user.id)).limit(1))[0];
    const product = (await db.select().from(productRows).where(eq(productRows.slug, String(req.params.productSlug))).limit(1))[0];
    if (!profile || !product || product.artisanId !== profile.id) return res.status(404).json({ error: "Product not found" });
    await db.update(productRows).set({ price: price.toFixed(2), stockQuantity }).where(eq(productRows.id, product.id));
    const updated = (await db.select().from(productRows).where(eq(productRows.id, product.id)).limit(1))[0];
    return updated ? res.json(updated) : res.status(404).json({ error: "Product not found" });
  });

  router.get("/cart", requireAuth, requireRole("customer"), async (req, res) => {
    const db = await getDb();
    const user = currentUser(req);
    if (!db || !user) return res.status(401).json({ error: "Authentication required" });
    return res.json(await cartPayload(db, user.id));
  });

  router.post("/cart/sync", requireAuth, requireRole("customer"), async (req, res) => {
    const db = await getDb();
    const user = currentUser(req);
    if (!db || !user || !Array.isArray(req.body?.items)) return res.status(400).json({ error: "Cart items are required" });
    await db.delete(cartItems).where(eq(cartItems.userId, user.id));
    for (const item of req.body.items) {
      const product = await resolveProduct(db, item ?? {});
      const quantity = normalizeQuantity(item?.quantity);
      if (product && quantity > 0) await db.insert(cartItems).values({ userId: user.id, productId: product.id, quantity: Math.min(quantity, product.stockQuantity) });
    }
    return res.json(await cartPayload(db, user.id));
  });

  router.post("/cart/items", requireAuth, requireRole("customer"), async (req, res) => {
    const db = await getDb();
    const user = currentUser(req);
    if (!db || !user) return res.status(401).json({ error: "Authentication required" });
    const product = await resolveProduct(db, req.body ?? {});
    const quantity = normalizeQuantity(req.body?.quantity ?? 1);
    if (!product || quantity < 1) return res.status(400).json({ error: "Product and quantity are required" });
    const existing = (await db.select().from(cartItems).where(and(eq(cartItems.userId, user.id), eq(cartItems.productId, product.id))).limit(1))[0];
    if (existing) await db.update(cartItems).set({ quantity: Math.min(product.stockQuantity, existing.quantity + quantity) }).where(eq(cartItems.id, existing.id));
    else await db.insert(cartItems).values({ userId: user.id, productId: product.id, quantity: Math.min(product.stockQuantity, quantity) });
    return res.status(201).json(await cartPayload(db, user.id));
  });

  router.patch("/cart/items/:itemId", requireAuth, requireRole("customer"), async (req, res) => {
    const db = await getDb();
    const user = currentUser(req);
    const itemId = Number(req.params.itemId);
    const quantity = normalizeQuantity(req.body?.quantity);
    if (!db || !user || !Number.isInteger(itemId) || quantity < 1) return res.status(400).json({ error: "Invalid cart item" });
    await db.update(cartItems).set({ quantity }).where(and(eq(cartItems.id, itemId), eq(cartItems.userId, user.id)));
    return res.json(await cartPayload(db, user.id));
  });

  router.delete("/cart/items/:itemId", requireAuth, requireRole("customer"), async (req, res) => {
    const db = await getDb();
    const user = currentUser(req);
    const itemId = Number(req.params.itemId);
    if (!db || !user || !Number.isInteger(itemId)) return res.status(400).json({ error: "Invalid cart item" });
    await db.delete(cartItems).where(and(eq(cartItems.id, itemId), eq(cartItems.userId, user.id)));
    return res.status(204).end();
  });

  router.get("/addresses", requireAuth, requireRole("customer"), async (req, res) => {
    const db = await getDb();
    const user = currentUser(req);
    if (!db || !user) return res.status(401).json({ error: "Authentication required" });
    return res.json(await db.select().from(addresses).where(eq(addresses.userId, user.id)));
  });

  router.post("/addresses", requireAuth, requireRole("customer"), async (req, res) => {
    const db = await getDb();
    const user = currentUser(req);
    const body = req.body ?? {};
    if (!db || !user || !body.recipientName || !body.phone || !body.addressLine1 || !body.city || !body.state || !body.postalCode) return res.status(400).json({ error: "Complete delivery details are required" });
    const existing = await db.select().from(addresses).where(eq(addresses.userId, user.id));
    const inserted = await db.insert(addresses).values({ userId: user.id, label: body.label || "Home", recipientName: String(body.recipientName), phone: String(body.phone), addressLine1: String(body.addressLine1), addressLine2: body.addressLine2 ? String(body.addressLine2) : null, city: String(body.city), state: String(body.state), postalCode: String(body.postalCode), country: "India", isDefault: existing.length === 0 });
    const created = (await db.select().from(addresses).where(eq(addresses.id, Number(inserted[0]?.insertId ?? 0))).limit(1))[0];
    return res.status(201).json(created);
  });

  router.get("/orders", requireAuth, async (req, res) => {
    const db = await getDb();
    const user = currentUser(req);
    if (!db || !user) return res.status(401).json({ error: "Authentication required" });
    const allOrders = user.accountType === "admin" ? await db.select().from(orders) : await db.select().from(orders).where(eq(orders.userId, user.id));
    const allItems = await db.select().from(orderItems);
    return res.json(allOrders.map((order) => ({ ...order, items: allItems.filter((item) => item.orderId === order.id && (user.accountType !== "artisan" || item.artisanId === user.id)) })));
  });

  router.post("/orders", requireAuth, requireRole("customer"), async (req, res) => {
    const db = await getDb();
    const user = currentUser(req);
    if (!db || !user) return res.status(401).json({ error: "Authentication required" });
    const addressId = Number(req.body?.addressId);
    const paymentMethod = req.body?.paymentMethod === "online" ? "online" : "cod";
    const address = (await db.select().from(addresses).where(and(eq(addresses.id, addressId), eq(addresses.userId, user.id))).limit(1))[0];
    const items = await cartPayload(db, user.id);
    if (!address || items.length === 0) return res.status(400).json({ error: "A delivery address and cart items are required" });
    const subtotal = items.reduce((sum, item) => sum + Number(item.product.price) * item.quantity, 0);
    const shippingFee = subtotal >= 2000 ? 0 : 120;
    const total = subtotal + shippingFee;
    const orderNumber = `RHC-${Date.now().toString(36).toUpperCase()}`;
    const inserted = await db.insert(orders).values({ userId: user.id, addressId: address.id, orderNumber, status: "pending", paymentMethod, subtotal: subtotal.toFixed(2), shippingFee: shippingFee.toFixed(2), total: total.toFixed(2) });
    const orderId = Number(inserted[0]?.insertId ?? 0);
    for (const item of items) await db.insert(orderItems).values({ orderId, productId: item.product.id, artisanId: item.product.artisanId, productName: item.product.nameEn, unitPrice: String(item.product.price), quantity: item.quantity });
    const notifiedArtisans = new Set<number>();
    for (const item of items) {
      const profile = (await db.select().from(artisanProfiles).where(eq(artisanProfiles.id, item.product.artisanId)).limit(1))[0];
      if (profile && !notifiedArtisans.has(profile.userId)) {
        notifiedArtisans.add(profile.userId);
        await db.insert(notifications).values({ userId: profile.userId, type: "new_order", titleKey: "notifications.newOrder.title", bodyKey: "notifications.newOrder.body", dataJson: JSON.stringify({ orderId, orderNumber, total, productName: item.product.nameEn }) });
      }
    }
    await db.delete(cartItems).where(eq(cartItems.userId, user.id));
    return res.status(201).json({ id: orderId, orderNumber, status: "pending", subtotal, shippingFee, total });
  });

  router.get("/notifications", requireAuth, async (req, res) => {
    const db = await getDb();
    const user = currentUser(req);
    if (!db || !user) return res.status(401).json({ error: "Authentication required" });
    const rows = await db.select().from(notifications).where(eq(notifications.userId, user.id));
    return res.json(rows.slice(-30).reverse());
  });

  router.patch("/notifications/:notificationId/read", requireAuth, async (req, res) => {
    const db = await getDb();
    const user = currentUser(req);
    const notificationId = Number(req.params.notificationId);
    if (!db || !user || !Number.isInteger(notificationId)) return res.status(400).json({ error: "Invalid notification" });
    await db.update(notifications).set({ readAt: new Date() }).where(and(eq(notifications.id, notificationId), eq(notifications.userId, user.id)));
    return res.status(204).end();
  });

  router.get("/health", async (_req, res) => {
    const health = await getHealthStatus();
    return res.status(health.ok ? 200 : 503).json(health);
  });

  const foundationResources = ["categories", "wishlist", "payments", "refunds", "reviews", "messages", "notifications"];
  for (const resource of foundationResources) router.get(`/${resource}`, (_req, res) => res.status(501).json({ resource, status: "foundation-ready", message: "Business operations are scheduled for a later module." }));
  return router;
};

export const createRouter = createRestRouter;
