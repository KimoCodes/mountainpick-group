/**
 * Seed data for the project portfolio. Safe to re-run: existing slugs are skipped.
 * Run with: npm run db:seed
 */
import { PrismaClient } from "../lib/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({ connectionString: process.env["DATABASE_URL"] });
const db = new PrismaClient({ adapter });

const projects = [
  {
    slug: "agricultural-processing-hub",
    title: "Agricultural Processing Hub",
    category: "Agriculture",
    status: "ONGOING" as const,
    location: "Southern Province, Rwanda",
    summary:
      "A mixed-use processing and storage hub designed to add value to coffee, tea and horticulture produce from surrounding districts.",
    description: [
      "Mountainpick Group is developing an agricultural processing hub that will provide shared storage, grading and packing capacity for producers in the Southern Province.",
      "The facility is designed around the group's long-term view of ownership: infrastructure that multiple enterprises can rely on, operated with transparent standards and patient capital.",
      "Early works cover site preparation, utility connections and the first processing hall, with additional halls added as offtake agreements are confirmed.",
    ].join("\n\n"),
    opportunities:
      "Producers, logistics partners and processors looking for shared infrastructure are invited to discuss tenancy and offtake arrangements.",
    featured: true,
    published: true,
  },
  {
    slug: "kigali-mixed-use-development",
    title: "Kigali Mixed-Use Development",
    category: "Real Estate",
    status: "IN_PROGRESS" as const,
    location: "Kigali, Rwanda",
    summary:
      "A mixed-use development combining retail, office and residential space in a growing district of Kigali.",
    description: [
      "This project brings together commercial and residential space in a single, well-located site, designed for long-term operation rather than quick disposal.",
      "Design and permitting are complete for the first phase; construction of the retail podium and upper floors is scheduled in stages as pre-lets are secured.",
      "The development follows Mountainpick Group's governance standards for reporting, contractor oversight and stakeholder communication.",
    ].join("\n\n"),
    opportunities: "Retail tenants and office occupiers can register interest in phase-one spaces before they are released publicly.",
    featured: false,
    published: true,
  },
  {
    slug: "specialty-coffee-export-platform",
    title: "Specialty Coffee Export Platform",
    category: "Agriculture",
    status: "AVAILABLE" as const,
    location: "Western Province, Rwanda",
    summary:
      "An established green-coffee sourcing and export platform with washing stations, quality labs and existing buyer relationships in Europe.",
    description: [
      "A complete specialty coffee operation is available for acquisition or investment: washing stations, drying beds, a quality lab, storage and an export desk with active buyer relationships.",
      "The business has a proven track record of consistent cup scores and reliable shipment schedules, with room to expand farmer outreach in neighbouring districts.",
      "Mountainpick Group is assisting the owners with a structured sale process and can share the full information memorandum under NDA.",
    ].join("\n\n"),
    opportunities:
      "Open to acquisition, joint venture or growth investment. A full information memorandum, audited accounts and site visits are available to qualified parties.",
    featured: true,
    published: true,
  },
  {
    slug: "last-mile-delivery-network",
    title: "Last-Mile Delivery Network",
    category: "Logistics",
    status: "SOLD" as const,
    location: "Kigali, Rwanda",
    summary:
      "A city-wide last-mile delivery operation sold to a regional logistics group seeking a foothold in Rwanda.",
    description: [
      "Mountainpick Group originated, structured and managed the sale of this last-mile delivery network, which connected e-commerce sellers with riders across Kigali.",
      "The transaction transferred the fleet, dispatch systems and rider relationships to a regional logistics group, with a transition period agreed for operational continuity.",
      "The sale is recorded here as part of the group's track record in preparing and completing business transfers.",
    ].join("\n\n"),
    opportunities: "",
    featured: false,
    published: true,
  },
  {
    slug: "community-solar-mini-grid",
    title: "Community Solar Mini-Grid",
    category: "Energy",
    status: "COMPLETED" as const,
    location: "Eastern Province, Rwanda",
    summary:
      "A completed solar mini-grid supplying reliable power to households and small businesses in an off-grid community.",
    description: [
      "This project delivered a solar mini-grid with battery storage, serving households, schools and small businesses in a community previously dependent on kerosene and diesel.",
      "Construction, metering and customer onboarding are complete, and the asset now operates under a long-term service agreement.",
      "It stands as a reference for how Mountainpick Group structures projects with clear milestones, local employment and accountable operations.",
    ].join("\n\n"),
    opportunities: "",
    featured: false,
    published: true,
  },
  {
    slug: "textile-manufacturing-study",
    title: "Textile Manufacturing Feasibility Study",
    category: "Manufacturing",
    status: "IN_PROGRESS" as const,
    location: "Kigali Special Economic Zone",
    summary:
      "A feasibility study for a garment manufacturing facility targeting export markets under the AGOA and EAC frameworks.",
    description: [
      "Mountainpick Group is assessing the viability of a garment manufacturing facility in the Kigali Special Economic Zone, covering machinery, skills, raw material supply and offtake.",
      "The study includes supplier interviews, workforce planning and a phased capital plan. Findings will determine whether the project proceeds to implementation.",
      "This listing remains a draft until the study concludes and a decision is recorded.",
    ].join("\n\n"),
    opportunities: "",
    featured: false,
    published: false, // draft — visible only in the admin area
  },
];

async function main() {
  let created = 0;
  for (const project of projects) {
    const existing = await db.project.findUnique({ where: { slug: project.slug } });
    if (existing) continue;
    await db.project.create({ data: project });
    created++;
  }
  const total = await db.project.count();
  console.log(`seed: ${created} created, ${total} total project(s).`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
