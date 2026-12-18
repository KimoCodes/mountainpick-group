/**
 * Central, editable corporate information.
 * Anything set to null is unconfirmed and renders as a clearly labelled placeholder.
 */
export const siteConfig = {
  name: "Tensorafrica",
  tagline: "Building Beyond Boundaries.",
  url: "https://tensorafrica.com",
  description:
    "Tensorafrica is an independent holding company being established with a long-term vision of creating, owning and developing businesses across promising industries.",
  status: "Company registration in progress.",

  founder: {
    slug: "batsinda-keynes-benoit",
    name: "Batsinda Keynes Benoit" as string | null,
    title: "Co-Founder" as string | null,
    photo: "/images/founder.jpg" as string | null, // 4:5 portrait, 720x900
    photoAlt: "Portrait of Batsinda Keynes Benoit, founder of Tensorafrica",
    profile: {
      intro:
        "I am a Software Engineering student at African Leadership University, an aspiring founder, and a technology enthusiast passionate about building solutions that address real-world challenges.",
      biography: [
        "My interests lie at the intersection of technology, entrepreneurship, innovation, and community development. I enjoy identifying problems, exploring opportunities, and transforming ideas into practical solutions that create value for individuals, businesses, and communities.",
        "Through my entrepreneurial journey, I have developed a strong interest in building technology-driven ventures, developing sustainable business models, and exploring innovative ways to address everyday challenges. I am particularly passionate about using technology to improve access to services, support local businesses, create employment opportunities, and contribute to economic growth in Africa.",
      ],
      focus: [
        {
          title: "Entrepreneurship",
          description: "Exploring opportunities and building ventures that solve meaningful problems.",
        },
        {
          title: "Software Engineering",
          description: "Developing digital platforms, applications, and technology-driven solutions.",
        },
        {
          title: "Business Development",
          description: "Turning ideas into practical business models and sustainable ventures.",
        },
        {
          title: "Innovation & Impact",
          description: "Exploring solutions that address community challenges and create opportunities.",
        },
      ],
      vision:
        "My vision is to build impactful and sustainable businesses that leverage technology and innovation to address African challenges. I believe Africa's future will be shaped by people who are willing to identify problems, challenge existing approaches, and build solutions that create lasting value.",
      experience: [
        {
          role: "Founder & Software Engineer",
          organisation: "NomiTips",
          location: "Independent Venture",
          period: "2026 - Present",
          details: [
            "Founded and developed a digital fitness and wellness platform.",
            "Designed and implemented the platform's frontend and backend systems.",
            "Developed features for fitness coaching, workout programs, nutrition plans, and client management.",
            "Integrated subscription payments and digital services.",
            "Managed database architecture, deployment, hosting, and production infrastructure.",
            "Led product development from concept to a deployed web platform.",
          ],
          technologies: "Next.js, TypeScript, React, Prisma, PostgreSQL, Stripe, and Node.js",
        },
        {
          role: "Software Engineering Student",
          organisation: "African Leadership University",
          location: "Rwanda",
          period: "2025 - Present",
          details: [
            "Studying software engineering and developing technical problem-solving skills.",
            "Applying software engineering concepts to practical projects.",
            "Exploring technology, entrepreneurship, and African development.",
          ],
          technologies: null,
        },
        {
          role: "Start-ups Coordinator - Organizing Committee",
          organisation: "Hult Prize at ALU",
          location: "2027 Cycle",
          period: "Application/selection status to confirm",
          details: [
            "Supporting student entrepreneurship and startup development.",
            "Helping teams validate business ideas.",
            "Supporting pitching preparation and entrepreneurial learning.",
          ],
          technologies: null,
        },
        {
          role: "Founder - Community Shopping Platform",
          organisation: "Independent Venture",
          location: "Rwanda",
          period: "2026 - Present",
          details: [
            "Developing a community-based group purchasing platform.",
            "Researching household and small-business shopping needs.",
            "Designing group buying, supplier partnerships, and fulfilment models.",
            "Exploring ways to make everyday shopping more affordable.",
          ],
          technologies: null,
        },
      ],
      skills: [
        "Software Engineering",
        "Full-Stack Web Development",
        "Product Development",
        "Entrepreneurship",
        "Business Development",
        "Startup Management",
        "Project Management",
        "Customer Relationship Management",
        "Research & Market Validation",
      ],
      accomplishments: [
        "Developed and deployed NOMICA, a fitness platform currently serving real clients.",
        "Built BakeItMyWay, a food-service marketplace with customer requests, quotations, payments, and fulfilment functionality.",
        "Developed the Bingoo Cabs transportation business concept.",
        "Established Tensorafrica as a proposed holding company.",
        "Built practical experience in business management, financial responsibilities, and hospitality.",
      ],
      links: [
        {
          label: "GitHub",
          href: "https://github.com/KimoCodes",
          description: "Software development portfolio",
        },
        {
          label: "NOMICA / NomiTips",
          href: "https://nomitips.com",
          description: "Deployed fitness platform",
        },
        {
          label: "Tensorafrica",
          href: "https://tensorafrica.com",
          description: "Proposed holding company website",
        },
      ],
    },
  },
  coFounder: {
    slug: "mbarushimana-fabrice",
    name: "Mbarushimana Fabrice" as string | null,
    title: "Co-Founder" as string | null,
    photo: null as string | null,
    photoAlt: "Portrait of Mbarushimana Fabrice, co-founder of Tensorafrica",
    profile: {
      intro:
        "Mbarushimana Fabrice is a co-founder and software developer at Tensorafrica, helping build the technology and digital products that support the group's long-term vision.",
    },
  },

  nav: [
    { label: "About", href: "/about" },
    { label: "Team", href: "/team" },
    { label: "Our Approach", href: "/approach" },
    { label: "Business Interests", href: "/business-interests" },
    { label: "Governance", href: "/governance" },
    { label: "Projects", href: "/projects" },
    { label: "Partners", href: "/partners" },
    { label: "Buy & Sell", href: "/buy-sell" },
    { label: "Developers", href: "/developers" },
    { label: "Collaboration", href: "/collaboration" },
    { label: "Sell", href: "/sell" },
    { label: "Start a Project", href: "/start-a-project" },
    { label: "Contact", href: "/contact" },
  ],
  legalNav: [
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms and Conditions", href: "/terms" },
  ],
} as const;
