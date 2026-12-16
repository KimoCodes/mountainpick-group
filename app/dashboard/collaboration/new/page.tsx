import type { Metadata } from "next";
import Link from "next/link";
import { requireRole } from "@/lib/admin-auth";
import { db } from "@/lib/db";
import { CollabProjectForm } from "@/components/collaboration/CollabProjectForm";

export const metadata: Metadata = { title: "New collaboration project" };

export default async function NewCollaborationProjectPage() {
  const session = await requireRole("developer");

  // Optional showcase links: the developer's own marketplace listings.
  const listings = await db.listing.findMany({
    where: { submitterId: session.user.id, archived: false },
    orderBy: { updatedAt: "desc" },
    take: 20,
    select: { id: true, title: true },
  });

  return (
    <div className="max-w-3xl">
      <Link href="/dashboard/collaboration" className="text-sm font-medium text-forest hover:underline">
        ← My collaborations
      </Link>
      <div className="mt-4 mb-8">
        <h1 className="text-3xl font-semibold">New collaboration project</h1>
        <p className="mt-2 max-w-2xl text-navy/70">
          Describe the project, the roles and skills you need, and your terms. It appears on the public
          collaboration board until you close it.
        </p>
      </div>
      <CollabProjectForm listings={listings} />
    </div>
  );
}
