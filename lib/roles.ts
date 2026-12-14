/**
 * Canonical role model for the platform. Replaces the orphaned root roles.ts stub.
 *
 * - admin / staff: manage the platform (admin panel). Assigned by an admin, never self-selected.
 * - client / developer / buyer / investor: open self-signup roles with role-specific dashboards.
 *
 * Better Auth stores `role` as a server-owned string column (lib/auth.ts additionalFields);
 * validation of self-supplied values happens there and in signup-validation.ts.
 */

export const ROLES = ["admin", "staff", "client", "developer", "buyer", "investor"] as const;
export type Role = (typeof ROLES)[number];

/** Roles that can access the admin panel. */
export const STAFF_ROLES = ["admin", "staff"] as const;
export type StaffRole = (typeof STAFF_ROLES)[number];

/** Roles a stranger may pick when registering. Staff/admin are assigned later by an admin. */
export const SELF_SIGNUP_ROLES = ["client", "developer", "buyer", "investor"] as const;
export type SelfSignupRole = (typeof SELF_SIGNUP_ROLES)[number];

export const ROLE_LABELS: Record<Role, string> = {
  admin: "Administrator",
  staff: "Staff",
  client: "Client",
  developer: "Developer",
  buyer: "Buyer",
  investor: "Investor",
};

export const SELF_SIGNUP_ROLE_LABELS: Record<SelfSignupRole, string> = {
  client: "Client — hire Tensorafrica for custom development",
  developer: "Developer — showcase and collaborate on projects",
  buyer: "Buyer — browse and acquire projects and products",
  investor: "Investor — track opportunities and enquiries",
};

export function isRole(value: unknown): value is Role {
  return typeof value === "string" && (ROLES as readonly string[]).includes(value);
}

export function isStaffRole(value: unknown): value is StaffRole {
  return typeof value === "string" && (STAFF_ROLES as readonly string[]).includes(value);
}

export function isSelfSignupRole(value: unknown): value is SelfSignupRole {
  return typeof value === "string" && (SELF_SIGNUP_ROLES as readonly string[]).includes(value);
}

/** Landing route for a role after sign-in. */
export function homeForRole(role: unknown): string {
  return isStaffRole(role) ? "/admin" : "/dashboard";
}
