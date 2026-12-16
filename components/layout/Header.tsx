// "use client";

// import Link from "next/link";
// import { usePathname } from "next/navigation";
// import { useEffect, useState } from "react";
// import { Logo } from "@/components/brand/Logo";
// import { AccountLink } from "./AccountLink";
// import { NotificationBell } from "@/components/notifications/NotificationBell";
// import { Container } from "./Container";
// import { siteConfig } from "@/lib/site-config";

// export function Header() {
//   const pathname = usePathname();
//   const [scrolled, setScrolled] = useState(false);
//   const onHome = pathname === "/";
//   // Helper defeats TS aliased-condition narrowing of `pathname` inside `overlay`.
//   const isActive = (href: string) => pathname === href;

//   // On the welcome page the header floats over the hero: transparent with light
//   // text at the top, then a solid bar once the page is scrolled. Other routes
//   // keep the standard sticky ivory header.
//   useEffect(() => {
//     if (!onHome) return;
//     const onScroll = () => setScrolled(window.scrollY > 32);
//     onScroll();
//     window.addEventListener("scroll", onScroll, { passive: true });
//     return () => window.removeEventListener("scroll", onScroll);
//   }, [onHome]);

//   const overlay = onHome && !scrolled;
//   // Home: fixed in both states (transparent → solid) so toggling never reflows
//   // the page. Other routes: the original sticky bar.
//   const shell = onHome
//     ? overlay
//       ? "fixed inset-x-0 top-0 bg-transparent"
//       : "fixed inset-x-0 top-0 border-b border-navy/10 bg-ivory/95 backdrop-blur on-light"
//     : "sticky top-0 border-b border-navy/10 bg-ivory/95 backdrop-blur on-light";

//   return (
//     <header className={`${shell} z-40 transition-colors duration-300`}>
//       <Container className="flex min-h-16 flex-wrap items-center justify-between gap-x-4 gap-y-3 py-3 lg:min-h-20 lg:flex-nowrap lg:py-0">
//         <Link
//           href="/"
//           aria-label="Tensorafrica home"
//           className={`shrink-0 transition-colors ${overlay ? "text-ivory" : "text-navy"}`}
//         >
//           <Logo />
//         </Link>

//         <nav
//           aria-label="Primary navigation"
//           className={`flex w-full flex-wrap items-center justify-center gap-x-3 gap-y-1.5 border-t pt-3 text-sm lg:w-auto lg:flex-1 lg:justify-end lg:gap-x-3 lg:border-0 lg:pt-0 xl:gap-x-5 ${
//             overlay ? "border-ivory/25" : "border-navy/10"
//           }`}
//         >
//           {siteConfig.nav.map((item) => (
//             <Link
//               key={item.href}
//               href={item.href}
//               aria-current={isActive(item.href) ? "page" : undefined}
//               className={`whitespace-nowrap font-medium transition-colors ${
//                 overlay
//                   ? isActive(item.href)
//                     ? "text-gold"
//                     : "text-ivory/90 hover:text-gold"
//                   : isActive(item.href)
//                     ? "text-forest"
//                     : "text-navy/80 hover:text-forest"
//               }`}
//             >
//               {item.label}
//             </Link>
//           ))}
//           <Link
//             href="/search"
//             aria-current={isActive("/search") ? "page" : undefined}
//             className={`whitespace-nowrap font-medium transition-colors ${
//               overlay
//                 ? isActive("/search")
//                   ? "text-gold"
//                   : "text-ivory/90 hover:text-gold"
//                 : isActive("/search")
//                   ? "text-forest"
//                   : "text-navy/80 hover:text-forest"
//             }`}
//           >
//             Search
//           </Link>
//           <span className="ml-1 flex items-center gap-1.5">
//             <NotificationBell overlay={overlay} />
//             <AccountLink overlay={overlay} />
//           </span>
//         </nav>
//       </Container>
//     </header>
//   );
// }


// "use client";

// import Link from "next/link";
// import { usePathname } from "next/navigation";
// import { useEffect, useState } from "react";
// import { Logo } from "@/components/brand/Logo";
// import { AccountLink } from "./AccountLink";
// import { NotificationBell } from "@/components/notifications/NotificationBell";
// import { Container } from "./Container";
// import { siteConfig } from "@/lib/site-config";

// /** Links shown directly in the bar; the rest go under "More" so the bar stays short. */
// const VISIBLE_COUNT = 4;

// export function Header() {
//   const pathname = usePathname();
//   const [scrolled, setScrolled] = useState(false);
//   const [menuOpen, setMenuOpen] = useState(false);
//   const onHome = pathname === "/";
//   const isActive = (href: string) => pathname === href;

//   // Home: transparent over the hero, then a solid bar once scrolled.
//   useEffect(() => {
//     if (!onHome) return;
//     const onScroll = () => setScrolled(window.scrollY > 32);
//     onScroll();
//     window.addEventListener("scroll", onScroll, { passive: true });
//     return () => window.removeEventListener("scroll", onScroll);
//   }, [onHome]);

//   // Close the mobile menu after navigating.
//   useEffect(() => setMenuOpen(false), [pathname]);

