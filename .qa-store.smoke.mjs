// Product store e2e smoke — run: node .qa-store.smoke.mjs
// Covers: admin creates product listing → buyer signup → checkout (offline order)
// → admin fulfils with license key → buyer sees license → support ticket round-trip.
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
const PRODUCT_TITLE = `E2E Product ${stamp}`;
const PRODUCT_SLUG = `e2e-product-${stamp.toLowerCase()}`;
const BUYER_EMAIL = `e2e-buyer-${stamp}@example.com`;
const BUYER_PASS = "e2e-buyer-passw0rd";
const LICENSE_KEY = `E2E-KEY-${stamp}`;
const TICKET_SUBJECT = `E2E licence issue ${stamp}`;
const STAFF_REPLY = `E2E staff reply ${stamp}`;
const BUYER_REPLY = `E2E buyer follow-up ${stamp}`;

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
  // ---- 1. Admin creates a product listing ----
  console.log("1. Admin creates product listing");
  const ctxAdmin = await browser.newContext();
  const admin = await ctxAdmin.newPage();
  admin.on("dialog", (d) => d.accept());
  await admin.goto(`${BASE}/admin/login`, { waitUntil: "networkidle" });
  await admin.fill('input[name="email"]', ADMIN_EMAIL);
  await admin.fill('input[name="password"]', ADMIN_PASSWORD);
  await Promise.all([
    admin.waitForURL((u) => u.pathname.startsWith("/admin") && !u.pathname.includes("login"), { timeout: 15000 }),
    admin.click('button[type="submit"]'),
  ]);

  await admin.goto(`${BASE}/admin/listings/new`, { waitUntil: "networkidle" });
  check("listing form has Type select", (await admin.locator('select[name="kind"]').count()) === 1);
  await admin.fill('input[name="title"]', PRODUCT_TITLE);
  await admin.fill('input[name="slug"]', PRODUCT_SLUG);
  await admin.selectOption('select[name="category"]', "Software and programs");
  await admin.selectOption('select[name="kind"]', "PRODUCT");
  await admin.fill('input[name="version"]', "1.0.0");
  await admin.fill('input[name="demoUrl"]', "https://example.com/demo");
  await admin.fill('textarea[name="licenseTerms"]', "Single-seat evaluation license. No redistribution.");
  await admin.fill('input[name="price"]', "49.99");
  await admin.fill('textarea[name="summary"]', `E2E digital product ${stamp} created by the smoke test.`);
  await admin.fill('textarea[name="description"]', "Full description of the E2E digital product created by the Playwright smoke test. Safe to delete.");
  await admin.click('form button[type="submit"]:has-text("Create listing")');
  await admin.waitForURL((u) => u.pathname.startsWith("/admin/listings/") && !u.pathname.endsWith("/new"), { timeout: 15000 });
  check("listing created (edit page opens)", true);
  const savedKind = await admin.inputValue('select[name="kind"]');
  check("kind persisted as PRODUCT", savedKind === "PRODUCT", `got ${savedKind}`);

  // Product-only section: tiers + updates
  check("pricing tiers editor present", (await admin.locator('input[id^="tier-name-"]').count()) > 0);
  check("product updates section present", (await admin.locator('button:has-text("Add update")').count()) > 0);

  // Publish: new listings start as drafts — flip the Live flag on the list page.
  await admin.goto(`${BASE}/admin/listings`, { waitUntil: "networkidle" });
  const liveBtn = admin.locator(`tr:has-text("${PRODUCT_TITLE}") button[title="Turn on live"]`);
  check("listing listed as draft", (await liveBtn.count()) === 1);
  await liveBtn.click();
  await admin.waitForSelector(`tr:has-text("${PRODUCT_TITLE}") button[title="Turn off live"]`, { timeout: 10000 });
  check("listing published (Live)", true);

  // ---- 2. Public product page renders as a product ----
  console.log("2. Public product page");
  const ctxPublic = await browser.newContext();
  const pub = await ctxPublic.newPage();
  await pub.goto(`${BASE}/buy-sell/${PRODUCT_SLUG}`, { waitUntil: "networkidle" });
  const pubBody = (await pub.locator("main").first().textContent()) ?? "";
  check("product page shows title", pubBody.includes(PRODUCT_TITLE));
  check("Product badge visible", (await pub.locator('main span:has-text("Product")').count()) > 0);
  check("license terms shown", pubBody.includes("Single-seat evaluation license"));
  check("version shown", pubBody.includes("1.0.0"));
  check("demo link present", (await pub.locator(`main a[href="https://example.com/demo"]`).count()) > 0);
  check("Buy now box present", (await pub.locator('a:has-text("Buy now")').count()) > 0);
  await ctxPublic.close();

  // ---- 3. Marketplace index filters ----
  console.log("3. Marketplace kind filter");
  const ctxIdx = await browser.newContext();
  const idx = await ctxIdx.newPage();
  await idx.goto(`${BASE}/buy-sell`, { waitUntil: "networkidle" });
  check("kind filter has Product option", (await idx.locator('select#kind option[value="PRODUCT"]').count()) === 1);
  await idx.goto(`${BASE}/buy-sell?kind=PRODUCT`, { waitUntil: "networkidle" });
  const idxBody = (await idx.locator("main").first().textContent()) ?? "";
  check("product appears under kind=PRODUCT", idxBody.includes(PRODUCT_TITLE));
  await idx.goto(`${BASE}/buy-sell?kind=CLASSIFIED`, { waitUntil: "networkidle" });
  const idxBody2 = (await idx.locator("main").first().textContent()) ?? "";
  check("product hidden under kind=CLASSIFIED", !idxBody2.includes(PRODUCT_TITLE));
  await ctxIdx.close();

  // ---- 4. Buyer signup + checkout ----
  console.log("4. Buyer signup + offline order");
  const ctxBuyer = await browser.newContext();
  const buyer = await ctxBuyer.newPage();
  buyer.on("dialog", (d) => d.accept());
  await buyer.goto(`${BASE}/signup`, { waitUntil: "networkidle" });
  await buyer.fill('input[name="name"]', "E2E Buyer");
  await buyer.fill('input[name="email"]', BUYER_EMAIL);
  await buyer.fill('input[name="password"]', BUYER_PASS);
  await buyer.selectOption('select[name="role"]', "buyer");
  await buyer.click('form button[type="submit"]');
  await buyer.waitForURL((u) => u.pathname.startsWith("/dashboard"), { timeout: 15000 });
  check("buyer reaches dashboard", true);

  await buyer.goto(`${BASE}/buy-sell/${PRODUCT_SLUG}/buy`, { waitUntil: "networkidle" });
  check("checkout renders", (await buyer.locator('h1:has-text("Place your order")').count()) === 1);
  check("consent checkbox present", (await buyer.locator('input[name="consent"]').count()) === 1);
  check("license terms visible on checkout", ((await buyer.locator("main").first().textContent()) ?? "").includes("Single-seat evaluation license"));

  await buyer.check('input[name="consent"]');
  await buyer.click('form:has(input[name="consent"]) button[type="submit"]');
  await buyer.waitForURL((u) => u.pathname.startsWith("/dashboard/orders/") && !u.pathname.endsWith("/orders"), { timeout: 15000 });
  const orderUrl = buyer.url();
  const orderId = orderUrl.split("/").pop();
  check("order page opens", Boolean(orderId));
  const buyerOrderBody = (await buyer.locator("main").first().textContent()) ?? "";
  check("order shows MP- reference", /MP-[A-Z0-9]{8}/.test(buyerOrderBody), buyerOrderBody.slice(0, 120));
  check("order status: awaiting fulfilment", buyerOrderBody.includes("Awaiting fulfilment"));
  check("offline payment note shown", buyerOrderBody.includes("arranged offline") || buyerOrderBody.includes("offline"));
  check("no license yet", !buyerOrderBody.includes("Your license"));
  const orderRef = buyerOrderBody.match(/MP-[A-Z0-9]{8}/)?.[0] ?? "";

  // Buyer dashboard cards link to orders + support
  await buyer.goto(`${BASE}/dashboard`, { waitUntil: "networkidle" });
  check("dashboard has Orders card link", (await buyer.locator('a[href="/dashboard/orders"]').count()) > 0);
  check("dashboard has Support card link", (await buyer.locator('a[href="/dashboard/support"]').count()) > 0);

  // ---- 5. Admin fulfils the order ----
  console.log("5. Admin fulfils order");
  await admin.goto(`${BASE}/admin/orders?q=${encodeURIComponent(orderRef)}`, { waitUntil: "networkidle" });
  const ordersBody = (await admin.locator("main").last().textContent()) ?? "";
  check("order in admin inbox", ordersBody.includes(orderRef));
  check("Orders nav link present", (await admin.locator('nav a[href="/admin/orders"]').count()) > 0);
  await admin.locator(`main a:has-text("${orderRef}")`).first().click();
  await admin.waitForURL(/\/admin\/orders\/[a-z0-9-]+$/, { timeout: 10000 });
  check("fulfil form present", (await admin.locator('input[id="licenseKey"]').count()) === 1);

  await admin.fill('input[id="licenseKey"]', LICENSE_KEY);
  await admin.click('form:has(input#licenseKey) button[type="submit"]');
  await admin.waitForSelector('h2:has-text("License & note")', { timeout: 15000 });
  check("order fulfilled (delivery form appears)", true);
  const adminOrderBody = (await admin.locator("main").last().textContent()) ?? "";
  check("status shows Delivered", adminOrderBody.includes("Delivered"));

  // ---- 6. Buyer sees license after fulfilment ----
  console.log("6. Buyer sees licence");
  await buyer.goto(orderUrl, { waitUntil: "networkidle" });
  const buyerDelivered = (await buyer.locator("main").first().textContent()) ?? "";
  check("status: Delivered", buyerDelivered.includes("Delivered"));
  check("licence key visible", buyerDelivered.includes(LICENSE_KEY));
  check("licence panel heading", (await buyer.locator('h2:has-text("Your license")').count()) === 1);

  // ---- 7. Support ticket round-trip ----
  console.log("7. Support ticket round-trip");
  await buyer.goto(`${BASE}/dashboard/support/new?orderId=${orderId}`, { waitUntil: "networkidle" });
  check("new ticket form shows order context", ((await buyer.locator("main").first().textContent()) ?? "").includes(PRODUCT_TITLE));
  await buyer.fill("#subject", TICKET_SUBJECT);
  await buyer.fill("#ticket-body", "The licence key does not activate. Error: invalid key.");
  await buyer.click('form:has(input#subject) button[type="submit"]');
  await buyer.waitForURL((u) => u.pathname.startsWith("/dashboard/support/") && !u.pathname.endsWith("/support/new"), { timeout: 15000 });
  check("ticket page opens", true);
  const buyerTicketBody = (await buyer.locator("main").first().textContent()) ?? "";
  check("ticket shows reference", /MP-[A-Z0-9]{8}/.test(buyerTicketBody));
  check("ticket status: awaiting support", buyerTicketBody.includes("Awaiting support"));
  check("first message visible", buyerTicketBody.includes("invalid key"));

  // Admin replies
  await admin.goto(`${BASE}/admin/support?q=${encodeURIComponent(TICKET_SUBJECT)}`, { waitUntil: "networkidle" });
  const supportBody = (await admin.locator("main").last().textContent()) ?? "";
  check("ticket in admin inbox", supportBody.includes(TICKET_SUBJECT));
  check("Support nav link present", (await admin.locator('nav a[href="/admin/support"]').count()) > 0);
  check("needs reply badge", supportBody.includes("Needs reply"));
  await admin.locator(`main a:has-text("${TICKET_SUBJECT}")`).first().click();
  await admin.waitForURL(/\/admin\/support\/[a-z0-9-]+$/, { timeout: 10000 });
  await admin.fill("#staff-reply", STAFF_REPLY);
  await admin.click('form:has(textarea#staff-reply) button[type="submit"]');
  await admin.waitForSelector(`li:has-text("${STAFF_REPLY}")`, { timeout: 15000 });
  check("staff reply posted", true);
  const adminTicketBody = (await admin.locator("main").last().textContent()) ?? "";
  check("status flipped to awaiting buyer", adminTicketBody.includes("Awaiting your reply"));

  // Buyer reads reply, replies, closes
  await buyer.goto(buyer.url(), { waitUntil: "networkidle" });
  const buyerAfterReply = (await buyer.locator("main").first().textContent()) ?? "";
  check("buyer sees staff reply", buyerAfterReply.includes(STAFF_REPLY));
  check("ticket now awaiting buyer", buyerAfterReply.includes("Awaiting your reply"));

  await buyer.fill("#ticket-reply", BUYER_REPLY);
  await buyer.click('form:has(textarea#ticket-reply) button[type="submit"]');
  await buyer.waitForSelector(`li:has-text("${BUYER_REPLY}")`, { timeout: 15000 });
  check("buyer reply posted", true);

  await buyer.click('form button:has-text("Close ticket")');
  await buyer.waitForSelector('span:has-text("Closed")', { timeout: 10000 });
  check("ticket closed", true);

  // Admin sees closed ticket + order detail shows the ticket link
  await admin.goto(`${BASE}/admin/orders/${orderId}`, { waitUntil: "networkidle" });
  const adminOrderTickets = (await admin.locator("main").last().textContent()) ?? "";
  check("order detail links support ticket", adminOrderTickets.includes(TICKET_SUBJECT));

  // ---- 8. Checkout guards: signed-out cannot order ----
  console.log("8. Signed-out checkout guard");
  const ctxAnon = await browser.newContext();
  const anon = await ctxAnon.newPage();
  await anon.goto(`${BASE}/buy-sell/${PRODUCT_SLUG}/buy`, { waitUntil: "networkidle" });
  const anonBody = (await anon.locator("main").first().textContent()) ?? "";
  check("signed-out sees sign-in CTA, no form", (await anon.locator('input[name="consent"]').count()) === 0);
  check("sign-in CTA mentions account", /sign in|Sign in|account/i.test(anonBody));
  await ctxAnon.close();

  // ---- 9. Cleanup ----
  console.log("9. Cleanup (DB)");
  const q = (sql) =>
    execSync(`psql "${DB_URL}" -v ON_ERROR_STOP=1 -c "${sql.replace(/"/g, '\\"')}"`, { stdio: "pipe" }).toString();
  try {
    q(`DELETE FROM "Listing" WHERE slug = '${PRODUCT_SLUG}';`);
    q(`DELETE FROM "user" WHERE email = '${BUYER_EMAIL}';`);
    check("test listing + buyer removed (orders/tickets cascade)", true);
  } catch (err) {
    check("cleanup", false, String(err).slice(0, 200));
  }

  await ctxAdmin.close();
  await ctxBuyer.close();
} catch (err) {
  failed++;
  console.error("FATAL:", err);
} finally {
  await browser.close();
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
