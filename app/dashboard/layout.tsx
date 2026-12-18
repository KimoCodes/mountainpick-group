import type { Metadata } from "next";
import Link from "next/link";
import { logout } from "@/app/login/actions";
import { requireUser } from "@/lib/admin-auth";
import { ROLE_LABELS, type Role } from "@/lib/roles";
import { Container } from "@/components/layout/Container";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { UserAvatar } from "@/components/ui/UserAvatar";

export const metadata: Metadata = {
  title: { template: "%s | Dashboard", default: "Dashboard" },
  robots: { index: false, follow: false },
};

/** Nav items shown for each role. Only routes that exist are linked. */
const NAV: Record<Role, { label: string; href: string }[]> = {
  admin: [
    { label: "Overview", href: "/dashboard" },
    { label: "Notifications", href: "/dashboard/notifications" },
    { label: "Admin panel", href: "/admin" },
  ],
  staff: [
    { label: "Overview", href: "/dashboard" },
    { label: "Notifications", href: "/dashboard/notifications" },
    { label: "Admin panel", href: "/admin" },
  ],
  client: [
    { label: "Overview", href: "/dashboard" },
    { label: "Service requests", href: "/dashboard/requests" },
    { label: "Notifications", href: "/dashboard/notifications" },
  ],
  developer: [
    { label: "Overview", href: "/dashboard" },
    { label: "Service requests", href: "/dashboard/requests" },
    { label: "Notifications", href: "/dashboard/notifications" },
  ],
  buyer: [
    { label: "Overview", href: "/dashboard" },
    { label: "Service requests", href: "/dashboard/requests" },
    { label: "Notifications", href: "/dashboard/notifications" },
  ],
  investor: [
    { label: "Overview", href: "/dashboard" },
    { label: "Service requests", href: "/dashboard/requests" },
    { label: "Notifications", href: "/dashboard/notifications" },
  ],
};

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  // Security: gate every dashboard page here AND re-check inside every server action.
  const session = await requireUser();
  const role = (session.user.role ?? "client") as Role;
  const nav = NAV[role] ?? NAV.client;

  return (
    <div className="min-h-screen bg-ivory text-navy">
      <header className="border-b border-navy/10 bg-white">
        <Container className="flex min-h-14 flex-wrap items-center justify-between gap-2 py-2">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link href="/dashboard" className="text-sm font-semibold uppercase tracking-wide">
              Tensorafrica
            </Link>
            <nav aria-label="Dashboard" className="flex flex-wrap items-center gap-4">
              {nav.map((item) => (
                <Link key={item.href} href={item.href} className="text-sm font-medium text-navy/70 hover:text-forest">
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <NotificationBell />
            <Link href="/dashboard/profile" aria-label="View my profile">
              <UserAvatar
                image={session.user.image}
                name={session.user.name}
                className="h-9 w-9"
                sizes="36px"
              />
            </Link>
            <span className="hidden text-xs text-navy/70 sm:inline">
              {session.user.email}
              <span className="ml-2 inline-flex items-center rounded-full border border-navy/20 bg-ivory px-2 py-0.5 font-semibold uppercase tracking-wide">
                {ROLE_LABELS[role] ?? role}
              </span>
            </span>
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
