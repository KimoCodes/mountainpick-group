// Phase 5 link audit — run: node .qa-links.audit.mjs
// Crawls public, developer-dashboard and admin surfaces, collects every
// internal link and reports any that don't return 200.
import { chromium } from "playwright";
import { readFileSync } from "node:fs";

const BASE = "http://localhost:3000";
const env = readFileSync(".env", "utf8");
const ADMIN_EMAIL = env.match(/^ADMIN_EMAIL=(.+)$/m)?.[1]?.trim();
const ADMIN_PASSWORD = env.match(/^ADMIN_PASSWORD=(.+)$/m)?.[1]?.trim();
if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
  console.error("ADMIN_EMAIL / ADMIN_PASSWORD missing from .env");
  process.exit(1);
}

const PUBLIC_SEEDS = [
  "/", "/about", "/approach", "/business-interests", "/governance",
  "/projects", "/partners", "/buy-sell", "/developers", "/collaboration",
  "/sell", "/start-a-project", "/contact", "/privacy", "/terms",
  "/login", "/signup", "/track",
];

const DEV_SEEDS = [
  "/dashboard", "/dashboard/profile", "/dashboard/projects",
  "/dashboard/projects/new", "/dashboard/inquiries", "/dashboard/requests",
  "/dashboard/orders", "/dashboard/support", "/dashboard/notifications",
  "/dashboard/collaboration", "/dashboard/collaboration/new",
  "/dashboard/messages",
];

const ADMIN_SEEDS = [
  "/admin", "/admin/requests", "/admin/projects", "/admin/partners",
  "/admin/listings", "/admin/orders", "/admin/support", "/admin/inquiries",
  "/admin/submissions", "/admin/reports",
];

const broken = [];
const seen = new Set();

function normalize(href) {
  if (!href) return null;
  if (/^(mailto:|tel:|https?:\/\/(?!localhost))/i.test(href)) return null;
  let path = href;
  if (path.startsWith("http")) {
    try {
      const u = new URL(path);
      if (u.host !== "localhost:3000") return null;
      path = u.pathname + u.search;
    } catch {
      return null;
    }
  }
  if (!path.startsWith("/")) return null;
  path = path.split("#")[0];
  if (!path || path === "/") return "/";
  return path.replace(/\/$/, "") || "/";
}

async function record(label, status) {
  if (status !== 200) {
    broken.push(`${label} → ${status}`);
    console.log(`  ✗ ${label} → ${status}`);
  }
}

async function crawl(page, seeds, label) {
  const links = new Set();
  for (const seed of seeds) {
    const resp = await page.goto(BASE + seed, { waitUntil: "domcontentloaded" }).catch(() => null);
    if (!resp) {
      broken.push(`${seed} → nav-failed (${label})`);
      console.log(`  ✗ ${seed} → nav-failed (${label})`);
      continue;
    }
    await record(`${seed} [${label}]`, resp.status());
    const hrefs = await page.$$eval("a[href]", (as) => as.map((a) => a.getAttribute("href")));
    for (const h of hrefs) {
      const n = normalize(h);
      if (n) links.add(n);
    }
  }
  return links;
}

async function checkLinks(requestCtx, links, label) {
  for (const l of [...links].sort()) {
    if (seen.has(l)) continue;
    seen.add(l);
    const resp = await requestCtx.get(BASE + l).catch(() => null);
    if (!resp) {
      broken.push(`${l} → fetch-failed (${label})`);
      console.log(`  ✗ ${l} → fetch-failed (${label})`);
      continue;
    }
    await record(`${l} [${label}]`, resp.status());
  }
}

const browser = await chromium.launch({ channel: "chrome" });
try {
  // ---- Public surface ----
  console.log("1. Public pages + links");
  const ctxGuest = await browser.newContext();
  const guest = await ctxGuest.newPage();
  const publicLinks = await crawl(guest, PUBLIC_SEEDS, "public");
  await checkLinks(ctxGuest.request, publicLinks, "public");
  await ctxGuest.close();

  // ---- Developer surface ----
  console.log("2. Developer dashboard + links");
  const ctxDev = await browser.newContext();
  const dev = await ctxDev.newPage();
  await dev.goto(`${BASE}/login`, { waitUntil: "networkidle" });
  await dev.fill('input[name="email"]', "developer@gmail.com");
  await dev.fill('input[name="password"]', ADMIN_PASSWORD);
  await Promise.all([
    dev.waitForURL((u) => u.pathname.startsWith("/dashboard"), { timeout: 15000 }),
    dev.click('form:has(input[name="password"]) button[type="submit"]'),
  ]);
  const devLinks = await crawl(dev, DEV_SEEDS, "dev");
  await checkLinks(ctxDev.request, devLinks, "dev");
  await ctxDev.close();

  // ---- Admin surface ----
  console.log("3. Admin panel + links");
  const ctxAdmin = await browser.newContext();
  const admin = await ctxAdmin.newPage();
  await admin.goto(`${BASE}/admin/login`, { waitUntil: "networkidle" });
  await admin.fill('input[name="email"]', ADMIN_EMAIL);
  await admin.fill('input[name="password"]', ADMIN_PASSWORD);
  await Promise.all([
    admin.waitForURL((u) => u.pathname.startsWith("/admin") && !u.pathname.includes("login"), { timeout: 15000 }),
    admin.click('form:has(input[name="password"]) button[type="submit"]'),
  ]);
  const adminLinks = await crawl(admin, ADMIN_SEEDS, "admin");
  await checkLinks(ctxAdmin.request, adminLinks, "admin");
  await ctxAdmin.close();

  console.log(`\nChecked ${seen.size} unique internal links.`);
  if (broken.length) {
    console.log(`BROKEN (${broken.length}):`);
    for (const b of broken) console.log(`  - ${b}`);
    process.exit(1);
  }
  console.log("All links OK.");
} catch (err) {
  console.error("FATAL:", err);
  process.exit(1);
} finally {
  await browser.close();
}
