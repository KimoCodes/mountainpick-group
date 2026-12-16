import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/admin-auth";
import { ServiceRequestForm } from "@/components/forms/ServiceRequestForm";
import { createRequest } from "@/app/dashboard/requests/actions";

export const metadata: Metadata = { title: "New request" };

export default async function NewRequestPage() {
  const session = await requireUser();

  return (
    <>
      <div className="mb-8">
        <Link href="/dashboard/requests" className="text-sm font-medium text-forest hover:underline">
          ← All requests
        </Link>
        <h1 className="mt-3 text-3xl font-semibold">New service request</h1>
        <p className="mt-2 max-w-2xl text-navy/70">
          Tell us what you want built. We review every request and respond with a proposal you can accept
          or decline from this dashboard.
        </p>
      </div>

      <div className="max-w-2xl border border-navy/10 bg-white p-6 sm:p-8">
        <ServiceRequestForm
          action={createRequest}
          mode="dashboard"
          defaults={{ name: session.user.name, email: session.user.email }}
          submitLabel="Submit request"
        />
      </div>
    </>
  );
}
