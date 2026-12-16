import { listProjectMessages } from "@/lib/messages";
import { ProjectMessageForm } from "./ProjectMessageForm";

type Props = { projectId: string; viewerId: string | null; canPost: boolean };

/**
 * Group discussion for a project's owner + collaborators. Rendered on the
 * public project page; non-members never see the thread.
 */
export async function ProjectThread({ projectId, viewerId, canPost }: Props) {
  if (!canPost) return null;
  const messages = await listProjectMessages(projectId);

  return (
    <section className="mt-10 border border-navy/15 bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold text-navy">Project discussion</h2>
        <span className="text-sm text-navy/60">{messages.length} message{messages.length === 1 ? "" : "s"}</span>
      </div>
      <p className="mt-1 text-sm text-navy/70">
        Visible to the owner and accepted collaborators only.
      </p>

      {messages.length === 0 ? (
        <p className="mt-4 text-sm text-navy/60">No messages yet — start the conversation.</p>
      ) : (
        <ul className="mt-5 space-y-4">
          {messages.map((msg) => {
            const mine = msg.sender.id === viewerId;
            return (
              <li
                key={msg.id}
                className={`max-w-2xl rounded-lg border px-4 py-3 ${mine ? "ml-auto border-forest/30 bg-forest/5" : "border-navy/15 bg-ivory"}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-navy/60">
                  <span className="font-semibold text-navy">{mine ? "You" : msg.sender.name}</span>
                  <time dateTime={msg.createdAt.toISOString()}>
                    {msg.createdAt.toLocaleString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </time>
                </div>
                <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-navy/85">{msg.body}</p>
              </li>
            );
          })}
        </ul>
      )}

      {canPost ? (
        <div className="mt-6 border-t border-navy/10 pt-5">
          <ProjectMessageForm projectId={projectId} />
        </div>
      ) : null}
    </section>
  );
}
