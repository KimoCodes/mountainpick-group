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

const listings = [
  {
    slug: "arabica-green-coffee-bulk",
    title: "Arabica Green Coffee — Bulk Lots",
    category: "Agriculture",
    condition: "NEW" as const,
    status: "ACTIVE" as const,
    price: "4200",
    currency: "USD",
    quantity: "20 MT available",
    location: "Kigali, Rwanda",
    summary:
      "Washed Bourbon arabica green coffee in vacuum-sealed GrainPro bags, ready for export or local roasting.",
    description: [
      "Specialty-grade washed Bourbon arabica from smallholder cooperatives in Rwanda's western hills, processed and cupped to a consistent 84+ score.",
      "Lots are available in 60 kg GrainPro bags, stored in a climate-controlled warehouse in Kigali. Sample shipments can be arranged before larger orders.",
      "Pricing is per metric tonne and varies with volume and shipment terms. Quality reports accompany every lot.",
    ].join("\n\n"),
    featured: true,
    published: true,
  },
  {
    slug: "solar-panel-kit-450w",
    title: "450W Solar Panel Kits (with inverter)",
    category: "Energy",
    condition: "NEW" as const,
    status: "ACTIVE" as const,
    price: "690",
    currency: "USD",
    quantity: "120 kits in stock",
    location: "Kigali, Rwanda",
    summary:
      "Complete off-grid kits: 450W monocrystalline panel, 1kW hybrid inverter, cabling and mounting hardware.",
    description: [
      "A ready-to-install kit for homes, shops and small offices: one 450W monocrystalline panel, a 1kW hybrid inverter with battery input, MC4 cabling and roof mounting rails.",
      "Units are new, boxed and carry a 12-year product warranty. Bulk pricing applies from ten kits upward.",
      "Installation support and commissioning can be arranged within Kigali and the surrounding provinces.",
    ].join("\n\n"),
    featured: true,
    published: true,
  },
  {
    slug: "toyota-hilux-double-cab",
    title: "Toyota Hilux Double Cab — 2021",
    category: "Vehicles",
    condition: "USED" as const,
    status: "SOLD" as const,
    price: "28500",
    currency: "USD",
    quantity: "1 unit",
    location: "Kigali, Rwanda",
    summary:
      "A 2021 Hilux double cab with 62,000 km, full service history and fresh inspection — sold to a logistics operator.",
    description: [
      "A single-owner 2021 Toyota Hilux double cab, 2.4 diesel, four-wheel drive, with a documented service history and a fresh technical inspection.",
      "The vehicle was sold through Mountainpick Group's buy & sell desk to a Kigali logistics operator. It is recorded here as part of the marketplace's track record.",
      "Similar vehicles are sourced on request — send an inquiry with your requirements and budget.",
    ].join("\n\n"),
    featured: false,
    published: true,
  },
  {
    slug: "office-desks-bulk",
    title: "Office Desks & Chairs — Bulk Lot",
    category: "Furniture",
    condition: "LIKE_NEW" as const,
    status: "ACTIVE" as const,
    price: "18000",
    currency: "RWF",
    quantity: "40 desks, 60 chairs",
    location: "Kigali, Rwanda",
    summary:
      "Ex-office furniture in excellent condition: 120x60 cm desks and ergonomic mesh chairs, sold as a lot or in parts.",
    description: [
      "Furniture from a single corporate office fit-out, used for under two years and sold as one lot or in smaller quantities.",
      "Desks are 120 x 60 cm with cable ports; chairs are height-adjustable with lumbar support and mesh backs.",
      "Collection from Kigali. Delivery within the city can be arranged for an additional fee.",
    ].join("\n\n"),
    featured: false,
    published: true,
  },
  {
    slug: "cold-room-container-20ft",
    title: "20ft Refrigerated Container (reefer)",
    category: "Equipment",
    condition: "REFURBISHED" as const,
    status: "ACTIVE" as const,
    price: "11500",
    currency: "USD",
    quantity: "3 units",
    location: "Mombasa port / delivery to Rwanda",
    summary:
      "Professionally refurbished 20ft reefer containers, −25°C capable, with new genset and remote monitoring.",
    description: [
      "Twenty-foot refrigerated containers refurbished by a certified workshop: new compressor unit, fresh insulation lining and remote temperature monitoring.",
      "Each unit holds −25°C to +25°C, runs on 400V three-phase power, and is cargo-worthy certified for international transport.",
      "Units sit at Mombasa port; delivery to Kigali or other inland destinations is quoted per order.",
    ].join("\n\n"),
    featured: false,
    published: true,
  },
  {
    slug: "tea-grades-sample-pack",
    title: "Premium Tea Grades — Sample Pack",
    category: "Agriculture",
    condition: "NEW" as const,
    status: "ACTIVE" as const,
    price: null,
    currency: "USD",
    quantity: "500 packs",
    location: "Kigali, Rwanda",
    summary:
      "Assorted premium Rwandan tea grades for buyers and blenders — sample packs shipped worldwide, price on request.",
    description: [
      "A curated sample pack of Rwandan black and green tea grades — PF1, FBOP, CTC and specialty purple-leaf — packed for international buyers and blenders.",
      "Each pack ships with brewing notes, origin information and indicative pricing for volume orders.",
      "Contact us for current lots, certifications and freight options to your market.",
    ].join("\n\n"),
    featured: false,
    published: false, // draft — visible only in the admin area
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
      name: "Mountainpick Admin",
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
    const coffee = await db.listing.findUnique({ where: { slug: "arabica-green-coffee-bulk" } });
    if (coffee) {
      const inquiry = await db.listingInquiry.create({
        data: {
          listingId: coffee.id,
          name: "Amara Nkusi",
          email: "amara@example.com",
          phone: "+250 788 000 111",
          message:
            "We would like to price 5 MT for shipment to Mombasa at the end of the month. Can you confirm availability and CIF terms?",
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
            body: "Called on 5 Dec — buyer confirmed budget. Send CIF quote once warehouse confirms stock.",
            authorId: adminId,
          },
        });
      }
    }

    const kits = await db.listing.findUnique({ where: { slug: "solar-panel-kit-450w" } });
    if (kits) {
      await db.listingInquiry.create({
        data: {
          listingId: kits.id,
          name: "Jean-Paul Habimana",
          email: "jp@example.com",
          message: "Do you have 20 kits ready for delivery this week? Installation support needed in Musanze.",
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
        name: "Grace Uwase",
        organisation: "Kigali Ventures Ltd",
        email: "grace@example.com",
        category: "Strategic partnership",
        subject: "Partnership on agri-logistics",
        message:
          "We are exploring a joint distribution model for agricultural inputs in the Southern Province and would like to discuss a partnership with Mountainpick Group.",
        read: true,
        status: "FOLLOW_UP",
        assignedToId: adminId,
        followUpAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      },
    });

    await db.contactInquiry.create({
      data: {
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
        category: "Agriculture",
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
        title: "Six-tonne flatbed truck (2019)",
        category: "Vehicles",
        description:
          "2019 flatbed truck, 6 tonne, well maintained with full service history. Odometer 118,000 km. Available for inspection in Kigali.",
        condition: "USED",
        quantity: "1 unit",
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
        title: "Rwandan coffee lot — washed Bourbon",
        category: "Agriculture",
        description:
          "12 MT of washed Bourbon green coffee, screen 15+, cup score 86. Warehouse in Kigali, ready for export documentation.",
        condition: "NEW",
        quantity: "12 MT",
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
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
