// Custom development e2e smoke — run: node .qa-requests.smoke.mjs
// Covers: public /start-a-project → track → admin proposal → client signup →
// dashboard request → proposal accept → engagement (milestone, invoice, docs, messages).
import { chromium } from "playwright";
import { readFileSync } from "node:fs";
import { execSync } from "node:child_process";

const BASE = "http://localhost:3000";
const env = readFileSync(".env", "utf8");
const DB_URL = env
  .match(/^DATABASE_URL=(.+)$/m)?.[1]
  ?.trim()
  .replace(/^"|"$/g, "")
  .replace(/\?schema=public$/, "");
const ADMIN_EMAIL = env.match(/^ADMIN_EMAIL=(.+)$/m)?.[1]?.trim();
const ADMIN_PASSWORD = env.match(/^ADMIN_PASSWORD=(.+)$/m)?.[1]?.trim();
if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
  console.error("ADMIN_EMAIL / ADMIN_PASSWORD missing from .env");
  process.exit(1);
}

const stamp = Date.now().toString(36).toUpperCase();
const PUBLIC_TITLE = `E2E public request ${stamp}`;
const DASH_TITLE = `E2E dashboard request ${stamp}`;
const MILESTONE_TITLE = `E2E milestone ${stamp}`;
const STAFF_MSG = `E2E staff reply ${stamp}`;
const CLIENT_MSG = `E2E client reply ${stamp}`;
const CLIENT_EMAIL = `e2e-client-${stamp}@example.com`;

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
  // ---- 1. Public request form ----
  console.log("1. Public /start-a-project");
  const ctxPublic = await browser.newContext();
  const pub = await ctxPublic.newPage();
  pub.on("dialog", (d) => d.accept());
  await pub.goto(`${BASE}/start-a-project`, { waitUntil: "networkidle" });
  check("page renders with form", (await pub.locator('form textarea[name="description"]').count()) === 1);
  check("nav has Start a Project link", (await pub.locator('header a[href="/start-a-project"]').count()) > 0);
  check("consent checkbox present", (await pub.locator('input[name="consent"]').count()) === 1);

  await pub.fill('input[name="title"]', PUBLIC_TITLE);
  await pub.selectOption('select[name="category"]', "Web application");
  await pub.fill('textarea[name="description"]', "Created by the Playwright smoke test. Safe to propose, close or ignore.");
  await pub.fill('input[name="name"]', "E2E Public Client");
  await pub.fill('input[name="email"]', "e2e-public@example.com");
  await pub.check('input[name="consent"]');
  await pub.waitForTimeout(3200); // server rejects fills faster than MIN_FILL_MS
  await pub.click('form:has(input[name="title"]) button[type="submit"]');
  await pub.waitForURL(/\/thank-you\?ref=MP-/, { timeout: 15000 });
  const refText = (await pub.locator("main p.font-mono").first().textContent())?.trim() ?? "";
  const PUBLIC_REF = refText;
  check("thank-you shows MP- reference", /^MP-[A-Z0-9]{8}$/.test(PUBLIC_REF), `got "${refText}"`);

  // ---- 2. Tracking finds the request ----
  console.log("2. Tracking /track");
  await pub.goto(`${BASE}/track`, { waitUntil: "networkidle" });
  await pub.fill('input[name="reference"]', PUBLIC_REF);
  await pub.fill('input[name="email"]', "e2e-public@example.com");
  await pub.click('form:has(input[name="reference"]) button[type="submit"]');
  await pub.waitForSelector('span:has-text("Submitted")', { timeout: 10000 });
  const kindText = (await pub.locator("main span.text-navy\\/60").first().textContent()) ?? "";
  check("found as Project request", kindText.includes("Project request"), `kind: ${kindText}`);
  await ctxPublic.close();

  // ---- 3. Admin: login, find request, send proposal ----
  console.log("3. Admin login + proposal on public request");
  const ctxAdmin = await browser.newContext();
  const admin = await ctxAdmin.newPage();
  admin.on("dialog", (d) => d.accept());
  await admin.goto(`${BASE}/admin/requests`, { waitUntil: "networkidle" });
  check("unauthenticated redirected to login", admin.url().includes("/admin/login"), admin.url());
  await admin.fill('input[name="email"]', ADMIN_EMAIL);
  await admin.fill('input[name="password"]', ADMIN_PASSWORD);
  await Promise.all([
    admin.waitForURL((u) => u.pathname.startsWith("/admin") && !u.pathname.includes("login"), { timeout: 15000 }),
    admin.click('button[type="submit"]'),
  ]);
  await admin.goto(`${BASE}/admin/requests?q=${encodeURIComponent(PUBLIC_TITLE)}`, { waitUntil: "networkidle" });
  const listBody = (await admin.locator("main").last().textContent()) ?? "";
  check("public request in inbox", listBody.includes(PUBLIC_TITLE));
  check("Requests nav link present", (await admin.locator('nav a[href="/admin/requests"]').count()) > 0);

  await admin.click(`main a:has-text("${PUBLIC_TITLE}")`);
  await admin.waitForURL(/\/admin\/requests\/[a-z0-9]+$/, { timeout: 10000 });
  const publicRequestId = admin.url().split("/").pop();
  check("detail page opens", Boolean(publicRequestId));

  await admin.fill("#summary", "E2E proposal: build the described web application in two milestones.");
  await admin.fill("#amount", "12000");
  await admin.click('button:has-text("Send proposal")');
  await admin.waitForSelector('span:has-text("Awaiting your response")', { timeout: 15000 });
  check("proposal sent (awaiting response)", true);
  check("workflow locked while proposal pending", (await admin.locator('p:has-text("awaiting the client")').count()) > 0);

  // ---- 4. Client signup + dashboard request ----
  console.log("4. Client signup + dashboard request");
  const ctxClient = await browser.newContext();
  const client = await ctxClient.newPage();
  client.on("dialog", (d) => d.accept());
  await client.goto(`${BASE}/signup`, { waitUntil: "networkidle" });
  await client.fill('input[name="name"]', "E2E Client");
  await client.fill('input[name="email"]', CLIENT_EMAIL);
  await client.fill('input[name="password"]', "e2e-client-passw0rd");
  await client.selectOption('select[name="role"]', "client");
  await client.click('button[type="submit"]');
  await client.waitForURL((u) => u.pathname.startsWith("/dashboard"), { timeout: 15000 });
  check("signup reaches dashboard", true);

  await client.goto(`${BASE}/dashboard/requests/new`, { waitUntil: "networkidle" });
  check("prefilled name", (await client.inputValue('input[name="name"]')) === "E2E Client");
  await client.fill('input[name="title"]', DASH_TITLE);
  await client.selectOption('select[name="category"]', "Enterprise system");
  await client.fill('textarea[name="description"]', "Created by the Playwright smoke test for the dashboard intake flow.");
  await client.click('form:has(input[name="title"]) button[type="submit"]');
  await client.waitForURL(
    (u) => /^\/dashboard\/requests\/[a-z0-9]+$/.test(u.pathname) && !u.pathname.endsWith("/new"),
    { timeout: 15000 },
  );
  const dashRequestId = client.url().split("/").pop();
  check("dashboard request created", Boolean(dashRequestId));
  check("detail shows submitted status", (await client.locator('main span:has-text("Submitted")').count()) > 0);
  check("no proposal yet message", (await client.locator('text=No proposal yet').count()) > 0);

  // ---- 5. Admin: proposal on the dashboard request ----
  console.log("5. Admin proposal on dashboard request");
  await admin.goto(`${BASE}/admin/requests?q=${encodeURIComponent(DASH_TITLE)}`, { waitUntil: "networkidle" });
  await admin.click(`main a:has-text("${DASH_TITLE}")`);
  await admin.waitForURL(/\/admin\/requests\/[a-z0-9]+$/, { timeout: 10000 });
  check("client request visible to admin", admin.url().includes(dashRequestId), `${admin.url()} vs ${dashRequestId}`);
  await admin.fill("#summary", "E2E proposal for the dashboard request: discovery, build and handover.");
  await admin.fill("#amount", "25000.50");
  await admin.fill("#validUntil", "2027-06-30");
  await admin.click('button:has-text("Send proposal")');
  await admin.waitForSelector('span:has-text("Awaiting your response")', { timeout: 15000 });
  check("proposal sent to client", true);

  // ---- 6. Client accepts → engagement ----
  console.log("6. Client accepts proposal");
  await client.goto(`${BASE}/dashboard/requests/${dashRequestId}`, { waitUntil: "networkidle" });
  check("proposal visible to client", (await client.locator('span:has-text("Awaiting your response")').count()) > 0);
  check("amount formatted", (await client.locator('main p:has-text("$25,000.50")').count()) > 0);
  await client.click('button:has-text("Accept proposal")');
  await client.waitForSelector('text=0 of 0 milestones', { timeout: 15000 });
  check("engagement section appears", true);
  check("progress shows 0 milestones", (await client.locator('text=0 of 0 milestones').count()) > 0);
  check("engagement Active chip", (await client.locator('span:has-text("Active")').count()) > 0);

  // ---- 7. Admin manages the engagement ----
  console.log("7. Admin: milestone, invoice, staff message");
  await admin.goto(`${BASE}/admin/requests/${dashRequestId}`, { waitUntil: "networkidle" });
  check("engagement panel visible", (await admin.locator("#eng-status").count()) === 1);

  await admin.fill("#m-title", MILESTONE_TITLE);
  await admin.fill("#m-description", "Discovery workshop and scope sign-off.");
  await admin.click('button:has-text("Add milestone")');
  await admin.waitForSelector(`li:has-text("${MILESTONE_TITLE}")`, { timeout: 15000 });
  check("milestone added", true);

  const msItem = admin.locator("li").filter({ hasText: MILESTONE_TITLE }).first();
  await msItem.locator('select[name="status"]').selectOption("COMPLETED");
  await msItem.locator('button:has-text("Update")').click();
  await msItem.locator('span:has-text("Completed")').waitFor({ timeout: 15000 });
  check("milestone marked completed", true);

  await admin.fill("#i-amount", "1500");
  await admin.fill("#i-description", "E2E invoice record");
  await admin.click('button:has-text("Record invoice")');
  await admin.waitForSelector('p.font-mono:has-text("INV-")', { timeout: 15000 });
  check("invoice recorded with number", true);

  await admin.fill("#staff-body", STAFF_MSG);
  await admin.click('button:has-text("Send reply")');
  await admin.waitForSelector(`p:has-text("${STAFF_MSG}")`, { timeout: 15000 });
  check("staff message posted", true);

  // ---- 8. Client sees everything and replies ----
  console.log("8. Client views engagement + replies");
  await client.goto(`${BASE}/dashboard/requests/${dashRequestId}`, { waitUntil: "networkidle" });
  const clientBody = (await client.locator("main").first().textContent()) ?? "";
  check("milestone Completed visible", clientBody.includes(MILESTONE_TITLE) && clientBody.includes("Completed"));
  check("invoice visible", /INV-\d{4}-\d{4}/.test(clientBody));
  check("staff message visible", clientBody.includes(STAFF_MSG));
  check("progress shows 1/1", (await client.locator('text=1 of 1 milestone').count()) > 0);

  await client.fill("#body", CLIENT_MSG);
  await client.click('button:has-text("Send message")');
  await client.waitForSelector(`p:has-text("${CLIENT_MSG}")`, { timeout: 15000 });
  check("client reply posted", true);

  // Client notifications from the flow
  await client.goto(`${BASE}/dashboard/notifications`, { waitUntil: "networkidle" });
  const notifBody = (await client.locator("main").first().textContent()) ?? "";
  check("notification: proposal received", notifBody.includes("Proposal received"));
  check("notification: milestone completed", notifBody.includes("Milestone completed"));

  // ---- 9. Admin sees the reply (unread badge) ----
  console.log("9. Admin unread badge");
  await admin.goto(`${BASE}/admin/requests?q=${encodeURIComponent(DASH_TITLE)}`, { waitUntil: "networkidle" });
  check("unread badge on row", (await admin.locator('span:has-text("unread")').count()) > 0);
  await admin.goto(`${BASE}/admin/requests/${dashRequestId}`, { waitUntil: "networkidle" });
  check("client reply visible to staff", (await admin.locator(`p:has-text("${CLIENT_MSG}")`).count()) > 0);
  await admin.goto(`${BASE}/admin/requests?q=${encodeURIComponent(DASH_TITLE)}`, { waitUntil: "networkidle" });
  check("badge cleared after opening thread", (await admin.locator('span:has-text("unread")').count()) === 0);

  // ---- 10. Dashboard hub ----
  console.log("10. Dashboard hub");
  await client.goto(`${BASE}/dashboard/requests`, { waitUntil: "networkidle" });
  const hubBody = (await client.locator("main").first().textContent()) ?? "";
  check("request listed with engagement", hubBody.includes(DASH_TITLE) && hubBody.includes("1/1 milestones"));

  // ---- 11. Cleanup (DB) ----
  console.log("11. Cleanup (DB)");
  const q = (sql) =>
    execSync(`psql "${DB_URL}" -v ON_ERROR_STOP=1 -c "${sql.replace(/"/g, '\\"')}"`, { stdio: "pipe" }).toString();
  try {
    q(`DELETE FROM "RequestMessage" WHERE "requestId" IN (SELECT id FROM "ServiceRequest" WHERE email LIKE 'e2e-%');`);
    q(`DELETE FROM "ServiceRequest" WHERE email LIKE 'e2e-%';`);
    q(`DELETE FROM "Notification" WHERE "userId" IN (SELECT id FROM "user" WHERE email LIKE 'e2e-%');`);
    q(`DELETE FROM "user" WHERE email LIKE 'e2e-%';`);
    check("test users and requests removed", true);
  } catch (err) {
    check("cleanup", false, String(err).slice(0, 200));
  }

  await ctxClient.close();
  await ctxAdmin.close();
} catch (err) {
  failed++;
  console.error("  ✗ unexpected error —", err);
} finally {
  await browser.close();
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
