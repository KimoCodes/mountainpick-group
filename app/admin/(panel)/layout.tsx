import type { Metadata } from "next";
import Link from "next/link";
import { logout } from "@/app/admin/actions";
import { requireAdmin } from "@/lib/admin-auth";
import { Container } from "@/components/layout/Container";

export const metadata: Metadata = {
  title: { template: "%s | Admin", default: "Admin" },
  robots: { index: false, follow: false },
};

const nav = [
  { label: "Dashboard", href: "/admin" },
  { label: "Projects", href: "/admin/projects" },
  // Later phases: Inquiries, Partners, Users
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // Security: gate every admin page here AND re-check inside every server action.
  await requireAdmin();

  return (
    <div className="min-h-screen bg-[#f5f5f3] text-navy">
      <header className="border-b border-navy/10 bg-white">
        <Container className="flex h-14 flex-wrap items-center justify-between gap-2 py-2">
          <div className="flex items-center gap-6">
            <Link href="/admin" className="text-sm font-semibold uppercase tracking-wide">
              Mountainpick Admin
            </Link>
            <nav aria-label="Admin" className="flex items-center gap-4">
              {nav.map((item) => (
                <Link key={item.href} href={item.href} className="text-sm font-medium text-navy/70 hover:text-forest">
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/" target="_blank" rel="noopener" className="text-sm text-navy/70 hover:text-forest">
              View site ↗
            </Link>
            <form action={logout}>
              <button type="submit" className="text-sm font-medium text-navy/70 hover:text-red-800">
                Sign out
              </button>
            </form>
          </div>
        </Container>
      </header>
      <main className="mx-auto w-full max-w-page px-5 py-8 sm:px-8 lg:px-10">{children}</main>
    </div>
  );
}
