import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/components/auth/LoginForm";
import { Container } from "@/components/layout/Container";
import { getSession } from "@/lib/admin-auth";
import { homeForRole } from "@/lib/roles";
import { pageMetadata } from "@/lib/seo";
import { redirect } from "next/navigation";

export const metadata: Metadata = pageMetadata({
  title: "Sign in",
  description: "Sign in to your Tensorafrica account.",
  path: "/login",
});

// Session-dependent — never bake the signed-in state into a build.
export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const session = await getSession();
  if (session) redirect(homeForRole(session.user.role));

  return (
    <section className="bg-ivory py-20 text-navy">
      <Container className="max-w-md">
        <Link href="/" className="text-sm font-medium text-forest">
          ← Tensorafrica
        </Link>
        <h1 className="mt-6 text-3xl font-semibold">Sign in</h1>
        <p className="mt-2 text-navy/70">
          Access your dashboard, projects and messages.
        </p>
        <div className="mt-8">
          <LoginForm />
        </div>
      </Container>
    </section>
  );
}
