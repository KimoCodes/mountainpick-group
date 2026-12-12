// Seller submission e2e smoke — run: node .qa-sell.smoke.mjs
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
const ctx = await browser.newContext();
const page = await ctx.newPage();
page.on("dialog", (d) => d.accept());

try {
  // ---- 1. Public sell form ----
  console.log("1. Public form /sell");
  await page.goto(`${BASE}/sell`, { waitUntil: "networkidle" });
  check("page renders with form", await page.locator('form input[name="title"]').count() === 1);
  check("category select present", await page.locator('select[name="category"]').count() === 1);
  check("documents input present", await page.locator('input[name="documents"]').count() === 1);
  check("consent checkbox present", await page.locator('input[name="consent"]').count() === 1);
  check("ownership consent checkbox present", await page.locator('input[name="ownershipConsent"]').count() === 1);
  check("nav has Sell link", await page.locator('header a[href="/sell"]').count() > 0);

  await page.fill('input[name="name"]', "E2E Seller");
  await page.fill('input[name="email"]', "e2e-seller@example.com");
  await page.fill('input[name="title"]', "E2E test item for submission smoke");
  await page.selectOption('select[name="category"]', "Businesses and projects");
  await page.fill('textarea[name="description"]', "Created by the Playwright smoke test. Safe to convert or ignore.");
  await page.check('input[name="consent"]');
  await page.check('input[name="ownershipConsent"]');
  await page.waitForTimeout(3200); // server rejects fills faster than MIN_FILL_MS
  await page.click('button[type="submit"]');
  await page.waitForSelector('p:has-text("Submission received")', { timeout: 15000 });
  const refText = (await page.locator("main p.font-mono").first().textContent())?.trim() ?? "";
  const REFERENCE = refText;
  check("success panel shows MP- reference", /^MP-[A-Z0-9]{8}$/.test(REFERENCE), `got "${refText}"`);
  check("link to /sell/status shown", await page.locator('a[href="/sell/status"]').count() > 0);

  // ---- 2. Tracking lookup ----
  console.log("2. Tracking /sell/status");
  await page.goto(`${BASE}/sell/status`, { waitUntil: "networkidle" });
  await page.fill('input[name="reference"]', REFERENCE);
  await page.fill('input[name="email"]', "wrong@example.com");
  await page.click('button[type="submit"]');
  await page.waitForSelector('p:has-text("No submission matches")', { timeout: 10000 });
  check("wrong email rejected", true);

  await page.fill('input[name="reference"]', REFERENCE);
  await page.fill('input[name="email"]', "e2e-seller@example.com");
  await page.click('button[type="submit"]');
  await page.waitForSelector('span:has-text("Received")', { timeout: 10000 });
  const shownTitle = await page.locator("main h2").first().textContent();
  check("correct email finds submission", (shownTitle ?? "").includes("E2E test item"), `title: ${shownTitle}`);

  // ---- 3. Admin gate ----
  console.log("3. Admin gate + login");
  await page.goto(`${BASE}/admin/submissions`, { waitUntil: "networkidle" });
  check("unauthenticated redirected to login", page.url().includes("/admin/login"), page.url());
  await page.fill('input[name="email"]', ADMIN_EMAIL);
  await page.fill('input[name="password"]', ADMIN_PASSWORD);
  await Promise.all([
    page.waitForURL((u) => u.pathname.startsWith("/admin") && !u.pathname.includes("login"), { timeout: 15000 }),
    page.click('button[type="submit"]'),
  ]);
  await page.goto(`${BASE}/admin/submissions`, { waitUntil: "networkidle" });
  check("login reaches admin + submissions queue", true);

  const body = await page.locator("main").last().textContent();
  check("nav has Submissions link", await page.locator('nav a[href="/admin/submissions"]').count() > 0);
  check("seeded submission visible", (body ?? "").includes("MP-A1B2C3D4"));
  check("e2e submission visible", (body ?? "").includes(REFERENCE));
  const badge = await page.locator('nav a[href="/admin/submissions"] span').first().textContent();
  check("RECEIVED badge present", (badge ?? "").trim().length > 0, `badge: ${badge}`);

  // ---- 4. Status filter ----
  console.log("4. Status filter");
  await page.goto(`${BASE}/admin/submissions?status=REJECTED`, { waitUntil: "networkidle" });
  const rejBody = await page.locator("main").last().textContent();
  check("REJECTED filter shows seeded rejected", (rejBody ?? "").includes("MP-9A8B7C6D"));
  check("REJECTED filter hides RECEIVED", !(rejBody ?? "").includes("MP-A1B2C3D4"));

  // ---- 5. Detail: status + note ----
  console.log("5. Detail workflow");
  await page.goto(`${BASE}/admin/submissions`, { waitUntil: "networkidle" });
  const detailHref = await page.evaluate((ref) => {
    const links = [...document.querySelectorAll('main a[href^="/admin/submissions/"]')];
    const row = links.find((a) => a.closest("article")?.textContent?.includes(ref));
    return row?.getAttribute("href") ?? null;
  }, "MP-A1B2C3D4");
  check("seeded row has detail link", Boolean(detailHref), String(detailHref));

  await page.goto(`${BASE}${detailHref}`, { waitUntil: "networkidle" });
  check("detail shows reference", (await page.locator("main").last().textContent())?.includes("MP-A1B2C3D4"));
  check(
    "non-listing category blocks conversion",
    await page.locator('p:has-text("category that is no longer allowed")').count() === 1,
  );

  await page.selectOption('select[name="status"]', "UNDER_REVIEW");
  await page.click('button:has-text("Save status")');
  await page.waitForSelector('main span.rounded-full:has-text("Under review")', { timeout: 15000 });
  check("status saved to Under review", true);

  await page.fill('textarea[name="adminNote"]', "Smoke-test note — checking the note save path.");
  await page.click('button:has-text("Save note")');
  await page.waitForFunction(
    () => document.querySelector('textarea[name="adminNote"]')?.value.includes("Smoke-test note"),
    undefined,
    { timeout: 15000 },
  );
  check("admin note persisted", true);

  // ---- 6. Convert e2e submission to a draft listing ----
  console.log("6. Convert to listing");
  await page.goto(`${BASE}/admin/submissions`, { waitUntil: "networkidle" });
  const convertHref = await page.evaluate((ref) => {
    const links = [...document.querySelectorAll('main a[href^="/admin/submissions/"]')];
    const row = links.find((a) => a.closest("article")?.textContent?.includes(ref));
    return row?.getAttribute("href") ?? null;
  }, REFERENCE);
  await page.goto(`${BASE}${convertHref}`, { waitUntil: "networkidle" });
  await Promise.all([
    page.waitForURL((u) => /^\/admin\/listings\/[^/]+$/.test(u.pathname), { timeout: 15000 }),
    page.click('button:has-text("Approve & create draft listing")'),
  ]);
  check("conversion redirects to listing edit", /^\/admin\/listings\/[^/]+$/.test(new URL(page.url()).pathname), page.url());
  const editBody = await page.locator("main").last().textContent();
  check("listing edit shows converted title", (editBody ?? "").includes("E2E test item for submission smoke"));

  await page.goto(`${BASE}${convertHref}`, { waitUntil: "networkidle" });
  await page.waitForSelector('span.rounded-full:has-text("Approved")', { timeout: 10000 });
  check("submission now APPROVED", true);
  check("listing link shown on detail", await page.locator('main a[href^="/admin/listings/"]').count() > 0);

  // ---- 7. Public CTA ----
  console.log("7. Public links");
  await page.goto(`${BASE}/buy-sell`, { waitUntil: "networkidle" });
  check("buy-sell CTA links to /sell", (await page.locator('a[href="/sell"]').count()) > 0);
  await page.click('a[href="/sell"]');
  await page.waitForURL((u) => u.pathname === "/sell", { timeout: 10000 });
  check("CTA navigates to /sell", true);
} catch (err) {
  failed++;
  console.error("FATAL:", err.message);
} finally {
  await browser.close();
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
