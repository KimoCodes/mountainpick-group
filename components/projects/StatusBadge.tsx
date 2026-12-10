import { PROJECT_STATUS_LABELS, PROJECT_STATUS_MEANINGS, type ProjectStatus } from "@/lib/project-validation";

const styles: Record<ProjectStatus, string> = {
  ONGOING: "border border-forest/40 bg-forest/10 text-forest",
  IN_PROGRESS: "border border-navy/25 bg-navy/10 text-navy",
  AVAILABLE: "bg-gold text-navy",
  SOLD: "bg-navy text-ivory",
  COMPLETED: "border border-navy/15 bg-ivory-200 text-navy/70",
};

export function StatusBadge({ status, className = "" }: { status: ProjectStatus; className?: string }) {
  return (
    <span
      title={PROJECT_STATUS_MEANINGS[status]}
      className={`inline-flex items-center px-2.5 py-1 text-xs font-semibold uppercase tracking-wide ${styles[status]} ${className}`}
    >
      {PROJECT_STATUS_LABELS[status]}
    </span>
  );
}
