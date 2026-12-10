export const ROLES = ["super_admin", "admin", "buyer", "seller", "client", "partner"] as const;
export type Role = (typeof ROLES)[number];

export const STAFF_ROLES = ["super_admin", "admin"] as const;

export const ROLE_LABELS: Record<Role, string> = {
  super_admin: "Super Administrator",
  admin: "Administrator",
  buyer: "Buyer / Investor",
  seller: "Seller",
  client: "Client",
  partner: "Partner",
};

export function isRole(value: unknown): value is Role {
  return typeof value === "string" && (ROLES as readonly string[]).includes(value);
}

export function isStaffRole(value: unknown): boolean {
  return typeof value === "string" && (STAFF_ROLES as readonly string[]).includes(value);
}
