import type { Metadata } from "next";
import Link from "next/link";
import { Pencil, Plus } from "lucide-react";
import { listAllTeamMembers } from "@/lib/team-members";
import { toggleTeamMemberPublished } from "./actions";

export const metadata: Metadata = { title: "Team" };

export default async function AdminTeamPage() {
  const members = await listAllTeamMembers();

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Team in formation</h1>
          <p className="mt-1 text-sm text-navy/70">
            {members.length} {members.length === 1 ? "member" : "members"} in total.
          </p>
        </div>
        <Link
          href="/admin/team/new"
          className="inline-flex min-h-11 items-center justify-center gap-2 bg-navy px-6 text-sm font-medium text-ivory hover:bg-navy-700"
        >
          <Plus aria-hidden="true" className="h-4 w-4" />
          New team member
        </Link>
      </div>

      {members.length === 0 ? (
        <div className="mt-8 border border-navy/10 bg-white px-6 py-14 text-center">
          <p className="text-lg font-medium">No team members yet.</p>
          <p className="mt-2 text-sm text-navy/70">
            Add the first person to the public Team page.
          </p>
          <Link
            href="/admin/team/new"
            className="mt-6 inline-flex min-h-11 items-center justify-center bg-navy px-6 text-sm font-medium text-ivory"
          >
            New team member
          </Link>
        </div>
      ) : (
        <div className="mt-8 overflow-x-auto border border-navy/10 bg-white">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-navy/10 text-xs uppercase tracking-wider text-navy/70">
                <th scope="col" className="px-4 py-3 font-semibold">Member</th>
                <th scope="col" className="px-4 py-3 font-semibold">Role</th>
                <th scope="col" className="px-4 py-3 font-semibold">Status</th>
                <th scope="col" className="px-4 py-3 font-semibold">Updated</th>
                <th scope="col" className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {members.map((member) => (
                <tr key={member.id} className="border-b border-navy/10 last:border-b-0 hover:bg-ivory/60">
                  <td className="px-4 py-3">
                    <Link href={`/admin/team/${member.id}`} className="font-medium hover:text-forest">
                      {member.name}
                    </Link>
                    <p className="text-xs text-navy/70">/{member.slug}</p>
                  </td>
                  <td className="px-4 py-3 text-navy/75">{member.role}</td>
                  <td className="px-4 py-3">
                    <form action={toggleTeamMemberPublished} className="inline">
                      <input type="hidden" name="id" value={member.id} />
                      <button
                        type="submit"
                        className={`rounded-full border px-2.5 py-1 text-xs font-medium ${
                          member.published
                            ? "border-forest/40 bg-forest/10 text-forest"
                            : "border-navy/20 bg-white text-navy/70"
                        }`}
                      >
                        {member.published ? "Published" : "Draft"}
                      </button>
                    </form>
                  </td>
                  <td className="px-4 py-3 text-xs text-navy/70">
                    {member.updatedAt.toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-3">
                      {member.published ? (
                        <Link
                          href={`/team/${member.slug}`}
                          target="_blank"
                          className="text-xs text-navy/70 hover:text-forest"
                        >
                          View ↗
                        </Link>
                      ) : null}
                      <Link
                        href={`/admin/team/${member.id}`}
                        className="inline-flex items-center gap-1 text-xs font-medium text-navy hover:text-forest"
                      >
                        <Pencil aria-hidden="true" className="h-3.5 w-3.5" />
                        Edit
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
