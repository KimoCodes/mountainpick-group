import Image from "next/image";
import Link from "next/link";
import { LogoMark } from "@/components/brand/Logo";
import { pageMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";

export const metadata = pageMetadata({
  title: "Mbarushimana Fabrice — Co-Founder",
  description:
    "Meet Mbarushimana Fabrice, co-founder and software developer at Tensorafrica.",
  path: "/founder/mbarushimana-fabrice",
});

export default function FabriceProfilePage() {
  const { name, title, photo, photoAlt, profile } = siteConfig.coFounder;
  const initials =
    name
      ?.split(/\s+/)
      .map((word) => word[0])
      .join("")
      .slice(0, 2) ?? "MF";

  return (
    <div className="bg-[#F1F5FD] text-[#0B2A7B]">
      <header className="relative overflow-hidden bg-[#0B2A7B] px-6 py-20 text-white md:py-28">
        <div
          aria-hidden="true"
          className="absolute -right-20 -top-24 h-80 w-80 rounded-full border-[56px] border-[#1F7BF2]/25"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-24 left-10 h-60 w-60 rounded-full border-[44px] border-[#6FAEFF]/15"
        />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-[1fr_22rem]">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[#6FAEFF]">
              Co-Founder Profile
            </p>
            <h1 className="mt-5 text-4xl font-bold leading-tight tracking-tight md:text-6xl">
              {name ?? "Founder name to be confirmed"}
            </h1>
            <p className="mt-4 text-xl font-medium text-[#6FAEFF]">
              {title ?? "Corporate title to be confirmed"}
            </p>
            <p className="mt-7 max-w-2xl text-lg leading-relaxed text-white/75">
              {profile.intro}
            </p>
          </div>

          <figure className="mx-auto w-full max-w-[22rem]">
            <div className="relative aspect-square overflow-hidden rounded-full border-8 border-white/10 bg-[#E8F1FE] shadow-2xl">
              {photo ? (
                <Image
                  src={photo}
                  alt={photoAlt}
                  fill
                  priority
                  sizes="(min-width: 768px) 352px, 90vw"
                  className="object-cover object-top"
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-4 text-[#0B2A7B]">
                  <LogoMark className="h-20 w-20 text-[#1F7BF2]" />
                  <span className="text-xl font-bold">{initials}</span>
                </div>
              )}
            </div>
          </figure>
        </div>
      </header>

      <main>
        <section className="px-6 py-16 md:py-24">
          <div className="mx-auto max-w-5xl">
            <div className="grid gap-10 md:grid-cols-[14rem_1fr]">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#1F7BF2]">
                  Software Developer
                </p>
                <h2 className="mt-4 text-3xl font-bold tracking-tight">
                  Building Tensorafrica&apos;s technology
                </h2>
              </div>
              <div className="space-y-6 text-lg leading-relaxed text-slate-600">
                <p>
                  Mbarushimana Fabrice is a co-founder and software developer at
                  Tensorafrica, helping build the technology and digital products
                  that support the group&apos;s long-term vision.
                </p>
                <p>
                  As a co-founder, Fabrice shares equal responsibility for
                  Tensorafrica&apos;s formation, direction, and future.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="border-y border-slate-200 bg-white px-6 py-16 md:py-24">
          <div className="mx-auto max-w-5xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#1F7BF2]">
              At Tensorafrica
            </p>
            <h2 className="mt-4 text-3xl font-bold tracking-tight md:text-4xl">
              Technology with long-term purpose
            </h2>
            <div className="mt-10 grid gap-6 sm:grid-cols-2">
              <article className="rounded-[2rem] border border-slate-200 bg-[#F1F5FD] p-7">
                <h3 className="text-xl font-bold">Software Development</h3>
                <p className="mt-3 leading-relaxed text-slate-600">
                  Building the digital technology and products that support
                  Tensorafrica&apos;s platform.
                </p>
              </article>
              <article className="rounded-[2rem] border border-slate-200 bg-[#F1F5FD] p-7">
                <h3 className="text-xl font-bold">Co-Founder Leadership</h3>
                <p className="mt-3 leading-relaxed text-slate-600">
                  Helping shape Tensorafrica&apos;s formation, direction, and
                  long-term vision.
                </p>
              </article>
            </div>
          </div>
        </section>

        <section className="px-6 py-16 md:py-24">
          <div className="mx-auto max-w-5xl text-center">
            <Link
              href="/founder"
              className="inline-flex rounded-full bg-gradient-to-r from-[#0B2A7B] to-[#1F7BF2] px-7 py-3 text-sm font-semibold text-white"
            >
              View both co-founders
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
