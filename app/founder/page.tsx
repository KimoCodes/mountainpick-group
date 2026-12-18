import Image from "next/image";
import Link from "next/link";
import { LogoMark } from "@/components/brand/Logo";
import { pageMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";

export const metadata = pageMetadata({
  title: "Co-Founders",
  description:
    "Meet Batsinda Keynes Benoit and Mbarushimana Fabrice, the co-founders of Tensorafrica.",
  path: "/founder",
});

export default function FounderHubPage() {
  const founders = [siteConfig.founder, siteConfig.coFounder];

  return (
    <div className="bg-[#F1F5FD] px-6 py-16 text-[#0B2A7B] md:py-24">
      <div className="mx-auto max-w-5xl">
        <div className="text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[#1F7BF2]">
            Co-Founders
          </p>
          <h1 className="mt-5 text-4xl font-bold tracking-tight md:text-6xl">
            Two co-founders. One shared vision.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-slate-600">
            Explore each co-founder&apos;s public profile.
          </p>
        </div>

        <div className="mt-12 grid gap-8 md:grid-cols-2">
          {founders.map((founder) => {
            const initials =
              founder.name
                ?.split(/\s+/)
                .map((word) => word[0])
                .join("")
                .slice(0, 2) ?? "TF";

            return (
              <article
                key={founder.name}
                className="rounded-[2.5rem] border border-slate-200 bg-white p-8 text-center shadow-sm md:p-10"
              >
                <div className="relative mx-auto aspect-square w-full max-w-[18rem] overflow-hidden rounded-full bg-[#E8F1FE]">
                  {founder.photo ? (
                    <Image
                      src={founder.photo}
                      alt={founder.photoAlt}
                      fill
                      sizes="(min-width: 768px) 288px, 90vw"
                      className="object-cover object-top"
                    />
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center gap-4">
                      <LogoMark className="h-16 w-16 text-[#1F7BF2]" />
                      <span className="text-lg font-bold">{initials}</span>
                    </div>
                  )}
                </div>
                <p className="mt-6 text-sm font-semibold uppercase tracking-[0.18em] text-[#1F7BF2]">
                  {founder.title ?? "Co-Founder"}
                </p>
                <h2 className="mt-3 text-3xl font-bold">{founder.name}</h2>
                <p className="mt-5 leading-relaxed text-slate-600">
                  {founder.profile.intro}
                </p>
                <Link
                  href={`/founder/${founder.slug}`}
                  className="mt-6 inline-flex rounded-full bg-gradient-to-r from-[#0B2A7B] to-[#1F7BF2] px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90"
                >
                  View public profile
                </Link>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
