import type { Metadata } from "next";
import Link from "next/link";
import { requireRole } from "@/lib/admin-auth";
import { db } from "@/lib/db";
import { isBlockedBetween, isBlocking } from "@/lib/collaboration";
import { listDirectMessages, listDirectThreads } from "@/lib/messages";
import { DirectMessageForm } from "@/components/messages/DirectMessageForm";
import { DirectReadMarker } from "@/components/messages/DirectReadMarker";
import { ReportForm } from "@/components/collaboration/ReportForm";
import { ConfirmFormButton } from "@/components/requests/ConfirmFormButton";
import { blockUser, unblockUser } from "@/app/collaboration/actions";

export const metadata: Metadata = { title: "Messages" };

export default async function MessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ to?: string }>;
}) {
  const session = await requireRole("developer");
  const params = await searchParams;
  const partnerId = (params.to ?? "").slice(0, 60);

  const [threads, partner] = await Promise.all([
    listDirectThreads(session.user.id),
    partnerId
      ? db.user.findFirst({
          where: { id: partnerId, role: "developer", NOT: { id: session.user.id } },
          select: { id: true, name: true },
        })
      : Promise.resolve(null),
  ]);

  const activePartnerId = partner?.id ?? null;
  const [messages, blocked, viewerBlocks] = await Promise.all([
    activePartnerId ? listDirectMessages(session.user.id, activePartnerId) : Promise.resolve([]),
    activePartnerId ? isBlockedBetween(session.user.id, activePartnerId) : Promise.resolve(false),
    activePartnerId ? isBlocking(session.user.id, activePartnerId) : Promise.resolve(false),
  ]);

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold">Messages</h1>
          <p className="mt-1 max-w-2xl text-navy/70">
            Direct conversations with other developers. Start one from a developer&apos;s profile or the
            collaboration board.
          </p>
        </div>
        <Link
          href="/developers"
          className="inline-flex min-h-11 items-center justify-center border border-navy/25 px-5 text-sm font-medium text-navy transition-colors hover:border-forest hover:text-forest"
        >
          Find developers
        </Link>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[300px_1fr]">
        {/* ---- Thread list ---- */}
        <aside className="border border-navy/10 bg-white">
          <h2 className="border-b border-navy/10 px-4 py-3 text-sm font-semibold uppercase tracking-wider text-navy/70">
            Conversations
          </h2>
          {threads.length === 0 ? (
            <p className="px-4 py-6 text-sm text-navy/60">No conversations yet.</p>
          ) : (
            <ul className="divide-y divide-navy/10">
              {threads.map((t) => {
                const active = t.partner.id === activePartnerId;
                return (
                  <li key={t.partner.id}>
                    <Link
                      href={`/dashboard/messages?to=${t.partner.id}`}
                      className={`block px-4 py-3 transition-colors hover:bg-ivory ${active ? "bg-ivory" : ""}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`truncate text-sm ${t.unread > 0 ? "font-semibold text-navy" : "font-medium text-navy/85"}`}
                        >
                          {t.partner.name}
                        </span>
                        {t.unread > 0 ? (
                          <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-red-700 px-1 text-[0.6rem] font-semibold text-white">
                            {t.unread}
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-0.5 truncate text-xs text-navy/60">{t.lastBody}</p>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </aside>

        {/* ---- Active thread ---- */}
        <section className="border border-navy/10 bg-white">
          {!partner ? (
            <div className="px-6 py-16 text-center text-navy/70">
              <h2 className="text-lg font-semibold text-navy">Select a conversation</h2>
              <p className="mt-2 text-sm">
                Pick a thread on the left, or message a developer from their public profile.
              </p>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-navy/10 px-5 py-4">
                <Link
                  href={`/developers/${partner.id}`}
                  className="font-semibold text-navy underline-offset-4 hover:text-forest hover:underline"
                >
                  {partner.name}
                </Link>
                <div className="flex flex-wrap items-center gap-3">
                  {blocked && viewerBlocks ? (
                    <ConfirmFormButton
                      action={unblockUser}
                      confirmMessage={`Unblock ${partner.name}?`}
                      fields={{ blockedId: partner.id }}
                      className="text-sm font-medium text-navy underline-offset-4 hover:underline"
                    >
                      Unblock
                    </ConfirmFormButton>
                  ) : blocked ? (
                    <span className="text-sm font-medium text-navy/60">
                      {partner.name} has blocked you
                    </span>
                  ) : (
                    <ConfirmFormButton
                      action={blockUser}
                      confirmMessage={`Block ${partner.name}? They won't be able to message you.`}
                      fields={{ blockedId: partner.id }}
                      className="text-sm font-medium text-navy/70 underline-offset-4 hover:text-navy hover:underline"
                    >
                      Block
                    </ConfirmFormButton>
                  )}
                  <ReportForm targetType="user" targetId={partner.id} label="Report" />
                </div>
              </div>

              <DirectReadMarker partnerId={partner.id} />

              <div className="max-h-[28rem] space-y-3 overflow-y-auto px-5 py-5">
                {messages.length === 0 ? (
                  <p className="text-sm text-navy/60">No messages yet — say hello.</p>
                ) : (
                  messages.map((msg) => {
                    const mine = msg.senderId === session.user.id;
                    return (
                      <div
                        key={msg.id}
                        className={`max-w-xl rounded-lg border px-4 py-2.5 ${mine ? "ml-auto border-forest/30 bg-forest/5" : "border-navy/15 bg-ivory"}`}
                      >
                        <p className="whitespace-pre-wrap text-sm leading-relaxed text-navy/85">{msg.body}</p>
                        <p className="mt-1 text-right text-[0.65rem] text-navy/55">
                          {msg.createdAt.toLocaleString("en-GB", {
                            day: "numeric",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                    );
                  })
                )}
              </div>

              <div className="border-t border-navy/10 px-5 py-4">
                {blocked && viewerBlocks ? (
                  <p className="text-sm text-navy/70">
                    You&apos;ve blocked this person — unblock to send messages.
                  </p>
                ) : blocked ? (
                  <p className="text-sm text-navy/70">
                    Messaging is paused while this person has you blocked.
                  </p>
                ) : (
                  <DirectMessageForm recipientId={partner.id} />
                )}
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
