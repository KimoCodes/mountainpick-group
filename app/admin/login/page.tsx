import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/components/admin/LoginForm";
import { Container } from "@/components/layout/Container";
import { adminConfigured } from "@/lib/admin-auth";

export const metadata: Metadata = {
  title: "Admin sign in",
  robots: { index: false, follow: false },
};

// Reads ADMIN_* env at request time so the configured state is never baked into a build.
export const dynamic = "force-dynamic";

export default function AdminLoginPage() {
  return (
    <section className="bg-ivory py-20 text-navy">
      <Container className="max-w-md">
        <Link href="/" className="text-sm font-medium text-forest">
          ← Mountainpick Africa
        </Link>
        <h1 className="mt-6 text-3xl font-semibold">Admin sign in</h1>
        <p className="mt-2 text-navy/70">Restricted area. Authorised staff only.</p>
        <div className="mt-8">
          {adminConfigured() ? (
            <LoginForm />
          ) : (
            <div className="border-l-4 border-red-700 bg-white px-5 py-4 text-sm text-red-900">
              Admin access is not configured. Set <code className="font-mono">BETTER_AUTH_SECRET</code> in the
              environment, seed the admin user (<code className="font-mono">npm run db:seed</code>) and restart the
              server.
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}
