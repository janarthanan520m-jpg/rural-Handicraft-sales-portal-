import { getDb } from "../db";

export async function getHealthStatus() {
  try {
    const db = await getDb();
    if (!db) return { ok: false as const, server: "up" as const, database: "unavailable" as const };
    await db.execute("SELECT 1");
    return { ok: true as const, server: "up" as const, database: "connected" as const, timestamp: new Date().toISOString() };
  } catch {
    return { ok: false as const, server: "up" as const, database: "error" as const };
  }
}
