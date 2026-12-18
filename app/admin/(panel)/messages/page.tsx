import type { Metadata } from "next";
import { AdminMessageForm } from "@/components/admin/AdminMessageForm";
import { requireAdmin } from "@/lib/admin-auth";
import { listAdminMessages, listUsersForAdminMessaging } from "@/lib/admin-messages";

export const metadata: Metadata = { title: "Messages" };

function statusLabel(status: string): string {
  return status.replaceAll("_", " ").toLowerCase();
}

export default async function AdminMessagesPage() {
  await requireAdmin();
  const [users, messages] = await Promise.all([listUsersForAdminMessaging(), listAdminMessages()]);

  return (
    <div className="mx-auto max-w-5xl">
      <div>
        <h1 className="text-2xl font-semibold">Messages</h1>
        <p className="mt-2 max-w-3xl text-sm text-navy/70">
          Send an in-app message, email or both. Preview every message before sending, and confirm the exact recipient count for large sends.
        </p>
      </div>

      <section className="mt-8 border border-navy/10 bg-white p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-navy/70">Compose</h2>
        <div className="mt-5">
          <AdminMessageForm users={users} />
        </div>
      </section>

      <section className="mt-8 border border-navy/10 bg-white p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-navy/70">Sent history</h2>
        {messages.length === 0 ? (
          <p className="mt-4 text-sm text-navy/70">No admin messages have been sent yet.</p>
        ) : (
          <div className="mt-5 space-y-6">
            {messages.map((message) => (
              <article key={message.id} className="border border-navy/15 p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-semibold">{message.subject}</h3>
                    <p className="mt-1 text-xs text-navy/60">
                      {message.senderName} · {message.channel} · {message.audience} · {message.recipientCount} recipient
                      {message.recipientCount === 1 ? "" : "s"} ·{" "}
                      {message.createdAt.toLocaleString("en-GB", { timeZone: "Africa/Kigali" })} (Africa/Kigali)
                    </p>
                  </div>
                  {message.isMarketing ? (
                    <span className="rounded-full bg-gold/20 px-3 py-1 text-xs font-semibold uppercase tracking-wide">
                      Marketing
                    </span>
                  ) : null}
                </div>
                <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-navy/80">{message.body}</p>
                <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                  {message.recipients.map((recipient) => (
                    <li key={recipient.id} className="border border-navy/10 p-3 text-sm">
                      <p className="font-medium">{recipient.recipientName}</p>
                      <p className="text-xs text-navy/60">{recipient.recipientEmail}</p>
                      <p className="mt-2 text-xs text-navy/70">
                        In-app: <span className="font-medium">{statusLabel(recipient.inAppStatus)}</span>
                        {" · "}Email: <span className="font-medium">{statusLabel(recipient.emailStatus)}</span>
                      </p>
                      {recipient.inAppError ? (
                        <p className="mt-1 text-xs text-red-700">In-app: {recipient.inAppError}</p>
                      ) : null}
                      {recipient.emailError ? (
                        <p className="mt-1 text-xs text-red-700">Email: {recipient.emailError}</p>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
