// Partners e2e smoke — run: node .qa-partners.smoke.mjs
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
  // ---- 1. Public list ----
  console.log("1. Public /partners");
  await page.goto(`${BASE}/partners`, { waitUntil: "networkidle" });
  const listText = await page.locator("main").last().textContent();
  check("renders seeded partner East Africa Logistics", (listText ?? "").includes("East Africa Logistics"));
  check("renders seeded partner Kigali Innovation Hub", (listText ?? "").includes("Kigali Innovation Hub"));
  check("draft partner hidden from public", !(listText ?? "").includes("Savanna Finance"));
  check("nav has Partners link", await page.locator('header a[href="/partners"]').count() > 0);
  check("footer has Partners link", await page.locator('footer a[href="/partners"]').count() > 0);

  // ---- 2. Category filter ----
  console.log("2. Category filter");
  await page.goto(`${BASE}/partners?category=Institutional`, { waitUntil: "networkidle" });
  const filtered = await page.locator("main").last().textContent();
  check("Institutional filter shows Kigali", (filtered ?? "").includes("Kigali Innovation Hub"));
  check("Institutional filter hides East Africa", !(filtered ?? "").includes("East Africa Logistics"));

  // ---- 3. Detail page ----
  console.log("3. Detail /partners/east-africa-logistics");
  await page.goto(`${BASE}/partners/east-africa-logistics`, { waitUntil: "networkidle" });
  const detail = await page.locator("main, body").first();
  const detailText = await page.locator("body").textContent();
  check("detail shows partner name", (detailText ?? "").includes("East Africa Logistics"));
  check("detail has website link", (await page.locator('a[href="https://example.com"][target="_blank"]').count()) > 0);
  check("detail shows joint projects section", (detailText ?? "").includes("Joint projects"));
  check("joint project links to /projects/", (await page.locator('a[href^="/projects/"]').count()) > 0);
  check("back link to /partners", (await page.locator('a[href="/partners"]').count()) > 0);
  void detail;

  const draftRes = await page.goto(`${BASE}/partners/savanna-finance`, { waitUntil: "networkidle" });
  check("draft partner detail is 404", draftRes?.status() === 404, String(draftRes?.status()));

  // ---- 4. Admin login + list ----
  console.log("4. Admin queue");
  await page.goto(`${BASE}/admin/login`, { waitUntil: "networkidle" });
  await page.fill('input[name="email"]', ADMIN_EMAIL);
  await page.fill('input[name="password"]', ADMIN_PASSWORD);
  await Promise.all([
    page.waitForURL((u) => u.pathname.startsWith("/admin") && !u.pathname.includes("login"), { timeout: 15000 }),
    page.click('button[type="submit"]'),
  ]);
  await page.goto(`${BASE}/admin/partners`, { waitUntil: "networkidle" });
  const adminText = await page.locator("main").last().textContent();
  check("admin list shows all 3 seeded partners", ["East Africa Logistics", "Kigali Innovation Hub", "Savanna Finance"].every((n) => (adminText ?? "").includes(n)));
  check("nav has admin Partners link", (await page.locator('nav a[href="/admin/partners"]').count()) > 0);
  check("new partner button present", (await page.locator('a[href="/admin/partners/new"]').count()) > 0);

  // ---- 5. Flag toggle (draft → live) ----
  console.log("5. Publish toggle");
  const savannaRow = page.locator("tr", { hasText: "Savanna Finance" });
  const [toggleRes] = await Promise.all([
    page.waitForResponse((r) => r.request().method() === "POST" && r.url().includes("/admin/partners"), { timeout: 15000 }),
    savannaRow.locator('button:has-text("Live")').click(),
  ]);
  check("toggle action responded", toggleRes.ok(), String(toggleRes.status()));
  await page.goto(`${BASE}/partners`, { waitUntil: "networkidle" });
  check("Savanna now public after publish", (await page.locator("main").last().textContent())?.includes("Savanna Finance"));

  // ---- 6. Create partner ----
  console.log("6. Create partner");
  await page.goto(`${BASE}/admin/partners/new`, { waitUntil: "networkidle" });
  await page.fill('input[name="name"]', "E2E Test Partners AG");
  await page.fill('input[name="category"]', "Testing");
  await page.fill('input[name="website"]', "https://e2e-partner.example.com");
  await page.fill('textarea[name="description"]', "Created by the partner Playwright smoke test. Safe to delete afterwards.");
  await page.check('input[name="published"]');
  await page.click('button[type="submit"]:has-text("Create partner")');
  await page.waitForURL((u) => /^\/admin\/partners\/[^/]+$/.test(u.pathname) && u.pathname !== "/admin/partners/new", { timeout: 15000 });
  await page.waitForLoadState("networkidle");
  check("create redirects to edit page", true);
  const editText = await page.locator("main").last().textContent();
  check("edit page prefills created partner", (editText ?? "").includes("E2E Test Partners AG"));
  const nameVal = await page.inputValue('input[name="name"]');
  check("name field prefilled", nameVal === "E2E Test Partners AG", nameVal);
  const slugVal = await page.inputValue('input[name="slug"]');
  check("slug auto-derived", slugVal === "e2e-test-partners-ag", slugVal);
  const newPartnerId = new URL(page.url()).pathname.split("/").pop();

  await page.goto(`${BASE}/partners`, { waitUntil: "networkidle" });
  check("new partner visible on public page", (await page.locator("main").last().textContent())?.includes("E2E Test Partners AG"));

  // ---- 7. Edit partner ----
  console.log("7. Edit partner");
  await page.goto(`${BASE}/admin/partners/${newPartnerId}`, { waitUntil: "networkidle" });
  await page.fill('textarea[name="description"]', "Updated by the partner smoke test — description edited and saved.");
  await Promise.all([
    page.waitForURL((u) => u.pathname === `/admin/partners/${newPartnerId}`, { timeout: 15000 }),
    page.click('button[type="submit"]:has-text("Save changes")'),
  ]);
  await page.waitForLoadState("networkidle");
  const savedDesc = await page.inputValue('textarea[name="description"]');
  check("description edit persisted", savedDesc.includes("description edited and saved"), savedDesc.slice(0, 40));

  // ---- 8. Delete partner ----
  console.log("8. Delete partner");
  await Promise.all([
    page.waitForURL((u) => u.pathname === "/admin/partners", { timeout: 15000 }),
    page.click('button:has-text("Delete partner")'),
  ]);
  const afterDelete = await page.locator("main").last().textContent();
  check("deleted partner gone from admin list", !(afterDelete ?? "").includes("E2E Test Partners AG"));
  const goneRes = await page.goto(`${BASE}/partners/e2e-test-partners-ag`, { waitUntil: "networkidle" });
  check("deleted partner public page is 404", goneRes?.status() === 404, String(goneRes?.status()));
} catch (err) {
  failed++;
  console.error("FATAL:", err.message);
} finally {
  await browser.close();
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
