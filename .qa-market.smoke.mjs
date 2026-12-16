// Developer marketplace e2e smoke — run: node .qa-market.smoke.mjs
// Covers: developer signup → profile → submit project (ownership) → admin review
// (status notification) → convert + publish → public profile shows listing →
// listing shows seller link + commission note → investor inquiry → My inquiries.
import { chromium } from "playwright";
import { readFileSync } from "node:fs";
import { execSync } from "node:child_process";

const BASE = "http://localhost:3000";
const env = readFileSync(".env", "utf8");
const ADMIN_EMAIL = env.match(/^ADMIN_EMAIL=(.+)$/m)?.[1]?.trim();
const ADMIN_PASSWORD = env.match(/^ADMIN_PASSWORD=(.+)$/m)?.[1]?.trim();
const DB_URL = env
  .match(/^DATABASE_URL=(.+)$/m)?.[1]
  ?.trim()
  .replace(/^"|"$/g, "")
  .replace(/\?schema=public$/, "");
if (!ADMIN_EMAIL || !ADMIN_PASSWORD || !DB_URL) {
  console.error("ADMIN_EMAIL / ADMIN_PASSWORD / DATABASE_URL missing from .env");
  process.exit(1);
}

const stamp = Date.now().toString(36).toUpperCase();
const stampLc = stamp.toLowerCase();
const PROJECT_TITLE = `E2E Market Project ${stamp}`;
const DEV_EMAIL = `e2e-dev-${stampLc}@example.com`;
const DEV_PASS = "e2e-dev-passw0rd";
const INVESTOR_EMAIL = `e2e-investor-${stampLc}@example.com`;
const INVESTOR_PASS = "e2e-investor-passw0rd";
const HEADLINE = `Full-stack builder ${stamp}`;
const INQUIRY_MSG = `E2E investor inquiry about ${PROJECT_TITLE} ${stamp}`;

let passed = 0;
let failed = 0;
function check(name, ok, extra = "") {
  if (ok) {
    passed++;
    console.log(`  ✓ ${name}`);
  } else {
    failed++;
    console.log(`  ✗ ${name}${extra ? ` — ${extra}` : ""}`);
  }
}

const browser = await chromium.launch({ channel: "chrome" });

