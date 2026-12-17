import type { Metadata } from "next";
import { TeamMemberForm } from "@/components/admin/TeamMemberForm";
import { createTeamMember } from "../actions";

export const metadata: Metadata = { title: "New team member" };

export default function NewTeamMemberPage() {
  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-semibold">New team member</h1>
      <p className="mt-1 text-sm text-navy/70">
        Add a person to the public Team page. It stays hidden until published.
      </p>
      <div className="mt-8">
        <TeamMemberForm action={createTeamMember} submitLabel="Create team member" />
      </div>
    </div>
  );
}
