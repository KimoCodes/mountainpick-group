// Inquiry tracking e2e smoke — run: node .qa-track.smoke.mjs
// Covers: listing inquiry → code shown → /track lookup; contact enquiry → ?ref= thank-you → /track lookup;
// negative lookup; prints created references for cleanup.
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
const CODE_RE = /MP-[A-Z0-9]{8}/; // no trailing \b — textContent runs the code into the next word

const BUYER_EMAIL = `e2e-track-buyer-${Date.now()}@example.com`;
const SENDER_EMAIL = `e2e-track-sender-${Date.now()}@example.com`;
let listingRef = "";
let contactRef = "";

const browser = await chromium.launch({ channel: "chrome" });
const ctx = await browser.newContext();
const page = await ctx.newPage();

try {
  // ---- 1. Listing inquiry on a published listing ----
  console.log("1. Listing inquiry");
  await page.goto(`${BASE}/buy-sell/im-system`, { waitUntil: "networkidle" });
  await page.fill("#inquiry-name", "E2E Track Buyer");
  await page.fill("#inquiry-email", BUYER_EMAIL);
  await page.fill("#inquiry-message", "E2E smoke test inquiry — safe to delete from the admin inbox.");
  await page.waitForTimeout(3200); // MIN_FILL_MS
  await page.click('button:has-text("Send inquiry")');
  const successPanel = page.locator('div[role="status"]');
  await successPanel.waitFor({ state: "visible", timeout: 20000 });
  const successText = (await successPanel.textContent()) ?? "";
  listingRef = successText.match(CODE_RE)?.[0] ?? "";
  check("success panel shows a tracking code", listingRef.length === 11, listingRef || successText.slice(0, 120));
  check("success panel links to /track", (await successPanel.locator('a[href="/track"]').count()) === 1);

  // ---- 2. Track lookup for the listing inquiry ----
  console.log("2. /track lookup (listing inquiry)");
  await successPanel.locator('a[href="/track"]').click();
  await page.waitForURL((u) => u.pathname === "/track", { timeout: 15000 });
  await page.fill("#reference", listingRef);
  await page.fill("#email", BUYER_EMAIL);
  await page.click('button:has-text("Check status")');
  const foundCard = page.locator('div[role="status"]');
  await foundCard.waitFor({ state: "visible", timeout: 15000 });
  const foundText = (await foundCard.textContent()) ?? "";
  check("found card shows the listing title", foundText.includes("IM system"), foundText.slice(0, 150));
  check("found card shows status chip New", foundText.includes("New"));
  check("found card shows kind", foundText.includes("Listing inquiry"));
  check("found card shows the code", foundText.includes(listingRef));
  check("found card links to the listing", (await foundCard.locator('a[href="/buy-sell/im-system"]').count()) === 1);

  // negative lookup: right code, wrong email
  await foundCard.locator('button:has-text("Check another inquiry")').click();
  await page.waitForLoadState("networkidle");
  await page.fill("#reference", listingRef);
  await page.fill("#email", "wrong-address@example.com");
  await page.click('button:has-text("Check status")');
  const alertBox = page.locator('div[role="alert"]:not(#__next-route-announcer__)');
  await alertBox.waitFor({ state: "visible", timeout: 15000 });
  const alertText = (await alertBox.textContent()) ?? "";
  check("wrong email is rejected", alertText.includes("No inquiry or project request matches"), alertText.slice(0, 120));

  // ---- 3. Contact enquiry → thank-you?ref= → track ----
  console.log("3. Contact enquiry + thank-you code");
  await page.goto(`${BASE}/contact`, { waitUntil: "networkidle" });
  await page.fill("#name", "E2E Track Sender");
  await page.fill("#email", SENDER_EMAIL);
  await page.selectOption("#category", "General enquiry");
  await page.fill("#subject", "E2E tracking smoke test");
  await page.fill("#message", "E2E smoke test enquiry — safe to delete from the admin inbox.");
  await page.check("#consent");
  await page.waitForTimeout(3200); // MIN_FILL_MS
  await Promise.all([
    page.waitForURL((u) => u.pathname === "/thank-you" && u.search.includes("ref="), { timeout: 20000 }),
    page.click('button:has-text("Send enquiry")'),
  ]);
  const thankYouUrl = new URL(page.url());
  contactRef = thankYouUrl.searchParams.get("ref") ?? "";
  check("redirect carries a tracking code", CODE_RE.test(contactRef), contactRef);
  const thankText = (await page.locator("body").textContent()) ?? "";
  check("thank-you page shows the code", thankText.includes(contactRef));
  check("thank-you page links to /track", (await page.locator('a[href="/track"]').count()) >= 1);

  await page.goto(`${BASE}/track`, { waitUntil: "networkidle" });
  await page.fill("#reference", contactRef);
  await page.fill("#email", SENDER_EMAIL);
  await page.click('button:has-text("Check status")');
  const contactCard = page.locator('div[role="status"]');
  await contactCard.waitFor({ state: "visible", timeout: 15000 });
  const contactCardText = (await contactCard.textContent()) ?? "";
  check("contact lookup finds the enquiry", contactCardText.includes("E2E tracking smoke test"), contactCardText.slice(0, 150));
  check("contact lookup shows kind", contactCardText.includes("General enquiry"));
} catch (err) {
  failed++;
  console.log(`  ✗ unexpected error — ${err.message}`);
} finally {
  await browser.close();
}

console.log(`\nLISTING_REF=${listingRef}`);
console.log(`CONTACT_REF=${contactRef}`);
console.log(`${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