try {
  // ---- 1. Developer signup + dashboard ----
  console.log("1. Developer signup");
  const ctxDev = await browser.newContext();
  const dev = await ctxDev.newPage();
  dev.on("dialog", (d) => d.accept());
  await dev.goto(`${BASE}/signup`, { waitUntil: "networkidle" });
  await dev.fill('input[name="name"]', "E2E Developer");
  await dev.fill('input[name="email"]', DEV_EMAIL);
  await dev.fill('input[name="password"]', DEV_PASS);
  await dev.selectOption('select[name="role"]', "developer");
  await dev.click('form:has(select[name="role"]) button[type="submit"]');
  await dev.waitForURL((u) => u.pathname.startsWith("/dashboard"), { timeout: 15000 });
  check("developer reaches dashboard", true);
  await dev.goto(`${BASE}/dashboard`, { waitUntil: "networkidle" });
  check("dashboard has My projects card", (await dev.locator('a[href="/dashboard/projects"]').count()) > 0);
  check("dashboard has My profile card", (await dev.locator('a[href="/dashboard/profile"]').count()) > 0);
  check("developer has no My inquiries card (buyer/investor only)", (await dev.locator('a[href="/dashboard/inquiries"]').count()) === 0);

  // ---- 2. Public profile form ----
  console.log("2. Profile save");
  await dev.goto(`${BASE}/dashboard/profile`, { waitUntil: "networkidle" });
  check("profile form renders", (await dev.locator('input[name="headline"]').count()) === 1);
  await dev.fill('input[name="headline"]', HEADLINE);
  await dev.fill('textarea[name="bio"]', `E2E developer bio ${stamp}. Built for the Playwright marketplace smoke — safe to delete.`);
  await dev.fill('input[name="skills"]', "React, PostgreSQL, Next.js");
  await dev.fill('input[name="location"]', "Nairobi, Kenya");
  await dev.click('form:has(input[name="headline"]) button[type="submit"]');
  await dev.waitForSelector('p[role="status"]:has-text("live on the developer directory")', { timeout: 15000 });
  check("profile saved (success banner)", true);
  const profileHref = await dev.locator('a[href^="/developers/"]').first().getAttribute("href");
  const DEV_ID = (profileHref ?? "").split("/").pop() ?? "";
  check("public page link present", /^\/developers\/.+/.test(profileHref ?? ""), String(profileHref));
  check("public page link uses session user id", DEV_ID.length > 10, DEV_ID);

  await dev.goto(`${BASE}/developers/${DEV_ID}`, { waitUntil: "networkidle" });
  const pubProfile = (await dev.locator("main").first().textContent()) ?? "";
  check("public profile shows headline", pubProfile.includes(HEADLINE));
  check("public profile shows skills", pubProfile.includes("React") && pubProfile.includes("PostgreSQL"));
  check("public profile shows commission terms", pubProfile.includes("fixed commission of 10%"));

  // ---- 3. Submit project from dashboard ----
  console.log("3. Submit project");
  await dev.goto(`${BASE}/dashboard/projects/new`, { waitUntil: "networkidle" });
  check("submission form renders", (await dev.locator('form input[name="title"]').count()) === 1);
  const nameVal = await dev.inputValue('input[name="name"]');
  const emailVal = await dev.inputValue('input[name="email"]');
  check("name prefilled from session", nameVal === "E2E Developer", JSON.stringify(nameVal));
  check("email prefilled from session", emailVal === DEV_EMAIL, JSON.stringify(emailVal));
  check("ownership checkbox present", (await dev.locator('input[name="ownershipConsent"]').count()) === 1);
  await dev.fill('input[name="title"]', PROJECT_TITLE);
  await dev.selectOption('select[name="category"]', "Businesses and projects");
  await dev.fill('textarea[name="description"]', "Created by the Playwright marketplace smoke test. Safe to convert, publish or delete.");
  await dev.check('input[name="consent"]');
  await dev.check('input[name="ownershipConsent"]');
  await dev.waitForTimeout(3200); // server rejects fills faster than MIN_FILL_MS
  await dev.click('form:has(input[name="title"]) button[type="submit"]');
  await dev.waitForSelector('p:has-text("Submission received")', { timeout: 15000 });
  const refText = (await dev.locator('div[role="status"] p.font-mono').first().textContent())?.trim() ?? "";
  const REFERENCE = refText;
  check("success panel shows MP- reference", /^MP-[A-Z0-9]{8}$/.test(REFERENCE), `got "${refText}"`);

  await dev.goto(`${BASE}/dashboard/projects`, { waitUntil: "networkidle" });
  const projectsBody = (await dev.locator("main").first().textContent()) ?? "";
  check("My projects lists the submission", projectsBody.includes(PROJECT_TITLE));
  check("submission status chip visible", projectsBody.includes("Received"));

  // ---- 4. Admin review: ownership + linked account + status ----
  console.log("4. Admin review");
  const ctxAdmin = await browser.newContext();
  const admin = await ctxAdmin.newPage();
  admin.on("dialog", (d) => d.accept());
  await admin.goto(`${BASE}/admin/login`, { waitUntil: "networkidle" });
  await admin.fill('input[name="email"]', ADMIN_EMAIL);
  await admin.fill('input[name="password"]', ADMIN_PASSWORD);
  await Promise.all([
    admin.waitForURL((u) => u.pathname.startsWith("/admin") && !u.pathname.includes("login"), { timeout: 15000 }),
    admin.click('form:has(input[name="password"]) button[type="submit"]'),
  ]);
  await admin.goto(`${BASE}/admin/submissions`, { waitUntil: "networkidle" });
  const queueBody = (await admin.locator("main").last().textContent()) ?? "";
  check("submission visible in queue", queueBody.includes(REFERENCE));
  const detailHref = await admin.evaluate((ref) => {
    const links = [...document.querySelectorAll('main a[href^="/admin/submissions/"]')];
    const row = links.find((a) => a.closest("article")?.textContent?.includes(ref));
    return row?.getAttribute("href") ?? null;
  }, REFERENCE);
  check("queue row has detail link", Boolean(detailHref), String(detailHref));
  await admin.goto(`${BASE}${detailHref}`, { waitUntil: "networkidle" });
  const detailBody = (await admin.locator("main").last().textContent()) ?? "";
  check("detail shows ownership confirmed", detailBody.includes("Ownership confirmed"));
  check("detail shows linked account", detailBody.includes("Linked account") && detailBody.includes(DEV_EMAIL));

  await admin.selectOption('select[name="status"]', "UNDER_REVIEW");
  await admin.click('button:has-text("Save status")');
  await admin.waitForSelector('main span.rounded-full:has-text("Under review")', { timeout: 15000 });
  check("status saved to Under review", true);

  // ---- 5. Developer gets the status notification ----
  console.log("5. Status notification");
  await dev.goto(`${BASE}/dashboard`, { waitUntil: "networkidle" });
  await dev.waitForSelector('button[aria-label*="unread"]', { timeout: 10000 });
  await dev.click('button[aria-label*="unread"]');
  await dev.waitForSelector('li:has-text("Submission status updated")', { timeout: 10000 });
  const bellText = (await dev.locator('li:has-text("Submission status updated")').first().textContent()) ?? "";
  check("bell shows submission update", bellText.includes(PROJECT_TITLE), bellText.slice(0, 120));
  await dev.keyboard.press("Escape");

  // ---- 6. Admin converts + publishes ----
  console.log("6. Convert + publish");
  await admin.goto(`${BASE}${detailHref}`, { waitUntil: "networkidle" });
  await Promise.all([
    admin.waitForURL((u) => /^\/admin\/listings\/[^/]+$/.test(u.pathname), { timeout: 15000 }),
    admin.click('button:has-text("Approve & create draft listing")'),
  ]);
  check("conversion redirects to listing edit", /^\/admin\/listings\/[^/]+$/.test(new URL(admin.url()).pathname), admin.url());
  await admin.goto(`${BASE}/admin/listings`, { waitUntil: "networkidle" });
  const liveBtn = admin.locator(`tr:has-text("${PROJECT_TITLE}") button[title="Turn on live"]`);
  check("listing listed as draft", (await liveBtn.count()) === 1);
  await liveBtn.click();
  await admin.waitForSelector(`tr:has-text("${PROJECT_TITLE}") button[title="Turn off live"]`, { timeout: 10000 });
  check("listing published (Live)", true);

  // ---- 7. Public listing: seller link + commission note ----
  console.log("7. Public listing + profile");
  await dev.goto(`${BASE}/dashboard/projects`, { waitUntil: "networkidle" });
  const liveHref = await dev.locator(`main a[href^="/buy-sell/"]:has-text("Live on the marketplace")`).getAttribute("href");
  check("My projects links the live listing", Boolean(liveHref), String(liveHref));
  const LISTING_PATH = liveHref ?? "";

  await dev.goto(`${BASE}${LISTING_PATH}`, { waitUntil: "networkidle" });
  const listingBody = (await dev.locator("main").first().textContent()) ?? "";
  check("listing page shows title", listingBody.includes(PROJECT_TITLE));
  check("commission note shown", listingBody.includes("charges sellers a fixed 10%"));
  const sellerLink = await dev.locator(`a[href="/developers/${DEV_ID}"]`).count();
  check("seller links to public profile", sellerLink > 0);

  await dev.goto(`${BASE}/developers`, { waitUntil: "networkidle" });
  await dev.fill('input[name="q"]', HEADLINE);
  await dev.click('form:has(input[name="q"]) button[type="submit"]');
  await dev.waitForURL((u) => u.pathname === "/developers", { timeout: 10000 });
  const dirBody = (await dev.locator("main").first().textContent()) ?? "";
  check("directory search finds the developer", dirBody.includes("E2E Developer"));
  await dev.goto(`${BASE}/developers/${DEV_ID}`, { waitUntil: "networkidle" });
  const devProfile = (await dev.locator("main").first().textContent()) ?? "";
  check("profile lists the live project", devProfile.includes(PROJECT_TITLE));

  // ---- 8. Investor signs in and sends an inquiry ----
  console.log("8. Investor inquiry");
  const ctxInv = await browser.newContext();
  const inv = await ctxInv.newPage();
  inv.on("dialog", (d) => d.accept());
  await inv.goto(`${BASE}/signup`, { waitUntil: "networkidle" });
  await inv.fill('input[name="name"]', "E2E Investor");
  await inv.fill('input[name="email"]', INVESTOR_EMAIL);
  await inv.fill('input[name="password"]', INVESTOR_PASS);
  await inv.selectOption('select[name="role"]', "investor");
  await inv.click('form:has(select[name="role"]) button[type="submit"]');
  await inv.waitForURL((u) => u.pathname.startsWith("/dashboard"), { timeout: 15000 });
  check("investor reaches dashboard", true);

  await inv.goto(`${BASE}${LISTING_PATH}`, { waitUntil: "networkidle" });
  check("inquiry form present", (await inv.locator('form textarea[name="message"]').count()) === 1);
  await inv.fill('input[name="name"]', "E2E Investor");
  await inv.fill('input[name="email"]', INVESTOR_EMAIL);
  await inv.fill('textarea[name="message"]', INQUIRY_MSG);
  await inv.waitForTimeout(3200); // MIN_FILL_MS
  await inv.click('form:has(textarea[name="message"]) button[type="submit"]');
  await inv.waitForSelector('div[role="status"]:has-text("has been received")', { timeout: 15000 });
  const inquiryRef = (await inv.locator('div[role="status"] p.font-mono').first().textContent())?.trim() ?? "";
  check("inquiry shows MP- reference", /^MP-[A-Z0-9]{8}$/.test(inquiryRef), `got "${inquiryRef}"`);

  // Investor sees it under My inquiries; developer does not.
  await inv.goto(`${BASE}/dashboard/inquiries`, { waitUntil: "networkidle" });
  const invInq = (await inv.locator("main").first().textContent()) ?? "";
  check("investor My inquiries lists it", invInq.includes(inquiryRef) && invInq.includes(PROJECT_TITLE));
  await dev.goto(`${BASE}/dashboard/inquiries`, { waitUntil: "networkidle" });
  const devInq = (await dev.locator("main").first().textContent()) ?? "";
  check("developer My inquiries empty (ownership)", devInq.includes("No inquiries yet"));

  // ---- 9. Cleanup ----
  console.log("9. Cleanup (DB)");
  const q = (sql) =>
    execSync(`psql "${DB_URL}" -v ON_ERROR_STOP=1 -c "${sql.replace(/"/g, '\\"')}"`, { stdio: "pipe" }).toString();
  try {
    q(`DELETE FROM "SellerSubmission" WHERE reference = '${REFERENCE}';`);
    q(`DELETE FROM "Listing" WHERE slug = '${LISTING_PATH.split("/").pop()}';`);
    q(`DELETE FROM "user" WHERE email IN ('${DEV_EMAIL}', '${INVESTOR_EMAIL}');`);
    check("test submission, listing and users removed", true);
  } catch (err) {
    check("cleanup", false, String(err).slice(0, 200));
  }

  await ctxAdmin.close();
  await ctxDev.close();
  await ctxInv.close();
} catch (err) {
  failed++;
  console.error("FATAL:", err);
} finally {
  await browser.close();
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
