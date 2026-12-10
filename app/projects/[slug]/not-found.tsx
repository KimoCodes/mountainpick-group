import Link from "next/link";
import { Container } from "@/components/layout/Container";

export default function ProjectNotFound() {
  return (
    <section className="bg-ivory py-24 text-navy">
      <Container className="text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-forest">404</p>
        <h1 className="mt-4 text-3xl font-semibold sm:text-4xl">Project not found</h1>
        <p className="mx-auto mt-4 max-w-md text-navy/75">
          This project may have been unpublished, sold, or the address may be incorrect.
        </p>
        <Link
          href="/projects"
          className="mt-8 inline-flex min-h-12 items-center justify-center bg-navy px-7 text-sm font-medium text-ivory transition-colors hover:bg-navy-700"
        >
          Browse all projects
        </Link>
      </Container>
    </section>
  );
}
