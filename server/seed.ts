import "dotenv/config";
import { eq } from "drizzle-orm";
import { getDb } from "./db";
import { artisanProfiles, categories, products, users } from "../drizzle/schema";
import { hashPassword } from "./utils/password";

async function seed() {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_URL is required to seed the database");
  const demoPassword = await hashPassword("DemoOnly-ChangeMe-123");
  const [admin] = await db.insert(users).values({ openId: "demo-admin", name: "Demo Admin (remove before production)", email: "demo-admin@example.invalid", passwordHash: demoPassword, loginMethod: "password", role: "admin", accountType: "admin", preferredLanguage: "en" }).onDuplicateKeyUpdate({ set: { name: "Demo Admin (remove before production)" } });
  const [artisan] = await db.insert(users).values({ openId: "demo-artisan", name: "Demo Artisan (remove before production)", email: "demo-artisan@example.invalid", passwordHash: demoPassword, loginMethod: "password", role: "user", accountType: "artisan", preferredLanguage: "ta" }).onDuplicateKeyUpdate({ set: { name: "Demo Artisan (remove before production)" } });
  const [customer] = await db.insert(users).values({ openId: "demo-customer", name: "Demo Customer (remove before production)", email: "demo-customer@example.invalid", passwordHash: demoPassword, loginMethod: "password", role: "user", accountType: "customer", preferredLanguage: "en" }).onDuplicateKeyUpdate({ set: { name: "Demo Customer (remove before production)" } });
  void admin; void customer;
  const existingArtisan = await db.select().from(artisanProfiles).where(eq(artisanProfiles.userId, artisan.insertId)).limit(1);
  const artisanId = existingArtisan[0]?.id ?? (await db.insert(artisanProfiles).values({ userId: artisan.insertId, displayName: "Demo Artisan Studio", bio: "Development-only sample profile.", craftTradition: "Palm-leaf weaving", location: "Tamil Nadu", isVerified: false }))[0].insertId;
  const existingCategory = await db.select().from(categories).where(eq(categories.slug, "woven-home")).limit(1);
  const categoryId = existingCategory[0]?.id ?? (await db.insert(categories).values({ nameEn: "Woven Home", nameTa: "நெய்த வீடு", slug: "woven-home", description: "Development-only sample category." }))[0].insertId;
  const existingProduct = await db.select().from(products).where(eq(products.slug, "demo-palm-leaf-basket")).limit(1);
  if (!existingProduct[0]) await db.insert(products).values({ artisanId, categoryId, nameEn: "Demo Palm-leaf Basket", nameTa: "மாதிரி பனை ஓலை கூடை", slug: "demo-palm-leaf-basket", descriptionEn: "Development-only sample product.", descriptionTa: "வளர்ச்சிக்கான மாதிரி பொருள்.", price: "1250.00", stockQuantity: 8, isPublished: true });
  console.log("Development seed complete. Demo password: DemoOnly-ChangeMe-123. Remove demo rows before production.");
}

seed().catch((error) => { console.error(error); process.exitCode = 1; });
