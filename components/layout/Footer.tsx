// import Link from "next/link";
// import { Logo } from "@/components/brand/Logo";
// import { Container } from "./Container";
// import { siteConfig } from "@/lib/site-config";

// export function Footer() {
//   return (
//     <footer className="bg-navy-900 text-ivory/80">
//       <Container className="grid grid-cols-1 gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
//         <div>
//           <Logo className="text-ivory" />
//           <p className="mt-5 max-w-sm text-sm leading-relaxed">{siteConfig.tagline}</p>
//           <p className="mt-3 max-w-sm text-sm leading-relaxed text-ivory/70">
//             Tensorafrica is being established. {siteConfig.status}
//           </p>
//         </div>
//         <nav aria-label="Footer">
//           <p className="mb-4 text-sm font-semibold text-ivory">Explore</p>
//           <ul className="space-y-0 text-sm">
//             {siteConfig.nav.map((i) => (
//               <li key={i.href}>
//                 <Link href={i.href} className="inline-flex min-h-11 min-w-11 items-center hover:text-gold">
//                   {i.label}
//                 </Link>
//               </li>
//             ))}
//             <li>
//               <Link href="/track" className="inline-flex min-h-11 min-w-11 items-center hover:text-gold">
//                 Track an inquiry
//               </Link>
//             </li>
//           </ul>
//         </nav>
//         <nav aria-label="Legal">
//           <p className="mb-4 text-sm font-semibold text-ivory">Legal</p>
//           <ul className="space-y-0 text-sm">
//             {siteConfig.legalNav.map((i) => (
//               <li key={i.href}>
//                 <Link href={i.href} className="inline-flex min-h-11 min-w-11 items-center hover:text-gold">
//                   {i.label}
//                 </Link>
//               </li>
//             ))}
//           </ul>
//         </nav>
//       </Container>
//       <div className="border-t border-ivory/10">
//         <Container className="py-6 text-xs text-ivory/60">
//           © {new Date().getFullYear()} Tensorafrica. All rights reserved.
//         </Container>
//       </div>
//     </footer>
//   );
// }


import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { Container } from "./Container";
import { siteConfig } from "@/lib/site-config";

/* Short, curated groups (max 5 each) so the footer never turns into a long list.
   Edit these arrays to change what appears. */
const QUICK_LINKS = [
  { label: "Projects", href: "/projects" },
  { label: "Partners", href: "/partners" },
  { label: "Developers", href: "/developers" },
  { label: "Founders", href: "/founder" },
  { label: "Governance", href: "/governance" },
];

const FEATURED = [
  { label: "Search the marketplace", href: "/search" },
  { label: "Sell a project", href: "/sell" },
  { label: "Start a project", href: "/start-a-project" },
  { label: "Track an inquiry", href: "/track" },
];

const GET_INVOLVED = [
  { label: "Login", href: "/login" },
  { label: "Create account", href: "/signup" },
  { label: "Partner With Us", href: "/partners" },
];

/** Fill in your real profiles; entries without an href are not rendered. */
const SOCIALS: { label: "X" | "LinkedIn" | "Instagram"; href: string }[] = [
  // { label: "X", href: "https://x.com/tensorafrica" },
  // { label: "LinkedIn", href: "https://www.linkedin.com/company/tensorafrica" },
  // { label: "Instagram", href: "https://www.instagram.com/tensorafrica" },
];

const focus =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F7BF2]";
const linkClass = `inline-flex min-h-12 items-center text-[17px] text-[#0B2A7B] transition-colors hover:text-[#1F7BF2] ${focus}`;
const pillClass = `inline-flex h-[52px] items-center rounded-full border border-slate-200 bg-white px-6 text-[17px] text-[#1F7BF2] shadow-[0_1px_3px_rgba(11,42,123,0.08)] transition hover:border-[#1F7BF2] ${focus}`;
const headingClass = "mb-5 text-[20px] font-semibold text-slate-900";

