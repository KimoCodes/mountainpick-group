import {
  SERVICE_REQUEST_STATUS_LABELS,
  type ServiceRequestStatus,
} from "@/lib/service-request-validation";
import { PROPOSAL_STATUS_LABELS, type ProposalStatus } from "@/lib/proposal-validation";
import {
  ENGAGEMENT_STATUS_LABELS,
  type EngagementStatus,
  MILESTONE_STATUS_LABELS,
  type MilestoneStatus,
  INVOICE_STATUS_LABELS,
  type InvoiceStatus,
} from "@/lib/engagement-validation";

// Shared status pills for the custom development line (server-compatible).

const requestStyles: Record<ServiceRequestStatus, string> = {
  SUBMITTED: "bg-gold text-navy",
  IN_REVIEW: "border border-navy/25 bg-navy/10 text-navy",
  PROPOSED: "border border-forest/40 bg-forest/10 text-forest",
  ACCEPTED: "bg-forest text-ivory",
  DECLINED: "border border-red-700/40 bg-red-700/10 text-red-800",
  CLOSED: "border border-navy/15 bg-ivory-200 text-navy/70",
};

export function RequestStatusChip({ status, className = "" }: { status: ServiceRequestStatus; className?: string }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-1 text-xs font-semibold uppercase tracking-wide ${requestStyles[status]} ${className}`}>
      {SERVICE_REQUEST_STATUS_LABELS[status]}
    </span>
  );
}

const proposalStyles: Record<ProposalStatus, string> = {
  SENT: "bg-gold text-navy",
  ACCEPTED: "bg-forest text-ivory",
  DECLINED: "border border-red-700/40 bg-red-700/10 text-red-800",
  WITHDRAWN: "border border-navy/15 bg-ivory-200 text-navy/70",
};

export function ProposalStatusChip({ status, className = "" }: { status: ProposalStatus; className?: string }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-1 text-xs font-semibold uppercase tracking-wide ${proposalStyles[status]} ${className}`}>
      {PROPOSAL_STATUS_LABELS[status]}
    </span>
  );
}

const engagementStyles: Record<EngagementStatus, string> = {
  ACTIVE: "border border-forest/40 bg-forest/10 text-forest",
  COMPLETED: "bg-navy text-ivory",
  CANCELLED: "border border-navy/15 bg-ivory-200 text-navy/70",
};

export function EngagementStatusChip({ status, className = "" }: { status: EngagementStatus; className?: string }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-1 text-xs font-semibold uppercase tracking-wide ${engagementStyles[status]} ${className}`}>
      {ENGAGEMENT_STATUS_LABELS[status]}
    </span>
  );
}

const milestoneStyles: Record<MilestoneStatus, string> = {
  PENDING: "border border-navy/15 bg-ivory-200 text-navy/70",
  IN_PROGRESS: "bg-gold text-navy",
  COMPLETED: "bg-forest text-ivory",
};

export function MilestoneStatusChip({ status, className = "" }: { status: MilestoneStatus; className?: string }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-1 text-xs font-semibold uppercase tracking-wide ${milestoneStyles[status]} ${className}`}>
      {MILESTONE_STATUS_LABELS[status]}
    </span>
  );
}

const invoiceStyles: Record<InvoiceStatus, string> = {
  DRAFT: "border border-navy/15 bg-ivory-200 text-navy/70",
  SENT: "bg-gold text-navy",
  PAID: "bg-forest text-ivory",
  VOID: "border border-red-700/40 bg-red-700/10 text-red-800",
};

export function InvoiceStatusChip({ status, className = "" }: { status: InvoiceStatus; className?: string }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-1 text-xs font-semibold uppercase tracking-wide ${invoiceStyles[status]} ${className}`}>
      {INVOICE_STATUS_LABELS[status]}
    </span>
  );
}
