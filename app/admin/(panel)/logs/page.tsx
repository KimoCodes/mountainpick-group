import type { Metadata } from "next";
import Link from "next/link";
import { DeleteLogRangeForm } from "@/components/admin/DeleteLogRangeForm";
import { requireStaff } from "@/lib/admin-auth";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Logs" };

type PageProps = {
  searchParams: Promise<{ status?: string | string[] }>;
};

function statusFilter(value: string | string[] | undefined): "ALL" | "SUCCESS" | "FAILED" {
  const status = Array.isArray(value) ? value[0] : value;
  return status === "SUCCESS" || status === "FAILED" ? status : "ALL";
}

function actionLabel(action: string): string {
  return action
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/^./, (character) => character.toUpperCase());
}

function statusClass(status: string): string {
  if (status === "SUCCESS" || status === "SENT") {
    return "bg-forest/10 text-forest";
  }
  if (status === "FAILED") return "bg-red-100 text-red-800";
  return "bg-gold/20 text-navy";
}

function statusLabel(status: string): string {
  return status.replaceAll("_", " ").toLowerCase();
}

function processStatusMatches(status: string, filter: "ALL" | "SUCCESS" | "FAILED"): boolean {
  if (filter === "ALL") return true;
  if (filter === "SUCCESS") return status === "SENT";
  return status === "FAILED";
}

export default async function AdminLogsPage({ searchParams }: PageProps) {
  const session = await requireStaff();
  const params = await searchParams;
  const filter = statusFilter(params.status);
  const actionStatus = filter === "ALL" ? undefined : filter;

  const [actionLogs, emailDeliveries, messageRecipients] = await Promise.all([
    db.adminActionLog.findMany({
      where: actionStatus ? { status: actionStatus } : undefined,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        action: true,
        status: true,
        actorName: true,
        actorEmail: true,
        error: true,
        createdAt: true,
      },
    }),
    db.emailDelivery.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        to: true,
        subject: true,
        eventType: true,
        status: true,
        attempts: true,
        lastError: true,
        sentAt: true,
        createdAt: true,
      },
    }),
    db.adminMessageRecipient.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        recipientName: true,
        recipientEmail: true,
        inAppStatus: true,
        emailStatus: true,
        inAppError: true,
        emailError: true,
        createdAt: true,
        message: { select: { subject: true, channel: true } },
      },
    }),
  ]);

  const emailProcesses = emailDeliveries.filter((delivery) =>
    processStatusMatches(delivery.status, filter),
  );
  const messageProcesses = messageRecipients.flatMap((recipient) => {
    const processes = [];
    if (recipient.inAppStatus !== "NOT_APPLICABLE") {
      processes.push({
        id: `${recipient.id}-in-app`,
        name: recipient.recipientName,
        destination: recipient.recipientEmail,
        process: `In-app · ${recipient.message.subject}`,
        status: recipient.inAppStatus,
        error: recipient.inAppError,
        createdAt: recipient.createdAt,
      });
    }
    if (recipient.emailStatus !== "NOT_APPLICABLE") {
      processes.push({
        id: `${recipient.id}-email`,
        name: recipient.recipientName,
        destination: recipient.recipientEmail,
        process: `Email · ${recipient.message.subject}`,
        status: recipient.emailStatus,
        error: recipient.emailError,
        createdAt: recipient.createdAt,
      });
    }
    return processes;
  }).filter((process) => processStatusMatches(process.status, filter));

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Logs</h1>
          <p className="mt-2 max-w-3xl text-sm text-navy/70">
            Admin action audit records and delivery process outcomes.
          </p>
        </div>
        <nav aria-label="Log status" className="flex gap-2 text-sm">
          {(["ALL", "SUCCESS", "FAILED"] as const).map((status) => (
            <Link
              key={status}
              href={status === "ALL" ? "/admin/logs" : `/admin/logs?status=${status}`}
              className={`border px-3 py-2 ${filter === status ? "border-navy bg-navy text-white" : "border-navy/20 bg-white text-navy"}`}
            >
              {status === "ALL" ? "All" : statusLabel(status)}
            </Link>
          ))}
        </nav>
      </div>

      <section className="mt-8 border border-red-800/20 bg-white p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-red-900">Delete admin action logs</h2>
        <p className="mt-2 text-sm text-navy/70">
          Delete audit records created within an inclusive UTC date range. Email queue and message delivery records are not removed.
        </p>
        {session.user.role === "admin" ? (
          <DeleteLogRangeForm />
        ) : (
          <p className="mt-4 text-sm text-navy/70">Only admins can delete action logs.</p>
        )}
      </section>

      <section className="mt-8 border border-navy/10 bg-white p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-navy/70">Admin actions</h2>
        {actionLogs.length === 0 ? (
          <p className="mt-4 text-sm text-navy/70">No action logs match this status.</p>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-navy/10 text-xs uppercase tracking-wider text-navy/60">
                <tr>
                  <th className="px-3 py-2">Action</th>
                  <th className="px-3 py-2">Actor</th>
                  <th className="px-3 py-2">Status</th>
                  <th className="px-3 py-2">Time</th>
                </tr>
              </thead>
              <tbody>
                {actionLogs.map((log) => (
                  <tr key={log.id} className="border-b border-navy/10 align-top">
                    <td className="px-3 py-3">
                      <p className="font-medium">{actionLabel(log.action)}</p>
                      {log.error ? <p className="mt-1 text-xs text-red-700">{log.error}</p> : null}
                    </td>
                    <td className="px-3 py-3 text-navy/70">
                      {log.actorName || "Unknown"}
                      {log.actorEmail ? <span className="block text-xs">{log.actorEmail}</span> : null}
                    </td>
                    <td className="px-3 py-3">
                      <span className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${statusClass(log.status)}`}>
                        {statusLabel(log.status)}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-xs text-navy/60">
                      {log.createdAt.toLocaleString("en-GB", { timeZone: "Africa/Kigali" })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="mt-8 border border-navy/10 bg-white p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-navy/70">Email queue</h2>
        {emailProcesses.length === 0 ? (
          <p className="mt-4 text-sm text-navy/70">No email processes match this status.</p>
        ) : (
          <div className="mt-5 space-y-3">
            {emailProcesses.map((delivery) => (
              <div key={delivery.id} className="border border-navy/10 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-medium">{delivery.subject}</p>
                    <p className="mt-1 text-xs text-navy/60">
                      {delivery.to} · {delivery.eventType || "system"} · {delivery.attempts} attempt
                      {delivery.attempts === 1 ? "" : "s"}
                    </p>
                  </div>
                  <span className={`rounded-full px-2 py-1 text-xs font-semibold ${statusClass(delivery.status)}`}>
                    {statusLabel(delivery.status)}
                  </span>
                </div>
                {delivery.lastError ? <p className="mt-2 text-xs text-red-700">{delivery.lastError}</p> : null}
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="mt-8 border border-navy/10 bg-white p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-navy/70">Message delivery</h2>
        {messageProcesses.length === 0 ? (
          <p className="mt-4 text-sm text-navy/70">No message processes match this status.</p>
        ) : (
          <div className="mt-5 space-y-3">
            {messageProcesses.map((process) => (
              <div key={process.id} className="border border-navy/10 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-medium">{process.process}</p>
                    <p className="mt-1 text-xs text-navy/60">{process.name} · {process.destination}</p>
                  </div>
                  <span className={`rounded-full px-2 py-1 text-xs font-semibold ${statusClass(process.status)}`}>
                    {statusLabel(process.status)}
                  </span>
                </div>
                {process.error ? <p className="mt-2 text-xs text-red-700">{process.error}</p> : null}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