function SocialIcon({ label }: { label: "X" | "LinkedIn" | "Instagram" }) {
  const common = { width: 28, height: 28, viewBox: "0 0 24 24", "aria-hidden": true } as const;
  if (label === "X")
    return (
      <svg {...common} fill="currentColor">
        <path d="M18.2 2h3.4l-7.4 8.5L23 22h-6.8l-5.3-7-6.1 7H1.4l7.9-9.1L1 2h7l4.8 6.4L18.2 2Zm-1.2 18h1.9L7 3.9H5L17 20Z" />
      </svg>
    );
  if (label === "LinkedIn")
    return (
      <svg {...common} fill="currentColor">
        <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4v11.5H3V9.75Zm6.5 0h3.8v1.6h.06c.53-1 1.82-2.05 3.75-2.05 4 0 4.74 2.64 4.74 6.07v5.88h-4v-5.2c0-1.24-.02-2.84-1.73-2.84-1.73 0-2 1.35-2 2.75v5.29h-4V9.75Z" />
      </svg>
    );
  return (
    <svg {...common} fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function Footer({
  newsletterAction,
}: {
  /** Server action that receives `email`. Until it is provided the button stays disabled. */
  newsletterAction?: (formData: FormData) => void | Promise<void>;
}) {
  const socials = SOCIALS.filter((s) => s.href);

  return (
    <footer className="bg-[#F1F5FD] text-[#0B2A7B]">
      <Container className="pt-20">
        {/* Newsletter card */}
        <section
          aria-labelledby="newsletter-heading"
          className="rounded-[24px] bg-[#E9EDF6] px-6 py-14 text-center"
        >
          <h2 id="newsletter-heading" className="text-[22px] font-normal text-[#0B2A7B] sm:text-[24px]">
            Keep me updated on news, events, and offers from the Tensorafrica ecosystem.
          </h2>
          <form
            action={newsletterAction}
            className="mx-auto mt-7 flex w-full max-w-[760px] items-center rounded-full bg-white shadow-[0_1px_3px_rgba(11,42,123,0.06)] focus-within:ring-2 focus-within:ring-[#1F7BF2]/30"
          >
            <label htmlFor="footer-email" className="sr-only">
              Email address
            </label>
            <input
              id="footer-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="Enter your email address"
              className="h-[54px] min-w-0 flex-1 rounded-full bg-transparent px-6 text-[17px] text-[#0B2A7B] outline-none placeholder:text-slate-500"
            />
            <button
              type="submit"
              disabled={!newsletterAction}
              className={`-ml-4 h-[54px] shrink-0 rounded-full border border-slate-200 bg-white px-7 text-[17px] font-medium text-[#1F7BF2] shadow-[0_1px_3px_rgba(11,42,123,0.08)] disabled:cursor-not-allowed ${focus}`}
            >
              Stay in touch
            </button>
          </form>
        </section>

        {/* Link columns */}
        <div className="grid grid-cols-1 gap-12 pb-16 pt-20 sm:grid-cols-2 lg:grid-cols-[1.9fr_1fr_1fr_1fr_1fr]">
          <div className="sm:col-span-2 lg:col-span-1">
            <Logo />
            <p className="mt-10 max-w-[460px] text-[17px] leading-[1.6]">{siteConfig.tagline}</p>
            <p className="mt-3 max-w-[460px] text-[15px] leading-relaxed text-[#0B2A7B]/70">
              Tensorafrica is being established. {siteConfig.status}
            </p>
          </div>

          <nav aria-label="Quick links">
            <p className={headingClass}>Quick Links</p>
            <ul>
              {QUICK_LINKS.map((i) => (
                <li key={i.href}>
                  <Link href={i.href} className={linkClass}>
                    {i.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Featured">
            <p className={headingClass}>......Links</p>
            <ul>
              {FEATURED.map((i) => (
                <li key={i.href}>
                  <Link href={i.href} className={linkClass}>
                    {i.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Get involved" className="lg:col-span-2 lg:pl-0">
            <p className={headingClass}>Get Involved</p>
            <ul className="flex flex-col items-start gap-4">
              {GET_INVOLVED.map((i) => (
                <li key={i.label}>
                  <Link href={i.href} className={pillClass}>
                    {i.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="border-t border-[#1F7BF2]" />

        {/* Bottom bar */}
        <div className="grid grid-cols-1 items-center gap-4 py-10 text-[17px] md:grid-cols-[1.9fr_1.1fr_1fr]">
          <p>© {new Date().getFullYear()} Tensorafrica. All rights reserved.</p>

          <nav aria-label="Legal">
            <ul className="flex flex-wrap items-center">
              {siteConfig.legalNav.map((i, idx) => (
                <li key={i.href} className="flex items-center">
                  {idx > 0 && <span aria-hidden className="px-2 text-[#0B2A7B]/50">|</span>}
                  <Link href={i.href} className={`inline-flex min-h-11 items-center hover:text-[#1F7BF2] ${focus}`}>
                    {i.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {socials.length > 0 ? (
            <ul className="flex items-center gap-6 md:justify-start">
              {socials.map((s) => (
                <li key={s.label}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    className={`inline-flex h-11 w-11 items-center justify-center text-[#0B2A7B] hover:text-[#1F7BF2] ${focus}`}
                  >
                    <SocialIcon label={s.label} />
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <span />
          )}
        </div>
      </Container>
    </footer>
  );
}