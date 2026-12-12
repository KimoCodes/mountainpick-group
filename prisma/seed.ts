/**
 * Seed data for the project portfolio and buy & sell listings. Safe to re-run: existing slugs are skipped.
 * Run with: npm run db:seed
 */
import "dotenv/config";
import { hashPassword } from "better-auth/crypto";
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
      "Mountainpick Africa is developing an agricultural processing hub that will provide shared storage, grading and packing capacity for producers in the Southern Province.",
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
      "The development follows Mountainpick Africa's governance standards for reporting, contractor oversight and stakeholder communication.",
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
      "Mountainpick Africa is assisting the owners with a structured sale process and can share the full information memorandum under NDA.",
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
      "Mountainpick Africa originated, structured and managed the sale of this last-mile delivery network, which connected e-commerce sellers with riders across Kigali.",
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
      "It stands as a reference for how Mountainpick Africa structures projects with clear milestones, local employment and accountable operations.",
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
      "Mountainpick Africa is assessing the viability of a garment manufacturing facility in the Kigali Special Economic Zone, covering machinery, skills, raw material supply and offtake.",
      "The study includes supplier interviews, workforce planning and a phased capital plan. Findings will determine whether the project proceeds to implementation.",
      "This listing remains a draft until the study concludes and a decision is recorded.",
    ].join("\n\n"),
    opportunities: "",
    featured: false,
    published: false, // draft — visible only in the admin area
  },
];

const listings = [
  {
    slug: "regional-logistics-management-software",
    title: "Regional Logistics Management Software",
    category: "Software and programs",
    condition: "USED" as const,
    status: "ACTIVE" as const,
    price: null,
    currency: "USD",
    quantity: "Available for transfer with documentation",
    location: "Rwanda",
    summary:
      "A logistics operations program available for transfer to a buyer seeking dispatch and delivery management software.",
    description: [
      "This software program supports dispatch planning, delivery tracking and operations reporting for a regional logistics business.",
      "The listing represents an eligible software and program category. Buyers may request further information about functionality, documentation and transfer arrangements.",
      "Any transfer is subject to verification of ownership and the seller's right to transfer the software and related rights.",
    ].join("\n\n"),
    featured: false,
    published: true,
  },
];

/** Creates the admin staff account for Better Auth (Phase 3) if missing. Returns the user id or null. */
async function ensureAdminUser(): Promise<string | null> {
  const email = (process.env.ADMIN_EMAIL ?? "admin@mountainpick.space").toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!password) {
    console.warn("seed: ADMIN_PASSWORD not set — skipping admin user.");
    return null;
  }
  const existing = await db.user.findUnique({ where: { email } });
  if (existing) {
    console.log(`seed: admin user ${email} already exists.`);
    return existing.id;
  }
  const user = await db.user.create({
    data: {
      id: crypto.randomUUID(),
      name: "Mountainpick Africa Admin",
      email,
      emailVerified: true,
      role: "admin",
    },
  });
  await db.account.create({
    data: {
      id: crypto.randomUUID(),
      accountId: user.id,
      providerId: "credential",
      userId: user.id,
      password: await hashPassword(password),
    },
  });
  console.log(`seed: admin user ${email} created.`);
  return user.id;
}

/** Sample inquiries + a note so the admin inbox is not empty in dev. Skips types that already have rows. */
async function seedInquiries(adminId: string | null) {
  const existingListing = await db.listingInquiry.count();
  const existingContact = await db.contactInquiry.count();

  if (existingListing === 0) {
    const program = await db.listing.findUnique({ where: { slug: "regional-logistics-management-software" } });
    if (program) {
      const inquiry = await db.listingInquiry.create({
        data: {
          reference: "MP-SEEDL001",
          listingId: program.id,
          name: "Amara Nkusi",
          email: "amara@example.com",
          phone: "+250 788 000 111",
          message:
            "We are interested in the software program. Can you share details about its features, documentation and transfer arrangements?",
          read: true,
          status: "OPEN",
          assignedToId: adminId,
          followUpAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
        },
      });
      if (adminId) {
        await db.inquiryNote.create({
          data: {
            inquiryType: "listing",
            inquiryId: inquiry.id,
            body: "Buyer requested product documentation and confirmation of transfer rights.",
            authorId: adminId,
          },
        });
      }
    }

    if (program) {
      await db.listingInquiry.create({
        data: {
          reference: "MP-SEEDL002",
          listingId: program.id,
          name: "Jean-Paul Habimana",
          email: "jp@example.com",
          message: "Can you provide a demonstration and explain the software transfer process?",
          read: false,
          status: "NEW",
        },
      });
    }
    console.log("seed: sample listing inquiries created.");
  } else {
    console.log(`seed: ${existingListing} listing inquiry(ies) already exist — skipped.`);
  }

  if (existingContact === 0) {
    await db.contactInquiry.create({
      data: {
        reference: "MP-SEEDC001",
        name: "Grace Uwase",
        organisation: "Kigali Ventures Ltd",
        email: "grace@example.com",
        category: "Strategic partnership",
        subject: "Partnership on agri-logistics",
        message:
          "We are exploring a joint distribution model for agricultural inputs in the Southern Province and would like to discuss a partnership with Mountainpick Africa.",
        read: true,
        status: "FOLLOW_UP",
        assignedToId: adminId,
        followUpAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      },
    });

    await db.contactInquiry.create({
      data: {
        reference: "MP-SEEDC002",
        name: "Peter Ochieng",
        email: "peter@example.com",
        category: "Investment-related enquiry",
        subject: "Information on available projects",
        message: "Please send details on projects currently available for investment, including expected ticket sizes.",
        read: true,
        status: "CLOSED",
      },
    });
    console.log("seed: sample contact inquiries created.");
  } else {
    console.log(`seed: ${existingContact} contact inquiry(ies) already exist — skipped.`);
  }
}

