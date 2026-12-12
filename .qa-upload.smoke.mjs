// Upload body-limit e2e smoke — run: node .qa-upload.smoke.mjs
// Verifies: >1 MB server-action uploads succeed, gallery count cap rejects, cleanup works.
import { chromium } from "playwright";
import { readFileSync } from "node:fs";
import { deflateSync } from "node:zlib";
import { randomFillSync } from "node:crypto";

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

// --- minimal PNG encoder (8-bit RGB, filter 0) ---
function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc ^= buf[i];
    for (let j = 0; j < 8; j++) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}
function makePng(w, h) {
  const raw = Buffer.alloc(h * (1 + w * 3));
  for (let y = 0; y < h; y++) {
    const row = y * (1 + w * 3);
    raw[row] = 0;
    randomFillSync(raw, row + 1, w * 3);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", deflateSync(raw, { level: 6 })),
    pngChunk("IEND", Buffer.alloc(0)),
  ]);
}

const big = makePng(1000, 1000); // ~3 MB of incompressible noise
const tiny = makePng(8, 8);
console.log(`big.png = ${(big.length / 1024 / 1024).toFixed(2)} MB (must exceed the old 1 MB cap)`);

const TITLE = `E2E Upload Test ${Date.now()}`;
// Next injects #__next-route-announcer__ (aria-live) with role="alert" — exclude it everywhere.
const BANNER = 'div[role="alert"]:not(#__next-route-announcer__)';
const browser = await chromium.launch({ channel: "chrome" });
const ctx = await browser.newContext();
const page = await ctx.newPage();
page.on("dialog", (d) => d.accept());

try {
  // ---- 1. Admin login ----
  console.log("1. Admin login");
  await page.goto(`${BASE}/admin/login`, { waitUntil: "networkidle" });
  await page.fill('input[name="email"]', ADMIN_EMAIL);
  await page.fill('input[name="password"]', ADMIN_PASSWORD);
  await Promise.all([
    page.waitForURL((u) => u.pathname.startsWith("/admin") && !u.pathname.includes("login"), { timeout: 15000 }),
    page.click('button[type="submit"]'),
  ]);
  check("logged in", page.url().startsWith(`${BASE}/admin`));

  // ---- 2. Create listing with a ~3 MB cover (the original failure) ----
  console.log("2. Create listing with 3 MB cover");
  await page.goto(`${BASE}/admin/listings/new`, { waitUntil: "networkidle" });
  await page.fill('input[name="title"]', TITLE);
  await page.selectOption('select[name="category"]', "Businesses and projects");
  await page.fill('input[name="price"]', "1000");
  await page.fill('input[name="quantity"]', "1 unit");
  await page.fill('input[name="location"]', "Kigali");
  await page.fill('textarea[name="summary"]', "Temporary listing created by the upload smoke test.");
  await page.fill('textarea[name="description"]', "Temporary listing created by the upload smoke test. Safe to delete afterwards.");
  await page.setInputFiles("#cover", { name: "big-cover.png", mimeType: "image/png", buffer: big });
  await page.click('button:has-text("Create listing")');
  await page.waitForURL((u) => /^\/admin\/listings\/[^/]+$/.test(u.pathname) && !u.pathname.endsWith("/new"), { timeout: 20000 });
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(750); // let React hydrate before touching the form again
  const createdText = await page.locator("body").textContent();
  check("created without body-limit error", !(createdText ?? "").includes("Body exceeded"));
  check("no error banner after create", (await page.locator(BANNER).count()) === 0);
  const coverImgs = await page.locator('img[src*="uploads"]').count();
  check("uploaded cover visible in Current images", coverImgs >= 1, `found ${coverImgs}`);
  const id = new URL(page.url()).pathname.split("/").pop();

  // ---- 3. Edit round-trip: add a second 3 MB image ----
  console.log("3. Edit listing + 3 MB gallery image");
  await page.fill('textarea[name="summary"]', "Updated by upload smoke test after gallery add.");
  await page.setInputFiles("#images", { name: "big-gallery.png", mimeType: "image/png", buffer: big });
  const [editResp] = await Promise.all([
    page.waitForResponse((r) => r.request().method() === "POST" && r.url().includes(`/admin/listings/${id}`), { timeout: 20000 }),
    page.click('button:has-text("Save changes")'),
  ]);
  check("edit POST accepted", editResp.status() < 400, `status ${editResp.status()}`);
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(500);
  const editText = await page.locator("body").textContent();
  check("edit saved without body-limit error", !(editText ?? "").includes("Body exceeded"));
  check("no error banner after edit", (await page.locator(BANNER).count()) === 0);
  const summaryNow = await page.inputValue('textarea[name="summary"]');
  check("plain fields persisted through edit", summaryNow.includes("Updated by upload smoke test"), summaryNow);
  const imgsAfter = await page.locator('img[src*="uploads"]').count();
  check("gallery image added", imgsAfter >= 2, `found ${imgsAfter}`);

  // ---- 4. Gallery count cap (9 > 8) ----
  console.log("4. Gallery count cap");
  await page.setInputFiles(
    "#images",
    Array.from({ length: 9 }, (_, i) => ({ name: `tiny-${i}.png`, mimeType: "image/png", buffer: tiny })),
  );
  const [capResp] = await Promise.all([
    page.waitForResponse((r) => r.request().method() === "POST" && r.url().includes(`/admin/listings/${id}`), { timeout: 20000 }),
    page.click('button:has-text("Save changes")'),
  ]);
  check("count-cap POST handled (not a body-limit crash)", capResp.status() < 400, `status ${capResp.status()}`);
  const banner = page.locator(BANNER);
  await banner.waitFor({ state: "visible", timeout: 15000 });
  const alertText = (await banner.textContent()) ?? "";
  check("rejects more than 8 images", alertText.includes("at most 8 images"), alertText.slice(0, 120));

  // ---- 5. Cleanup: delete the test listing ----
  console.log("5. Cleanup");
  await page.click('button:has-text("Delete listing")');
  await page.waitForURL((u) => u.pathname === "/admin/listings", { timeout: 15000 });
  const listText = await page.locator("main").last().textContent();
  check("test listing deleted", !(listText ?? "").includes(TITLE));
} catch (err) {
  failed++;
  console.log(`  ✗ unexpected error — ${err.message}`);
} finally {
  await browser.close();
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