//   const overlay = onHome && !scrolled && !menuOpen;

//   const shell = onHome
//     ? overlay
//       ? "fixed inset-x-0 top-0 bg-transparent"
//       : "fixed inset-x-0 top-0 border-b border-slate-200/80 bg-[#F1F5FD]/95 backdrop-blur on-light"
//     : "sticky top-0 border-b border-slate-200/80 bg-[#F1F5FD]/95 backdrop-blur on-light";

//   const linkTone = (href: string) =>
//     overlay
//       ? isActive(href)
//         ? "text-gold"
//         : "text-white hover:text-gold"
//       : isActive(href)
//         ? "text-[#1F7BF2]"
//         : "text-[#0B2A7B] hover:text-[#1F7BF2]";

//   const focus =
//     "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1F7BF2]";

//   const items = siteConfig.nav;
//   const primary = items.slice(0, VISIBLE_COUNT);
//   const more = items.slice(VISIBLE_COUNT);

//   return (
//     <header className={`${shell} z-40 transition-colors duration-300`}>
//       <Container className="flex h-20 items-center justify-between gap-4 lg:h-[104px]">
//         <Link
//           href="/"
//           aria-label="Tensorafrica home"
//           className={`shrink-0 transition-colors ${focus} ${overlay ? "text-white" : "text-[#0B2A7B]"}`}
//         >
//           <Logo />
//         </Link>

//         {/* Desktop nav */}
//         <nav aria-label="Primary navigation" className="hidden flex-1 items-center justify-end gap-9 lg:flex">
//           {primary.map((item) => (
//             <Link
//               key={item.href}
//               href={item.href}
//               aria-current={isActive(item.href) ? "page" : undefined}
//               className={`whitespace-nowrap text-[17px] font-medium transition-colors ${focus} ${linkTone(item.href)}`}
//             >
//               {item.label}
//             </Link>
//           ))}

//           {more.length > 0 && (
//             // key remounts the <details> on navigation, which closes it.
//             <details key={pathname} className="group relative">
//               <summary
//                 className={`flex cursor-pointer list-none items-center gap-1.5 whitespace-nowrap text-[17px] font-medium transition-colors [&::-webkit-details-marker]:hidden ${focus} ${
//                   overlay ? "text-white hover:text-gold" : "text-[#0B2A7B] hover:text-[#1F7BF2]"
//                 }`}
//               >
//                 More
//                 <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" className="transition-transform group-open:rotate-180" aria-hidden>
//                   <path d="m6 9 6 6 6-6" />
//                 </svg>
//               </summary>
//               <ul className="absolute right-0 top-full z-50 mt-4 min-w-[220px] rounded-2xl border border-slate-200 bg-white p-2 shadow-lg">
//                 {more.map((item) => (
//                   <li key={item.href}>
//                     <Link
//                       href={item.href}
//                       aria-current={isActive(item.href) ? "page" : undefined}
//                       className={`flex min-h-11 items-center rounded-xl px-4 text-[16px] hover:bg-[#F1F5FD] ${
//                         isActive(item.href) ? "font-medium text-[#1F7BF2]" : "text-[#0B2A7B]"
//                       }`}
//                     >
//                       {item.label}
//                     </Link>
//                   </li>
//                 ))}
//               </ul>
//             </details>
//           )}

//           <Link
//             href="/search"
//             aria-label="Search"
//             aria-current={isActive("/search") ? "page" : undefined}
//             className={`inline-flex h-11 w-11 items-center justify-center rounded-full transition-colors ${focus} ${linkTone("/search")}`}
//           >
//             <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
//               <circle cx="11" cy="11" r="7" />
//               <path d="m20 20-3.5-3.5" />
//             </svg>
//           </Link>

//           <span className="flex items-center gap-3">
//             <NotificationBell overlay={overlay} />
//             <AccountLink overlay={overlay} />
//           </span>
//         </nav>

//         {/* Mobile controls */}
//         <div className="flex items-center gap-2 lg:hidden">
//           <NotificationBell overlay={overlay} />
//           <button
//             type="button"
//             aria-expanded={menuOpen}
//             aria-controls="mobile-nav"
//             aria-label={menuOpen ? "Close menu" : "Open menu"}
//             onClick={() => setMenuOpen((o) => !o)}
//             className={`inline-flex h-11 w-11 items-center justify-center rounded-full ${focus} ${
//               overlay ? "text-white" : "text-[#0B2A7B]"
//             }`}
//           >
//             <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
//               {menuOpen ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
//             </svg>
//           </button>
//         </div>
//       </Container>

//       {menuOpen && (
//         <nav id="mobile-nav" aria-label="Mobile navigation" className="border-t border-slate-200 bg-[#F1F5FD] lg:hidden">
//           <Container className="flex flex-col py-4">
//             {[...items, { label: "Search", href: "/search" }].map((item) => (
//               <Link
//                 key={item.href}
//                 href={item.href}
//                 aria-current={isActive(item.href) ? "page" : undefined}
//                 className={`flex min-h-12 items-center text-[18px] font-medium ${
//                   isActive(item.href) ? "text-[#1F7BF2]" : "text-[#0B2A7B]"
//                 }`}
//               >
//                 {item.label}
//               </Link>
//             ))}
//             <div className="mt-3">
//               <AccountLink overlay={false} />
//             </div>
//           </Container>
//         </nav>
//       )}
//     </header>
//   );
// }



