import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { createAuthMiddleware, APIError } from "better-auth/api";
import { db } from "@/lib/db";
import { isSelfSignupRole, SELF_SIGNUP_ROLES } from "@/lib/roles";
import { sendVerificationEmail } from "@/lib/email";
import { notifyAdminEvent } from "@/lib/admin-notifications";

/**
 * Better Auth instance. Email/password with open self-signup for the public
 * roles (client/developer/buyer/investor — see lib/roles.ts). The role column
 * is server-owned: sign-up may only supply an allow-listed public role, and
 * staff/admin roles are assigned directly in the database by an administrator.
 */
export const auth = betterAuth({
  database: prismaAdapter(db, {
    provider: "postgresql",
  }),
  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
  },
  emailVerification: {
    sendOnSignUp: true,
    // Best-effort like every other platform email: sign-up never fails on delivery.
    sendVerificationEmail: async ({ user, url }) => {
      await sendVerificationEmail({ to: user.email, name: user.name, url });
    },
  },
  user: {
    // Server-owned: a sign-up may only choose a public role; anything else is
    // rejected by the validator below. input:false is not used because the
    // signup form itself must supply the role.
    additionalFields: {
      role: {
        type: ["admin", "staff", "client", "developer", "buyer", "investor"],
        required: false,
        defaultValue: "client",
        input: true,
        validator: {
          input: {
            "~standard": {
              version: 1,
              vendor: "tensorafrica",
              validate(value) {
                if (isSelfSignupRole(value)) return { value };
                return {
                  issues: [{ message: `Role must be one of: ${SELF_SIGNUP_ROLES.join(", ")}` }],
                };
              },
            },
          },
        },
      },
    },
    deleteUser: {
      enabled: true,
      afterDelete: async (user: {
        id: string;
        name: string;
        email: string;
        role?: string | null;
      }) => {
        void notifyAdminEvent({
          type: "account_deleted",
          actor: `${user.name} <${user.email}>`,
          details: {
            "User ID": user.id,
            Role: String(user.role ?? "client"),
          },
          href: "/admin",
          sourceId: user.id,
        });
      },
    },
  },
  // Brute-force protection on the sign-in endpoint (defaults cover the rest).
  // window is in seconds.
  rateLimit: {
    window: 15 * 60,
    max: 30,
    customRules: {
      "/sign-in/email": { window: 15 * 60, max: 30 },
      "/sign-up/email": { window: 15 * 60, max: 20 },
    },
  },
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      // Roles are server-owned after sign-up: the validator above lets the
      // signup form pick a public role, but nobody may change their own role
      // later (staff/admin assignment happens directly in the database).
      if (ctx.path === "/update-user" && ctx.body && typeof ctx.body === "object" && "role" in ctx.body) {
        throw new APIError("FORBIDDEN", { message: "Role cannot be changed." });
      }
    }),
    after: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/sign-up/email") return;
      const user = ctx.context.newSession?.user;
      if (!user) return;
      void notifyAdminEvent({
        type: "user_registered",
        actor: `${user.name} <${user.email}>`,
        details: { Role: String(user.role ?? "client") },
        href: "/admin",
        sourceId: user.id,
      });
    }),
  },
  // Must be last: copies Set-Cookie headers into Next's cookies() in server actions.
  plugins: [nextCookies()],
});
