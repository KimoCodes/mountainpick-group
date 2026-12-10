import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { createAuthMiddleware, APIError } from "better-auth/api";
import { db } from "@/lib/db";

/**
 * Better Auth instance (Phase 3). Email/password for staff accounts only —
 * public sign-up is rejected by the hook below; the admin user is seeded
 * by prisma/seed.ts.
 */
export const auth = betterAuth({
  database: prismaAdapter(db, {
    provider: "postgresql",
  }),
  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
  },
  user: {
    // Server-owned: clients cannot supply a role when creating/updating users.
    additionalFields: {
      role: {
        type: ["admin", "editor"],
        required: false,
        defaultValue: "editor",
        input: false,
      },
    },
  },
  // Brute-force protection on the sign-in endpoint (defaults cover the rest).
  // window is in seconds.
  rateLimit: {
    window: 15 * 60,
    max: 30,
    customRules: {
      "/sign-in/email": { window: 15 * 60, max: 10 },
    },
  },
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      // Admin-only site: no self-registration. Staff users are seeded in the DB.
      if (ctx.path === "/sign-up/email") {
        throw new APIError("FORBIDDEN", { message: "Registration is disabled." });
      }
    }),
  },
  // Must be last: copies Set-Cookie headers into Next's cookies() in server actions.
  plugins: [nextCookies()],
});
