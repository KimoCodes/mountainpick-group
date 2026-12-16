import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/admin-auth";
import { ROLE_LABELS, type Role } from "@/lib/roles";
import { countUnreadNotifications } from "@/lib/notifications";

export const metadata: Metadata = { title: "Overview" };

type Area = {
  title: string;
  description: string;
  /** Internal path when the area already exists; null = arrives in a later phase. */
  href: string | null;
  /** Shown on cards whose feature has not shipped yet. */
  phase?: string;
};

/** Per-role dashboard areas. href is set only where a route exists today. */
const AREAS: Record<Role, Area[]> = {
  admin: [
    { title: "Admin panel", description: "Projects, listings, partners, inquiries and submissions.", href: "/admin" },
    { title: "Notifications", description: "Replies, requests and platform updates.", href: "/dashboard/notifications" },
  ],
  staff: [
    { title: "Admin panel", description: "Projects, listings, partners, inquiries and submissions.", href: "/admin" },
    { title: "Notifications", description: "Replies, requests and platform updates.", href: "/dashboard/notifications" },
  ],
  client: [
    { title: "Notifications", description: "Updates on your requests and projects.", href: "/dashboard/notifications" },
    { title: "Service requests", description: "Submit and track custom development requests.", href: "/dashboard/requests" },
    { title: "Project progress", description: "Milestones, deliverables and status updates.", href: "/dashboard/requests" },
    { title: "Documents & invoices", description: "Contracts, files and invoice records.", href: "/dashboard/requests" },
    { title: "Messages", description: "Talk to the Tensorafrica team about your work.", href: "/dashboard/requests" },
  ],
  developer: [
    { title: "Notifications", description: "Requests, replies and collaboration updates.", href: "/dashboard/notifications" },
    { title: "Service requests", description: "Hire Tensorafrica for custom development.", href: "/dashboard/requests" },
    { title: "My projects", description: "Submit projects and track marketplace review.", href: "/dashboard/projects" },
    { title: "My profile", description: "Your public page on the developer directory.", href: "/dashboard/profile" },
    { title: "Collaboration", description: "Open projects to collaboration and respond to requests.", href: "/dashboard/collaboration" },
    { title: "Messages", description: "Direct messages and project discussions.", href: "/dashboard/messages" },
  ],
  buyer: [
    { title: "Notifications", description: "Replies on your inquiries and orders.", href: "/dashboard/notifications" },
    { title: "Service requests", description: "Hire Tensorafrica for custom development.", href: "/dashboard/requests" },
    { title: "My inquiries", description: "Track purchase and investment inquiries.", href: "/dashboard/inquiries" },
    { title: "Orders & downloads", description: "Product deliveries, licences and updates.", href: "/dashboard/orders" },
    { title: "Support", description: "Help tickets on things you have acquired.", href: "/dashboard/support" },
  ],
  investor: [
    { title: "Notifications", description: "Opportunity updates and replies.", href: "/dashboard/notifications" },
    { title: "Service requests", description: "Hire Tensorafrica for custom development.", href: "/dashboard/requests" },
    { title: "Opportunities", description: "Available projects and investment openings.", href: "/buy-sell?category=Businesses%20and%20projects" },
    { title: "My inquiries", description: "Track your investment-related inquiries.", href: "/dashboard/inquiries" },
  ],
};

export default async function DashboardPage() {
  const session = await requireUser();
  const role = (session.user.role ?? "client") as Role;
  const areas = AREAS[role] ?? AREAS.client;
  const unread = await countUnreadNotifications(session.user.id);

  return (
    <>
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold">Welcome, {session.user.name.split(" ")[0]}</h1>
          <p className="mt-2 text-navy/70">
            You are signed in as{" "}
            <span className="inline-flex items-center rounded-full border border-navy/20 bg-white px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide">
              {ROLE_LABELS[role] ?? role}
            </span>
            {session.user.emailVerified ? null : (
              <span className="ml-2 text-sm text-navy/60">(email not verified yet)</span>
            )}
          </p>
        </div>
        {unread > 0 ? (
          <Link
            href="/dashboard/notifications"
            className="inline-flex min-h-10 items-center bg-navy px-5 text-sm font-medium text-ivory transition-colors hover:bg-navy-700"
          >
            {unread} unread notification{unread === 1 ? "" : "s"}
          </Link>
        ) : null}
      </div>

      <h2 className="text-sm font-semibold uppercase tracking-wide text-navy/60">Your areas</h2>
      <ul className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {areas.map((area) => {
          const body = (
            <>
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-semibold">{area.title}</h3>
                {area.href ? null : (
                  <span className="shrink-0 rounded-full border border-navy/20 bg-white px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wide text-navy/60">
                    {area.phase ?? "Soon"}
                  </span>
                )}
              </div>
              <p className="mt-2 text-sm text-navy/70">{area.description}</p>
            </>
          );
          return (
            <li key={area.title}>
              {area.href ? (
                <Link
                  href={area.href}
                  className="block h-full border border-navy/10 bg-white p-5 transition-colors hover:border-forest"
                >
                  {body}
                </Link>
              ) : (
                <div className="h-full border border-navy/10 bg-white/60 p-5 opacity-80">{body}</div>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}
