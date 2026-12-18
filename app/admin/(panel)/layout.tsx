import type { Metadata } from "next";
import Link from "next/link";
import { logout } from "@/app/admin/actions";
import { requireStaff } from "@/lib/admin-auth";
import { countNewInquiries } from "@/lib/inquiries";
import { countNewSubmissions } from "@/lib/submissions";
import { countRequestAttention } from "@/lib/service-requests";
import { countOrderAttention } from "@/lib/orders";
import { countTicketAttention } from "@/lib/support";
import { countOpenReports } from "@/lib/collaboration";
import { Container } from "@/components/layout/Container";

export const metadata: Metadata = {
  title: { template: "%s | Admin", default: "Admin" },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // Security: gate every admin page here AND re-check inside every server action.
  const session = await requireStaff();
  const [newInquiries, newSubmissions, requestAttention, orderAttention, ticketAttention, openReports] =
    await Promise.all([
      countNewInquiries(),
      countNewSubmissions(),
      countRequestAttention(),
      countOrderAttention(),
      countTicketAttention(),
      countOpenReports(),
    ]);

  const nav = [
    { label: "Dashboard", href: "/admin", badge: 0 },
    { label: "Requests", href: "/admin/requests", badge: requestAttention },
    { label: "Projects", href: "/admin/projects", badge: 0 },
    { label: "Team", href: "/admin/team", badge: 0 },
    { label: "Partners", href: "/admin/partners", badge: 0 },
    { label: "Listings", href: "/admin/listings", badge: 0 },
    { label: "Orders", href: "/admin/orders", badge: orderAttention },
    { label: "Support", href: "/admin/support", badge: ticketAttention },
    { label: "Inquiries", href: "/admin/inquiries", badge: newInquiries },
    { label: "Submissions", href: "/admin/submissions", badge: newSubmissions },
    { label: "Reports", href: "/admin/reports", badge: openReports },
    { label: "Messages", href: "/admin/messages", badge: 0 },
    { label: "Newsletter", href: "/admin/newsletter", badge: 0 },
    { label: "Email history", href: "/admin/email-history", badge: 0 },
    { label: "Logs", href: "/admin/logs", badge: 0 },
    // Later phases: Users
  ];

  return (
    <div className="min-h-screen bg-[#f5f5f3] text-navy">
      <header className="border-b border-navy/10 bg-white">
        <Container className="flex min-h-14 flex-wrap items-center justify-between gap-2 py-2">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link href="/admin" className="text-sm font-semibold uppercase tracking-wide">
              Tensorafrica Admin
            </Link>
            <nav aria-label="Admin" className="flex flex-wrap items-center gap-4">
              {nav.map((item) => (
                <Link key={item.href} href={item.href} className="text-sm font-medium text-navy/70 hover:text-forest">
                  {item.label}
                  {item.badge > 0 ? (
                    <span className="ml-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-forest px-1.5 text-[0.65rem] font-semibold text-ivory">
                      {item.badge}
                    </span>
                  ) : null}
                </Link>
              ))}
            </nav>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <span className="hidden text-xs text-navy/70 sm:inline">
              {session.user.email}
              <span className="ml-2 inline-flex items-center rounded-full border border-navy/20 bg-ivory px-2 py-0.5 font-semibold uppercase tracking-wide">
                {session.user.role}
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
