"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  previewAdminMessage,
  sendAdminMessage,
  type AdminMessagePreviewState,
  type AdminMessageSendState,
} from "@/app/admin/(panel)/messages/actions";
import type { AdminMessagingUser } from "@/lib/admin-messages";

type PreviewState = AdminMessagePreviewState | { status: "idle" };
type SendState = AdminMessageSendState | { status: "idle" };

const inputCls =
  "mt-1 block w-full border border-navy/30 bg-white px-3 py-2 text-sm text-navy focus:border-navy focus:outline-none focus:ring-1 focus:ring-navy";
const labelCls = "text-xs font-semibold uppercase tracking-wider text-navy/70";
const primaryBtn =
  "inline-flex min-h-10 items-center justify-center bg-navy px-5 text-sm font-medium text-ivory transition-colors hover:bg-navy-700 disabled:cursor-not-allowed disabled:opacity-60";

export function AdminMessageForm({ users }: { users: AdminMessagingUser[] }) {
  const router = useRouter();
  const [preview, setPreview] = useState<PreviewState>({ status: "idle" });
  const [sendState, setSendState] = useState<SendState>({ status: "idle" });
  const [confirmMany, setConfirmMany] = useState(false);
  const [pending, startTransition] = useTransition();

  function previewMessage(formData: FormData) {
    setSendState({ status: "idle" });
    setConfirmMany(false);
    startTransition(async () => {
      const result = await previewAdminMessage(formData);
      setPreview(result);
    });
  }

  function sendMessage() {
    if (preview.status !== "preview") return;
    const formData = new FormData();
    formData.set("subject", preview.subject);
    formData.set("body", preview.body);
    formData.set("channel", preview.channel);
    formData.set("audience", preview.audience);
    if (preview.isMarketing) formData.set("isMarketing", "true");
    if (preview.audience === "ONE") formData.set("recipientId", preview.recipientIds[0] ?? "");
    if (preview.audience === "SELECTED") {
      for (const id of preview.recipientIds) formData.append("recipientIds", id);
    }
    if (preview.recipientCount >= 5) {
      formData.set("confirmed", confirmMany ? "true" : "false");
      formData.set("confirmedRecipientCount", String(preview.recipientCount));
    }
    startTransition(async () => {
      const result = await sendAdminMessage(formData);
      setSendState(result);
      if (result.status === "success") {
        router.refresh();
      }
    });
  }

  return (
    <div>
      <form action={previewMessage} className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="admin-message-channel" className={labelCls}>Channel</label>
            <select id="admin-message-channel" name="channel" required className={inputCls}>
              <option value="IN_APP">In-app only</option>
              <option value="EMAIL">Email only</option>
              <option value="BOTH">In-app + email</option>
            </select>
          </div>
          <div>
            <label htmlFor="admin-message-audience" className={labelCls}>Audience</label>
            <select id="admin-message-audience" name="audience" required className={inputCls}>
              <option value="ONE">One user</option>
              <option value="SELECTED">Selected users</option>
              <option value="ALL">All users</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="admin-message-recipient" className={labelCls}>One recipient</label>
          <select id="admin-message-recipient" name="recipientId" className={inputCls}>
            <option value="">Choose a user</option>
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name} ({user.email})
              </option>
            ))}
          </select>
        </div>

        <fieldset>
          <legend className={labelCls}>Selected recipients</legend>
          <div className="mt-2 max-h-56 overflow-y-auto border border-navy/20 bg-white p-3">
            {users.map((user) => (
              <label key={user.id} className="flex items-start gap-2 border-b border-navy/10 py-2 text-sm last:border-b-0">
                <input type="checkbox" name="recipientIds" value={user.id} className="mt-0.5" />
                <span>
                  <span className="font-medium">{user.name}</span>
                  <span className="block text-xs text-navy/60">{user.email}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <label htmlFor="admin-message-subject" className={labelCls}>Subject</label>
          <input id="admin-message-subject" name="subject" required minLength={3} maxLength={150} className={inputCls} />
        </div>
        <div>
          <label htmlFor="admin-message-body" className={labelCls}>Message</label>
          <textarea id="admin-message-body" name="body" required minLength={2} maxLength={5000} rows={8} className={`${inputCls} resize-y`} />
        </div>
        <label className="flex items-start gap-2 text-sm text-navy/80">
          <input type="checkbox" name="isMarketing" value="true" className="mt-0.5" />
          <span>
            Marketing email
            <span className="block text-xs text-navy/60">Adds an unsubscribe link and skips opted-out users.</span>
          </span>
        </label>
        <button type="submit" disabled={pending} className={primaryBtn}>
          {pending ? "Checking…" : "Preview message"}
        </button>
      </form>

      {preview.status === "error" ? (
        <p role="alert" className="mt-4 text-sm font-medium text-red-700">{preview.message}</p>
      ) : null}

      {preview.status === "preview" ? (
        <section className="mt-8 border border-navy/15 bg-white p-6">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-navy/70">Preview</h2>
          <p className="mt-3 text-sm text-navy/70">
            {preview.recipientCount} recipient{preview.recipientCount === 1 ? "" : "s"} · {preview.channel}
          </p>
          <p className="mt-4 text-lg font-semibold">{preview.subject}</p>
          <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-navy/80">{preview.body}</p>
          <p className="mt-4 text-xs text-navy/60">
            {preview.recipients.map((recipient) => recipient.name).join(", ")}
          </p>

          {preview.recipientCount >= 5 ? (
            <label className="mt-5 flex items-start gap-2 text-sm font-medium text-navy">
              <input
                type="checkbox"
                checked={confirmMany}
                onChange={(event) => setConfirmMany(event.target.checked)}
                className="mt-0.5"
              />
              <span>
                I confirm sending to exactly {preview.recipientCount} recipients.
              </span>
            </label>
          ) : null}

          <button
            type="button"
            disabled={pending || (preview.recipientCount >= 5 && !confirmMany)}
            onClick={sendMessage}
            className={`${primaryBtn} mt-5`}
          >
            {pending ? "Sending…" : "Confirm and send"}
          </button>
        </section>
      ) : null}

      {sendState.status === "error" ? (
        <p role="alert" className="mt-4 text-sm font-medium text-red-700">{sendState.message}</p>
      ) : null}
      {sendState.status === "success" ? (
        <p role="status" className="mt-4 text-sm font-medium text-forest">{sendState.message}</p>
      ) : null}
    </div>
  );
}
