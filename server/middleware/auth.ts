import type { RequestHandler } from "express";
import { jwtVerify, SignJWT } from "jose";
import { runtimeConfig } from "../config/runtime";
import type { AccountType } from "../routes/rest";

const secret = () => new TextEncoder().encode(process.env.JWT_SECRET ?? "development-only-secret");

export async function issueAccessToken(user: { id: number; accountType: AccountType; role: string }) {
  return new SignJWT({ accountType: user.accountType, role: user.role }).setProtectedHeader({ alg: "HS256" }).setSubject(String(user.id)).setIssuedAt().setExpirationTime("2h").sign(secret());
}

export const authenticateToken: RequestHandler = async (req, _res, next) => {
  const header = req.header("authorization");
  if (!header?.startsWith("Bearer ")) return next();
  try {
    const { payload } = await jwtVerify(header.slice(7), secret());
    (req as unknown as { user?: unknown }).user = { id: Number(payload.sub), accountType: payload.accountType as AccountType, role: String(payload.role), tokenVersion: 1 };
  } catch {
    // Invalid tokens are treated as unauthenticated; protected routes return 401.
  }
  next();
};

export function assertAuthConfiguration() {
  if (runtimeConfig.nodeEnv === "production" && !process.env.JWT_SECRET) throw new Error("JWT_SECRET is required for password authentication");
}
