/**
 * Temporary admin gate: HMAC-signed session cookie checked with ADMIN_PASSWORD.
 * Full role-based auth (Better Auth) replaces this in a later phase; the
 * requireAdmin() call sites stay the same.
 */
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const COOKIE_NAME = "mp_admin";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function sessionSecret(): string | null {
  const secret = process.env.ADMIN_SESSION_SECRET;
  return secret && secret.length >= 16 ? secret : null;
}

function sign(payload: string): string {
  return createHmac("sha256", sessionSecret()!).update(payload).digest("hex");
}

function safeEqual(a: string | Buffer, b: string | Buffer): boolean {
  const bufA = Buffer.isBuffer(a) ? a : Buffer.from(a);
  const bufB = Buffer.isBuffer(b) ? b : Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

/** True when admin access is fully configured in the environment. */
export function adminConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD) && Boolean(sessionSecret());
}

export async function createAdminSession(): Promise<void> {
  const secret = sessionSecret();
  if (!secret || !process.env.ADMIN_PASSWORD) return;
  const expiresAt = Date.now() + SESSION_TTL_MS;
  const payload = String(expiresAt);
  (await cookies()).set(COOKIE_NAME, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
  });
}

export async function deleteAdminSession(): Promise<void> {
  (await cookies()).delete(COOKIE_NAME);
}

export async function isAdmin(): Promise<boolean> {
  if (!sessionSecret()) return false;
  const raw = (await cookies()).get(COOKIE_NAME)?.value;
  if (!raw) return false;
  const [payload, signature] = raw.split(".");
  if (!payload || !signature) return false;
  if (!safeEqual(signature, sign(payload))) return false;
  const expiresAt = Number(payload);
  return Number.isFinite(expiresAt) && expiresAt > Date.now();
}

/** Redirects to the login page when there is no valid admin session. */
export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) redirect("/admin/login");
}

/** Constant-time password check against ADMIN_PASSWORD. */
export async function verifyAdminPassword(password: string): Promise<boolean> {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || !sessionSecret()) return false;
  return safeEqual(password, expected);
}
