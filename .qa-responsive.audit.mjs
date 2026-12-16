// Phase 5 responsive audit — run: node .qa-responsive.audit.mjs
// Loads key pages at a 375×812 mobile viewport and flags horizontal overflow,
// printing the offending elements when found.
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

const PUBLIC_PAGES = [
  "/", "/about", "/projects", "/partners", "/buy-sell", "/developers",
  "/collaboration", "/sell", "/start-a-project", "/contact", "/login",
  "/signup", "/track", "/privacy", "/terms",
];
const DEV_PAGES = [
  "/dashboard", "/dashboard/profile", "/dashboard/projects",
  "/dashboard/collaboration", "/dashboard/messages", "/dashboard/notifications",
];
const ADMIN_PAGES = ["/admin", "/admin/requests", "/admin/listings", "/admin/reports"];

const issues = [];

async function checkPage(page, path, label) {
  const resp = await page.goto(BASE + path, { waitUntil: "networkidle" }).catch(() => null);
  if (!resp || resp.status() !== 200) {
    issues.push(`${path} [${label}] → status ${resp ? resp.status() : "nav-failed"}`);
    console.log(`  ✗ ${path} [${label}] → status ${resp ? resp.status() : "nav-failed"}`);
    return;
  }
  const result = await page.evaluate(() => {
    const doc = document.documentElement;
    const overflow = doc.scrollWidth - window.innerWidth;
    if (overflow <= 1) return { overflow: 0, culprits: [] };
    const culprits = [];
    for (const el of document.querySelectorAll("body *")) {
      const r = el.getBoundingClientRect();
      if (r.right > window.innerWidth + 1 && r.width > 0) {
        const cls = typeof el.className === "string" ? el.className.slice(0, 60) : "";
        culprits.push(`${el.tagName.toLowerCase()}.${cls} right=${Math.round(r.right)}`);
        if (culprits.length >= 3) break;
      }
    }
    return { overflow, culprits };
  });
  if (result.overflow > 0) {
    issues.push(`${path} [${label}] overflows by ${result.overflow}px: ${result.culprits.join(" | ")}`);
    console.log(`  ✗ ${path} [${label}] +${result.overflow}px — ${result.culprits.join(" | ")}`);
  } else {
    console.log(`  ✓ ${path} [${label}]`);
  }
}

const browser = await chromium.launch({ channel: "chrome" });
try {
  console.log("1. Public pages (375×812)");
  const ctxGuest = await browser.newContext({ viewport: { width: 375, height: 812 } });
  const guest = await ctxGuest.newPage();
  for (const p of PUBLIC_PAGES) await checkPage(guest, p, "public");
  await ctxGuest.close();

  console.log("2. Developer dashboard (375×812)");
  const ctxDev = await browser.newContext({ viewport: { width: 375, height: 812 } });
  const dev = await ctxDev.newPage();
  await dev.goto(`${BASE}/login`, { waitUntil: "networkidle" });
  await dev.fill('input[name="email"]', "developer@gmail.com");
  await dev.fill('input[name="password"]', ADMIN_PASSWORD);
  await Promise.all([
    dev.waitForURL((u) => u.pathname.startsWith("/dashboard"), { timeout: 15000 }),
    dev.click('form:has(input[name="password"]) button[type="submit"]'),
  ]);
  for (const p of DEV_PAGES) await checkPage(dev, p, "dev");
  await ctxDev.close();

  console.log("3. Admin panel (375×812)");
  const ctxAdmin = await browser.newContext({ viewport: { width: 375, height: 812 } });
  const admin = await ctxAdmin.newPage();
  await admin.goto(`${BASE}/admin/login`, { waitUntil: "networkidle" });
  await admin.fill('input[name="email"]', ADMIN_EMAIL);
  await admin.fill('input[name="password"]', ADMIN_PASSWORD);
  await Promise.all([
    admin.waitForURL((u) => u.pathname.startsWith("/admin") && !u.pathname.includes("login"), { timeout: 15000 }),
    admin.click('form:has(input[name="password"]) button[type="submit"]'),
  ]);
  for (const p of ADMIN_PAGES) await checkPage(admin, p, "admin");
  await ctxAdmin.close();

  if (issues.length) {
    console.log(`\nISSUES (${issues.length}):`);
    for (const i of issues) console.log(`  - ${i}`);
    process.exit(1);
  }
  console.log("\nNo horizontal overflow found.");
} catch (err) {
  console.error("FATAL:", err);
  process.exit(1);
} finally {
  await browser.close();
}
