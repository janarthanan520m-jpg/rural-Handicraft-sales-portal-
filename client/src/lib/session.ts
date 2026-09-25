export type AccountType = "customer" | "artisan" | "admin";

export type SessionUser = {
  id: number;
  name?: string | null;
  email?: string | null;
  role?: string;
  accountType: AccountType;
  preferredLanguage?: "en" | "ta";
  isActive?: boolean;
};

export type Session = { token: string; user: SessionUser };

const SESSION_KEY = "rural-portal-session";
const LEGACY_ADMIN_KEY = "rural-admin-token";
const CART_KEY = "rural-portal-cart";
const SAVED_KEY = "rural-portal-saved";
const LANGUAGE_KEY = "rural-portal-language";

export type LocalCartItem = { slug: string; quantity: number };

export function getLocalCart(): LocalCartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed = JSON.parse(localStorage.getItem(CART_KEY) || "[]") as LocalCartItem[];
    return Array.isArray(parsed) ? parsed.filter((item) => item?.slug && item.quantity > 0) : [];
  } catch {
    return [];
  }
}

export function setLocalCart(items: LocalCartItem[]) {
  if (typeof window !== "undefined") localStorage.setItem(CART_KEY, JSON.stringify(items));
}

export function addToLocalCart(slug: string, quantity = 1) {
  const items = getLocalCart();
  const existing = items.find((item) => item.slug === slug);
  if (existing) existing.quantity += quantity;
  else items.push({ slug, quantity });
  setLocalCart(items);
  return items;
}

export function getSavedPieces(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed = JSON.parse(localStorage.getItem(SAVED_KEY) || "[]") as unknown;
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

export function toggleSavedPiece(slug: string) {
  const saved = getSavedPieces();
  const next = saved.includes(slug) ? saved.filter((item) => item !== slug) : [...saved, slug];
  if (typeof window !== "undefined") localStorage.setItem(SAVED_KEY, JSON.stringify(next));
  return next;
}

export function getPortalLanguage(): "en" | "ta" {
  if (typeof window === "undefined") return "en";
  return localStorage.getItem(LANGUAGE_KEY) === "ta" ? "ta" : "en";
}

export function togglePortalLanguage() {
  const next = getPortalLanguage() === "en" ? "ta" : "en";
  if (typeof window !== "undefined") localStorage.setItem(LANGUAGE_KEY, next);
  return next;
}

export function getSession(): Session | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Session;
    return parsed?.token && parsed?.user ? parsed : null;
  } catch {
    return null;
  }
}

export function setSession(session: Session) {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  if (session.user.accountType === "admin") sessionStorage.setItem(LEGACY_ADMIN_KEY, session.token);
}

export function clearSession() {
  if (typeof window === "undefined") return;
  sessionStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(LEGACY_ADMIN_KEY);
}

export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const session = getSession();
  const headers = new Headers(init.headers);
  headers.set("Content-Type", "application/json");
  if (session?.token) headers.set("Authorization", `Bearer ${session.token}`);
  const response = await fetch(path, { ...init, headers });
  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const body = (await response.json()) as { error?: string };
      message = body.error || message;
    } catch {
      // Keep the useful HTTP status when the server returned no JSON body.
    }
    throw new Error(message);
  }
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export async function signIn(email: string, password: string): Promise<Session> {
  const response = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const body = (await response.json().catch(() => ({}))) as { error?: string; token?: string; user?: SessionUser };
  if (!response.ok || !body.token || !body.user) throw new Error(body.error || "We could not sign you in");
  const session = { token: body.token, user: body.user };
  setSession(session);
  return session;
}

export function formatCurrency(value: number | string) {
  return `₹ ${Number(value).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
}

export function formatDate(value: string | Date) {
  return new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}
