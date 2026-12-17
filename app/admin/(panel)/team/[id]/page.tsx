import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TeamMemberForm } from "@/components/admin/TeamMemberForm";
import { DeleteTeamMemberButton } from "@/components/admin/DeleteTeamMemberButton";
import { getTeamMemberById } from "@/lib/team-members";
import { updateTeamMember } from "../actions";

export const metadata: Metadata = { title: "Edit team member" };

export default async function EditTeamMemberPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const member = await getTeamMemberById(id);
  if (!member) notFound();
  const action = updateTeamMember.bind(null, member.id);

  return (
    <div className="max-w-3xl">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">{member.name}</h1>
          <p className="mt-1 text-sm text-navy/70">
            {member.role} · {member.published ? "Published" : "Draft"}
          </p>
        </div>
        <div className="flex items-center gap-4">
          {member.published ? (
            <Link
              href={`/team/${member.slug}`}
              target="_blank"
              className="text-sm font-medium text-forest underline-offset-4 hover:underline"
            >
              View public page ↗
            </Link>
          ) : null}
          <Link href="/admin/team" className="text-sm text-navy/70 underline-offset-4 hover:underline">
            All team members
          </Link>
        </div>
      </div>

      <div className="mt-8">
        <TeamMemberForm
          action={action}
          initial={{
            id: member.id,
            name: member.name,
            slug: member.slug,
            role: member.role,
            description: member.description,
            bio: member.bio,
            photoUrl: member.photoUrl,
            sortOrder: member.sortOrder,
            published: member.published,
          }}
          submitLabel="Save changes"
        />
      </div>

      <div className="mt-14 border border-red-800/25 bg-white p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-red-900">Danger zone</h2>
        <p className="mt-2 text-sm text-navy/70">
          Deleting removes this member from the public site. This cannot be undone.
        </p>
        <div className="mt-4">
          <DeleteTeamMemberButton id={member.id} />
        </div>
      </div>
    </div>
  );
}
