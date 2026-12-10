import type { Metadata } from "next";
import { ProjectForm } from "@/components/admin/ProjectForm";
import { createProject } from "../actions";
import { listCategorySuggestions } from "@/lib/projects";

export const metadata: Metadata = { title: "New project" };

export default async function NewProjectPage() {
  const categorySuggestions = await listCategorySuggestions();

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-semibold">New project</h1>
      <p className="mt-1 text-sm text-navy/65">Add a project to the public portfolio. It stays hidden until published.</p>
      <div className="mt-8">
        <ProjectForm action={createProject} categorySuggestions={categorySuggestions} submitLabel="Create project" />
      </div>
    </div>
  );
}
