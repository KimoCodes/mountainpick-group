import Image from "next/image";
import { Container } from "@/components/layout/Container";
import { Reveal } from "@/components/ui/Reveal";

const HIGHLIGHTS = [
  {
    title: "Create custom software",
    text: "Describe the work you need, receive a proposal and follow milestones from review to delivery.",
    image: "/images/technologyPhoto1.jpeg",
  },
  {
    title: "Sell software",
    text: "Submit your software for review and make approved listings available to buyers.",
    image: "/images/technologPhoto2.jpeg",
  },
  {
    title: "Collaborate with developers",
    text: "Find open projects, agree the terms and build together with the right people.",
    image: "/images/hero-founder.jpg",
  },
] as const;

export function ThreeWays() {
  return (
    <section
      aria-labelledby="platform-ways-heading"
      className="bg-[#0B2A7B] py-20 text-white sm:py-24"
    >
      <Container>
        <div className="grid gap-10 md:grid-cols-[0.9fr_2.1fr] md:items-end">
          <Reveal>
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/50 px-4 py-2 text-sm font-semibold">
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-white" />
                One platform
              </span>
              <h2
                id="platform-ways-heading"
                className="mt-5 max-w-md text-2xl font-bold leading-tight sm:text-3xl"
              >
                Three practical ways to use Tensorafrica
              </h2>
            </div>
          </Reveal>

          <div className="grid gap-4 md:grid-cols-3">
            {HIGHLIGHTS.map((item, index) => (
              <Reveal key={item.title} delay={index * 120} className="h-full">
                <article className="relative h-[440px] overflow-hidden rounded-md">
                  <Image
                    src={item.image}
                    alt=""
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-b from-[#0B2A7B]/35 to-[#0B2A7B]"
                  />
                  <div className="absolute inset-x-0 bottom-0 z-10 p-5">
                    <h3 className="text-base font-bold">{item.title}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-white/75">
                      {item.text}
                    </p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
