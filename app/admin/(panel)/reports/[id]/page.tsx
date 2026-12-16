import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { getReport } from "@/lib/collaboration";
import {
  REPORT_REASON_LABELS,
  REPORT_TARGET_LABELS,
} from "@/lib/collab-validation";
import { ReportStatusChip } from "@/components/admin/ReportChips";
import { setReportStatus } from "@/app/admin/(panel)/reports/actions";

export const metadata: Metadata = { title: "Report detail" };

const inputCls =
  "mt-1.5 block w-full border border-navy/30 bg-white px-4 py-2.5 text-base text-navy focus:outline-none focus:ring-1 focus:ring-navy";

function targetHref(targetType: string, targetId: string): string | null {
  if (targetType === "user") return `/developers/${targetId}`;
  if (targetType === "project") return `/collaboration/${targetId}`;
  return null;
}

export default async function ReportDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const report = await getReport(id);
  if (!report) notFound();

  const href = targetHref(report.targetType, report.targetId);
  const isReported =
    report.targetType === "user" || report.targetType === "project";

  return (
    <div className="max-w-3xl">
      <Link href="/admin/reports" className="text-sm font-medium text-forest hover:underline">
        ← Reports
      </Link>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-semibold">Report details</h1>
        <ReportStatusChip status={report.status} />
      </div>

      <dl className="mt-6 grid grid-cols-1 gap-4 border border-navy/10 bg-white p-6 sm:grid-cols-2">
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wider text-navy/60">Target</dt>
          <dd className="mt-1 text-navy/85">
            {REPORT_TARGET_LABELS[report.targetType as keyof typeof REPORT_TARGET_LABELS] ?? report.targetType}
            {isReported && href ? (
              <Link
                href={href}
                className="ml-2 inline-flex items-center gap-1 text-sm font-medium text-forest underline-offset-4 hover:underline"
              >
                View <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
              </Link>
            ) : (
              <span className="ml-2 break-all font-mono text-xs text-navy/50">{report.targetId}</span>
            )}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wider text-navy/60">Reason</dt>
          <dd className="mt-1 text-navy/85">
            {REPORT_REASON_LABELS[report.reason as keyof typeof REPORT_REASON_LABELS] ?? report.reason}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wider text-navy/60">Reported by</dt>
          <dd className="mt-1 text-navy/85">
            {report.reporter.name}{" "}
            <span className="text-sm text-navy/55">({report.reporter.email})</span>
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wider text-navy/60">Submitted</dt>
          <dd className="mt-1 text-navy/85">
            {report.createdAt.toLocaleString("en-GB", {
              day: "numeric",
              month: "long",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="text-xs font-semibold uppercase tracking-wider text-navy/60">Details from reporter</dt>
          <dd className="mt-1 whitespace-pre-wrap text-navy/85">
            {report.details ?? "No details provided."}
          </dd>
        </div>
        {report.resolution ? (
          <div className="sm:col-span-2 border-t border-navy/10 pt-4">
            <dt className="text-xs font-semibold uppercase tracking-wider text-navy/60">Moderation note</dt>
            <dd className="mt-1 whitespace-pre-wrap text-navy/85">{report.resolution}</dd>
          </div>
        ) : null}
      </dl>

      <section className="mt-6 border border-navy/10 bg-white p-6">
        <h2 className="text-lg font-semibold">Moderation</h2>
        <p className="mt-1 text-sm text-navy/70">
          Resolve the report (action taken) or dismiss it (no action needed). The status and note are
          recorded here.
        </p>
        <form action={setReportStatus} className="mt-4">
          <input type="hidden" name="id" value={report.id} />
          <label htmlFor="resolution" className="text-sm font-medium text-navy">
            Note (optional for dismiss, recommended for resolve)
          </label>
          <textarea
            id="resolution"
            name="resolution"
            rows={3}
            defaultValue={report.resolution ?? ""}
            placeholder="e.g. Warned the user and removed the content."
            className={inputCls}
          />
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="submit"
              name="status"
              value="RESOLVED"
              className="inline-flex min-h-11 items-center justify-center bg-forest px-6 text-sm font-medium text-ivory transition-colors hover:bg-forest/90"
            >
              Mark resolved
            </button>
            <button
              type="submit"
              name="status"
              value="DISMISSED"
              className="inline-flex min-h-11 items-center justify-center border border-navy/30 px-6 text-sm font-medium text-navy transition-colors hover:bg-ivory"
            >
              Dismiss
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
