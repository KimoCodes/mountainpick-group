/**
 * Central, editable corporate information.
 * Anything set to null is unconfirmed and renders as a clearly labelled placeholder.
 */
export const siteConfig = {
  name: "Mountainpick Group",
  tagline: "Building Beyond Boundaries.",
  url: "https://mountainpick.space",
  description:
    "Mountainpick Group is an independent holding company being established with a long-term vision of creating, owning and developing businesses across promising industries.",
  status: "Company registration in progress.",

  founder: {
    name: "Batsinda Keynes Benoit" as string | null,
    title: "Founder & Owner" as string | null,
    photo: "/images/founder.jpg" as string | null, // 4:5 portrait, 720x900
    photoAlt: "Portrait of Batsinda Keynes Benoit, founder of Mountainpick Group",
  },

  nav: [
    { label: "About", href: "/about" },
    { label: "Our Approach", href: "/approach" },
    { label: "Business Interests", href: "/business-interests" },
    { label: "Governance", href: "/governance" },
    { label: "Projects", href: "/projects" },
    { label: "Buy & Sell", href: "/buy-sell" },
    { label: "Contact", href: "/contact" },
  ],
  legalNav: [
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms and Conditions", href: "/terms" },
  ],
} as const;
