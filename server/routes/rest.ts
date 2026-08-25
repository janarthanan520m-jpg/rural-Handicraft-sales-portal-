import { Router, type RequestHandler } from "express";
import { getDb } from "../db";
import { eq } from "drizzle-orm";
import { users } from "../../drizzle/schema";
import { verifyPassword } from "../utils/password";
import { authenticateToken, issueAccessToken } from "../middleware/auth";
import { validateUpload, type UploadKind } from "../services/uploadPolicy";
import { getHealthStatus } from "../services/health";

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
