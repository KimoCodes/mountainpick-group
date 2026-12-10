import { Container } from "./Container";

export function PageHeader({ title, lead }: { title: string; lead: string }) {
  return (
    <section className="bg-navy text-ivory">
      <Container className="py-16 sm:py-20 lg:py-24">
        <h1 className="max-w-3xl text-4xl font-semibold leading-[1.1] sm:text-5xl">{title}</h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ivory/80">{lead}</p>
      </Container>
    </section>
  );
}
