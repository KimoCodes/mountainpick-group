/**
 * Session and role gates. requireStaff()/requireAdmin() protect the admin panel
 * (called in the (panel) layout AND re-checked inside every server action);
 * requireRole()/requireUser() protect per-role dashboards and portal actions.
 *
 * Roles live in lib/roles.ts: admin/staff are staff; client/developer/buyer/investor
 * are open self-signup roles.
 */
import { auth } from "@/lib/auth";
import { isStaffRole, type Role, type StaffRole } from "@/lib/roles";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export type Session = NonNullable<Awaited<ReturnType<typeof auth.api.getSession>>>;
export type { StaffRole };

/** True when Better Auth is configured in the environment. */
export function adminConfigured(): boolean {
  return Boolean(process.env.BETTER_AUTH_SECRET);
}

/** Current Better Auth session, or null. */
export async function getSession(): Promise<Session | null> {
  return auth.api.getSession({ headers: await headers() });
}

function isStaff(session: Session | null): session is Session {
  return isStaffRole(session?.user.role);
}

/** True when an admin- or staff-role session exists. */
export async function isAdmin(): Promise<boolean> {
  return isStaff(await getSession());
}

/** Redirects to the login page unless an admin or staff is signed in. Returns the session for display. */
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

/**
 * Any signed-in user, or redirect to /login. Use for dashboards and portal
 * actions that are not admin-only.
 */
export async function requireUser(): Promise<Session> {
  const session = await getSession();
  if (!session) redirect("/login");
  return session;
}

/**
 * A signed-in user whose role is one of `roles`, otherwise redirect:
 * signed-in but wrong role → /dashboard, signed out → /login.
 */
export async function requireRole(...roles: Role[]): Promise<Session> {
  const session = await getSession();
  if (!session) redirect("/login");
  if (!roles.includes(session.user.role as Role)) redirect("/dashboard");
  return session;
}
