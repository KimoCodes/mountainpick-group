/**
 * Better Auth-backed staff gate (Phase 3). The requireStaff() call sites are
 * the same places the temporary HMAC gate protected; requireAdmin() is
 * reserved for future admin-only areas (user management, settings).
 */
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export type Session = NonNullable<Awaited<ReturnType<typeof auth.api.getSession>>>;
export type StaffRole = "admin" | "editor";

/** True when Better Auth is configured in the environment. */
export function adminConfigured(): boolean {
  return Boolean(process.env.BETTER_AUTH_SECRET);
}

/** Current Better Auth session, or null. */
export async function getSession(): Promise<Session | null> {
  return auth.api.getSession({ headers: await headers() });
}

function isStaff(session: Session | null): session is Session {
  const role = session?.user.role;
  return role === "admin" || role === "editor";
}

/** True when an admin- or editor-role session exists. */
export async function isAdmin(): Promise<boolean> {
  return isStaff(await getSession());
}

/** Redirects to the login page unless an admin or editor is signed in. Returns the session for display. */
export async function requireStaff(): Promise<Session> {
  const session = await getSession();
  if (!isStaff(session)) redirect("/admin/login");
  return session;
}

/** Redirects to the login page unless an admin-role session exists. */
export async function requireAdmin(): Promise<Session> {
  const session = await getSession();
  if (!session || session.user.role !== "admin") redirect("/admin/login");
  return session;
}