async function seedSubmissions() {
  const existing = await db.sellerSubmission.count();
  if (existing > 0) {
    console.log(`seed: ${existing} seller submission(s) already exist — skipped.`);
    return;
  }

  await db.sellerSubmission.createMany({
    data: [
      {
        reference: "MP-A1B2C3D4",
        name: "Aline Mukamana",
        email: "aline@example.com",
        phone: "+250 788 222 333",
        organisation: "Mukamana Dairy Coop",
        title: "Smallholder dairy collection centre",
        category: "Businesses and projects",
        description:
          "A functioning milk collection centre in Musanze district with cold storage, a churn fleet and standing contracts with 140 farmers. Selling to focus on our processing line.",
        condition: "USED",
        quantity: "1 facility",
        location: "Musanze",
        price: "42000",
        currency: "USD",
        status: "RECEIVED",
        adminNote: null,
      },
      {
        reference: "MP-E5F60718",
        name: "Samuel Niyonzima",
        email: "samuel@example.com",
        organisation: "Kigali Hauliers",
        title: "Kigali Hauliers Transport Business",
        category: "Businesses and projects",
        description:
          "A transport business operating in Kigali with an established customer base and six-tonne flatbed capacity. The owner is exploring a sale of the business and its operations.",
        condition: "USED",
        quantity: "Six-tonne delivery capacity",
        location: "Kigali",
        price: "38500",
        currency: "USD",
        status: "UNDER_REVIEW",
        adminNote: "Requested the service book and a fresh inspection report before listing.",
      },
      {
        reference: "MP-9A8B7C6D",
        name: "Grace Ingabire",
        email: "grace.i@example.com",
        title: "Rwandan Coffee Export Platform Business",
        category: "Businesses and projects",
        description:
          "A coffee export business sourcing washed Bourbon from Rwandan cooperatives, with buyer relationships and export operations based in Kigali.",
        condition: "NEW",
        quantity: "Operating business",
        location: "Kigali",
        price: null,
        currency: "USD",
        status: "REJECTED",
        adminNote: "Lot already sold through another channel — advised resubmitting next harvest.",
      },
    ],
  });
  console.log("seed: 3 sample seller submissions created.");
}

async function seedPartners() {
  const existing = await db.partner.count();
  if (existing > 0) {
    console.log(`seed: ${existing} partner(s) already exist — skipped.`);
    return;
  }

  const jointProject = await db.project.findFirst({ select: { id: true } });

  await db.partner.create({
    data: {
      slug: "east-africa-logistics",
      name: "East Africa Logistics",
      category: "Strategic partner",
      collaborationType: "Distribution",
      website: "https://example.com",
      description:
        "A regional freight and warehousing operator running bonded corridors between Kigali, Kampala and the coast. Mountainpick works with them on distribution terms for produce and equipment moving through the corridor.",
      featured: true,
      published: true,
      sortOrder: 1,
      ...(jointProject ? { projects: { connect: [{ id: jointProject.id }] } } : {}),
    },
  });

  await db.partner.create({
    data: {
      slug: "kigali-innovation-hub",
      name: "Kigali Innovation Hub",
      category: "Institutional",
      collaborationType: "Research",
      website: "https://example.org",
      description:
        "An incubator and applied-research centre supporting early-stage ventures in Rwanda. We co-run feasibility studies and mentorship sessions for projects in the Mountainpick pipeline.",
      published: true,
      sortOrder: 2,
    },
  });

  await db.partner.create({
    data: {
      slug: "savanna-finance",
      name: "Savanna Finance",
      category: "Financial partner",
      collaborationType: "Co-investment",
      description:
        "A regional debt and advisory firm evaluating co-investment opportunities alongside Mountainpick. Draft profile — not yet published.",
      published: false,
      sortOrder: 3,
    },
  });

  console.log("seed: 3 sample partners created.");
}

async function main() {
  const adminId = await ensureAdminUser();
  await seedInquiries(adminId);
  await seedSubmissions();

  let created = 0;
  for (const project of projects) {
    const existing = await db.project.findUnique({ where: { slug: project.slug } });
    if (existing) continue;
    await db.project.create({ data: project });
    created++;
  }
  const total = await db.project.count();
  console.log(`seed: ${created} created, ${total} total project(s).`);

  let createdListings = 0;
  for (const listing of listings) {
    const existing = await db.listing.findUnique({ where: { slug: listing.slug } });
    if (existing) continue;
    await db.listing.create({ data: listing });
    createdListings++;
  }
  const listingTotal = await db.listing.count();
  console.log(`seed: ${createdListings} created, ${listingTotal} total listing(s).`);

  await seedPartners();
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
