"use client";

import { acceptProposal, declineProposal } from "@/app/dashboard/requests/actions";

type Props = {
  requestId: string;
  proposalId: string;
};

/** Accept / decline buttons for the proposal awaiting the client's response. */
export function ProposalRespondButtons({ requestId, proposalId }: Props) {
  return (
    <div className="mt-5 flex flex-wrap gap-3">
      <form
        action={acceptProposal}
        onSubmit={(e) => {
          if (!window.confirm("Accept this proposal? This starts the engagement and contracts the work described.")) {
            e.preventDefault();
          }
        }}
      >
        <input type="hidden" name="requestId" value={requestId} />
        <input type="hidden" name="proposalId" value={proposalId} />
        <button
          type="submit"
          className="inline-flex min-h-11 items-center justify-center bg-forest px-6 text-sm font-medium text-ivory transition-colors hover:bg-navy"
        >
          Accept proposal
        </button>
      </form>
      <form
        action={declineProposal}
        onSubmit={(e) => {
          if (!window.confirm("Decline this proposal? You can still receive a revised one later.")) {
            e.preventDefault();
          }
        }}
      >
        <input type="hidden" name="requestId" value={requestId} />
        <input type="hidden" name="proposalId" value={proposalId} />
        <button
          type="submit"
          className="inline-flex min-h-11 items-center justify-center border border-navy/25 px-6 text-sm font-medium text-navy transition-colors hover:border-red-700 hover:text-red-800"
        >
          Decline
        </button>
      </form>
    </div>
  );
}
