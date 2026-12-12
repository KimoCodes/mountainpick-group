import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { Container } from "./Container";
import { siteConfig } from "@/lib/site-config";

export function Footer() {
  return (
    <footer className="bg-navy-900 text-ivory/80">
      <Container className="grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo className="text-ivory" />
          <p className="mt-5 max-w-sm text-sm leading-relaxed">{siteConfig.tagline}</p>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-ivory/70">
            Mountainpick Africa is being established. {siteConfig.status}
          </p>
        </div>
        <nav aria-label="Footer">
          <p className="mb-4 text-sm font-semibold text-ivory">Explore</p>
          <ul className="space-y-0 text-sm">
            {siteConfig.nav.map((i) => (
              <li key={i.href}>
                <Link href={i.href} className="inline-flex min-h-11 min-w-11 items-center hover:text-gold">
                  {i.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/track" className="inline-flex min-h-11 min-w-11 items-center hover:text-gold">
                Track an inquiry
              </Link>
            </li>
          </ul>
        </nav>
        <nav aria-label="Legal">
          <p className="mb-4 text-sm font-semibold text-ivory">Legal</p>
          <ul className="space-y-0 text-sm">
            {siteConfig.legalNav.map((i) => (
              <li key={i.href}>
                <Link href={i.href} className="inline-flex min-h-11 min-w-11 items-center hover:text-gold">
                  {i.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </Container>
      <div className="border-t border-ivory/10">
        <Container className="py-6 text-xs text-ivory/60">
          © {new Date().getFullYear()} Mountainpick Africa. All rights reserved.
        </Container>
      </div>
    </footer>
  );
}
