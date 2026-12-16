import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/admin-auth";
import { SellerSubmissionForm } from "@/components/forms/SellerSubmissionForm";
import { COMMISSION_TERMS } from "@/lib/commission";

export const metadata: Metadata = { title: "Submit a project" };

export default async function NewProjectPage() {
  const session = await requireUser();

  return (
    <>
      <Link href="/dashboard/projects" className="text-sm font-medium text-forest hover:underline">
        ← My projects
      </Link>
      <div className="mt-4 mb-8">
        <h1 className="text-3xl font-semibold">Submit a project</h1>
        <p className="mt-2 max-w-2xl text-navy/70">
          Your submission is linked to your account and reviewed by the team. Approved projects are published as
          marketplace listings where buyers and investors browse.
        </p>
      </div>

      <div className="grid grid-cols-1 max-w-5xl gap-10 lg:grid-cols-[1.5fr_1fr]">
        <SellerSubmissionForm initial={{ name: session.user.name, email: session.user.email }} />
        <aside className="space-y-6">
          <div className="border border-navy/15 bg-ivory p-5">
            <h2 className="text-lg font-semibold">How review works</h2>
            <ol className="mt-3 space-y-3 text-sm leading-relaxed text-navy/80">
              <li>
                <span className="font-semibold">1. You submit</span> — with an ownership confirmation. You keep a
                tracking code.
              </li>
              <li>
                <span className="font-semibold">2. We review</span> — the team checks the details and may leave a
                note on this page.
              </li>
              <li>
                <span className="font-semibold">3. It goes live</span> — approved projects are published to the
                marketplace and appear on your public profile.
              </li>
            </ol>
          </div>
          <div className="border border-navy/10 bg-white p-5">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-navy/70">Commission</h2>
            <p className="mt-2 text-sm leading-relaxed text-navy/75">{COMMISSION_TERMS}</p>
          </div>
        </aside>
      </div>
    </>
  );
}
