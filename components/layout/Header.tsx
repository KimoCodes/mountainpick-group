"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/brand/Logo";
import { Container } from "./Container";
import { siteConfig } from "@/lib/site-config";

export function Header() {
  const pathname = usePathname();

  return (
    <header className="on-light sticky top-0 z-40 border-b border-navy/10 bg-ivory/95 backdrop-blur">
      <Container className="flex min-h-16 flex-wrap items-center justify-between gap-x-4 gap-y-3 py-3 lg:min-h-20 lg:flex-nowrap lg:py-0">
        <Link href="/" aria-label="Mountainpick Africa home" className="shrink-0 text-navy">
          <Logo />
        </Link>

        <nav
          aria-label="Primary navigation"
          className="flex w-full flex-wrap items-center justify-center gap-x-3 gap-y-1.5 border-t border-navy/10 pt-3 text-sm lg:w-auto lg:flex-1 lg:justify-end lg:gap-x-3 lg:border-0 lg:pt-0 xl:gap-x-5"
        >
          {siteConfig.nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={pathname === item.href ? "page" : undefined}
              className={`whitespace-nowrap font-medium transition-colors hover:text-forest ${
                pathname === item.href ? "text-forest" : "text-navy/80"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </Container>
    </header>
  );
}