"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { AccountLink } from "./AccountLink";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { Container } from "./Container";
import { siteConfig } from "@/lib/site-config";
import { isChromeHidden } from "@/lib/chrome-routes";

/** Links shown directly in the bar; the rest go under "More" so the bar stays short. */
const VISIBLE_COUNT = 4;

export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const onHome = pathname === "/";
  const isActive = (href: string) => pathname === href;

  // Home: transparent over the hero, then a solid bar once scrolled.
  useEffect(() => {
    if (!onHome) return;
    const onScroll = () => setScrolled(window.scrollY > 32);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [onHome]);

  // Close the mobile menu after navigating.
  useEffect(() => setMenuOpen(false), [pathname]);

  const overlay = onHome && !scrolled && !menuOpen;

  // Must come after every hook above.
  if (isChromeHidden(pathname)) return null;

  const shell = onHome
    ? overlay
      ? "fixed inset-x-0 top-0 bg-transparent"
      : "fixed inset-x-0 top-0 border-b border-slate-200/80 bg-[#F1F5FD]/95 backdrop-blur on-light"
    : "sticky top-0 border-b border-slate-200/80 bg-[#F1F5FD]/95 backdrop-blur on-light";

  const linkTone = (href: string) =>
    overlay
      ? isActive(href)
        ? "text-gold"
        : "text-white hover:text-gold"
      : isActive(href)
        ? "text-[#1F7BF2]"
        : "text-[#0B2A7B] hover:text-[#1F7BF2]";

  const focus =
    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1F7BF2]";

  const items = siteConfig.nav;
  const primary = items.slice(0, VISIBLE_COUNT);
  const more = items.slice(VISIBLE_COUNT);

  return (
    <header className={`${shell} z-40 transition-colors duration-300`}>
      <Container className="flex h-20 items-center justify-between gap-4 lg:h-[104px]">
        <Link
          href="/"
          aria-label="Tensorafrica home"
          className={`shrink-0 transition-colors ${focus} ${overlay ? "text-white" : "text-[#0B2A7B]"}`}
        >
          <Logo />
        </Link>

        {/* Desktop nav */}
        <nav aria-label="Primary navigation" className="hidden flex-1 items-center justify-end gap-9 lg:flex">
          {primary.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={`whitespace-nowrap text-[17px] font-medium transition-colors ${focus} ${linkTone(item.href)}`}
            >
              {item.label}
            </Link>
          ))}

          {more.length > 0 && (
            // key remounts the <details> on navigation, which closes it.
            <details key={pathname} className="group relative">
              <summary
                className={`flex cursor-pointer list-none items-center gap-1.5 whitespace-nowrap text-[17px] font-medium transition-colors [&::-webkit-details-marker]:hidden ${focus} ${
                  overlay ? "text-white hover:text-gold" : "text-[#0B2A7B] hover:text-[#1F7BF2]"
                }`}
              >
                More
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" className="transition-transform group-open:rotate-180" aria-hidden>
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </summary>
              <ul className="absolute right-0 top-full z-50 mt-4 min-w-[220px] rounded-2xl border border-slate-200 bg-white p-2 shadow-lg">
                {more.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={isActive(item.href) ? "page" : undefined}
                      className={`flex min-h-11 items-center rounded-xl px-4 text-[16px] hover:bg-[#F1F5FD] ${
                        isActive(item.href) ? "font-medium text-[#1F7BF2]" : "text-[#0B2A7B]"
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </details>
          )}

          <Link
            href="/search"
            aria-label="Search"
            aria-current={isActive("/search") ? "page" : undefined}
            className={`inline-flex h-11 w-11 items-center justify-center rounded-full transition-colors ${focus} ${linkTone("/search")}`}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
          </Link>

          <span className="flex items-center gap-3">
            <NotificationBell overlay={overlay} />
            <AccountLink overlay={overlay} />
          </span>
        </nav>

        {/* Mobile controls */}
        <div className="flex items-center gap-2 lg:hidden">
          <NotificationBell overlay={overlay} />
          <button
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((o) => !o)}
            className={`inline-flex h-11 w-11 items-center justify-center rounded-full ${focus} ${
              overlay ? "text-white" : "text-[#0B2A7B]"
            }`}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
              {menuOpen ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </Container>

      {menuOpen && (
        <nav id="mobile-nav" aria-label="Mobile navigation" className="border-t border-slate-200 bg-[#F1F5FD] lg:hidden">
          <Container className="flex flex-col py-4">
            {[...items, { label: "Search", href: "/search" }].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={`flex min-h-12 items-center text-[18px] font-medium ${
                  isActive(item.href) ? "text-[#1F7BF2]" : "text-[#0B2A7B]"
                }`}
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-3">
              <AccountLink overlay={false} />
            </div>
          </Container>
        </nav>
      )}
    </header>
  );
}