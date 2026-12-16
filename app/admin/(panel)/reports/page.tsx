import type { Metadata } from "next";
import Link from "next/link";
import { listReports } from "@/lib/collaboration";
import {
  REPORT_REASON_LABELS,
  REPORT_TARGET_LABELS,
  type ReportStatus,
} from "@/lib/collab-validation";
import { ReportStatusChip } from "@/components/admin/ReportChips";

export const metadata: Metadata = { title: "Reports" };

const FILTERS: { label: string; value: string }[] = [
  { label: "Open", value: "OPEN" },
  { label: "Resolved", value: "RESOLVED" },
  { label: "Dismissed", value: "DISMISSED" },
];

function reasonLabel(reason: string): string {
  return (
    REPORT_REASON_LABELS[reason as keyof typeof REPORT_REASON_LABELS] ?? reason
  );
}

export default async function ReportsQueuePage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const params = await searchParams;
  const status =
    params.status === "RESOLVED" || params.status === "DISMISSED" ? params.status : "OPEN";
  const reports = await listReports(status as ReportStatus);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold">Reports</h1>
          <p className="mt-1 text-navy/70">User-submitted reports awaiting moderation.</p>
        </div>
        <nav aria-label="Report status" className="flex gap-2">
          {FILTERS.map((f) => (
            <Link
              key={f.value}
              href={`/admin/reports?status=${f.value}`}
              className={`rounded-full border px-3 py-1 text-sm font-medium transition-colors ${status === f.value ? "border-navy bg-navy text-ivory" : "border-navy/25 bg-white text-navy/70 hover:border-forest hover:text-forest"}`}
            >
              {f.label}
            </Link>
          ))}
        </nav>
      </div>

      {reports.length === 0 ? (
        <div className="mt-8 border border-dashed border-navy/20 bg-white p-10 text-center text-navy/70">
          No {status.toLowerCase()} reports.
        </div>
      ) : (
        <ul className="mt-8 space-y-3">
          {reports.map((r) => (
            <li key={r.id}>
              <Link
                href={`/admin/reports/${r.id}`}
                className="flex flex-wrap items-center justify-between gap-3 border border-navy/10 bg-white p-5 transition-colors hover:border-forest"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-navy">
                      {REPORT_TARGET_LABELS[r.targetType as keyof typeof REPORT_TARGET_LABELS] ?? r.targetType}
                    </span>
                    <span className="text-sm text-navy/50">·</span>
                    <span className="text-sm font-medium text-navy/80">{reasonLabel(r.reason)}</span>
                    <ReportStatusChip status={r.status} />
                  </div>
                  <p className="mt-1 line-clamp-2 text-sm text-navy/65">
                    {r.details ?? "No details provided."}
                  </p>
                  <p className="mt-1 text-xs text-navy/55">
                    From {r.reporter.name} ·{" "}
                    {r.createdAt.toLocaleString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
                <span className="text-sm font-medium text-forest">Review →</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
