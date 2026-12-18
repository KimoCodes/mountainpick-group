import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/admin-auth";
import { getProfileForUser } from "@/lib/profiles";
import { ProfileForm } from "@/components/profile/ProfileForm";
import { DeleteAccountForm } from "@/components/profile/DeleteAccountForm";
import { MARKETPLACE_COMMISSION_PERCENT } from "@/lib/commission";

export const metadata: Metadata = { title: "My profile" };

export default async function ProfilePage() {
  const session = await requireUser();
  const isDeveloper = session.user.role === "developer";
  const profile = isDeveloper ? await getProfileForUser(session.user.id) : null;

  if (!isDeveloper) {
    return (
      <>
        <div className="mb-8">
          <h1 className="text-3xl font-semibold">My profile</h1>
          <p className="mt-2 max-w-2xl text-navy/70">
            Public developer profiles are part of the developer marketplace.
          </p>
        </div>
        <div className="max-w-2xl border border-navy/10 bg-white p-6">
          <p className="text-navy/80">
            Your account is signed up as <span className="font-semibold">{session.user.role}</span>. Profiles on the
            developer directory are available on <span className="font-semibold">developer</span> accounts — sign up
            for a developer account or contact us to switch.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href="/developers"
              className="inline-flex min-h-11 items-center justify-center border border-navy/25 px-5 text-sm font-medium text-navy transition-colors hover:border-forest hover:text-forest"
            >
              Browse the directory
            </Link>
            <Link
              href="/contact"
              className="inline-flex min-h-11 items-center justify-center bg-navy px-5 text-sm font-medium text-ivory transition-colors hover:bg-navy-700"
            >
              Contact us
            </Link>
          </div>
        </div>
        <div className="mt-10 max-w-2xl">
          <DeleteAccountForm />
        </div>
      </>
    );
  }

  return (
    <>
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold">My profile</h1>
          <p className="mt-2 max-w-2xl text-navy/70">
            Your public page on the developer directory — how investors, buyers and fellow developers find you. A
            fixed {MARKETPLACE_COMMISSION_PERCENT}% platform commission applies to completed marketplace sales.
          </p>
        </div>
        {profile ? (
          <Link
            href={`/developers/${session.user.id}`}
            className="inline-flex min-h-12 items-center justify-center border border-navy/25 px-6 text-[0.95rem] font-medium text-navy transition-colors hover:border-forest hover:text-forest"
          >
            View public page ↗
          </Link>
        ) : null}
      </div>
      <div className="max-w-2xl">
        <ProfileForm values={profile} />
        <p className="mt-4 text-sm text-navy/70">
          Projects you submit from <Link href="/dashboard/projects" className="font-medium text-forest underline-offset-4 hover:underline">My projects</Link>{" "}
          appear on your public page once approved and published.
        </p>
      </div>
      <div className="mt-10 max-w-2xl">
        <DeleteAccountForm />
      </div>
    </>
  );
}
