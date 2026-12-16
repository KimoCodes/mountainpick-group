// Collaboration e2e smoke — run: node .qa-collab.smoke.mjs
// Covers: two developers → create project → public board → join request →
// owner accepts → agreement sign unlocks files → group thread → DMs +
// notifications → block/unblock → report → admin moderation → cleanup.
import { chromium } from "playwright";
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { execSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";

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
const PROJECT_TITLE = `E2E Collab Project ${stamp}`;
const PROJECT_SUMMARY = `E2E collaboration smoke summary ${stamp}`;
const A_EMAIL = `e2e-collab-a-${stampLc}@example.com`;
const B_EMAIL = `e2e-collab-b-${stampLc}@example.com`;
const DEV_PASS = "e2e-collab-passw0rd";
const A_NAME = "E2E Collab A";
const B_NAME = "E2E Collab B";
const REQ_MSG = `E2E join request ${stamp}`;
const GROUP_MSG = `E2E group message ${stamp}`;
const DM_BODY = `E2E direct message ${stamp}`;
const REPORT_DETAILS = `E2E report details ${stamp}`;
const RESOLUTION = `E2E moderation note ${stamp}`;
const FILE_NAME = "e2e-collab-doc.txt";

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

async function signUp(page, email, name) {
  await page.goto(`${BASE}/signup`, { waitUntil: "networkidle" });
  await page.fill('input[name="name"]', name);
  await page.fill('input[name="email"]', email);
  await page.fill('input[name="password"]', DEV_PASS);
  await page.selectOption('select[name="role"]', "developer");
  await page.click('form:has(select[name="role"]) button[type="submit"]');
  await page.waitForURL((u) => u.pathname.startsWith("/dashboard"), { timeout: 15000 });
}

try {
  // ---- 1. Sign up two developers ----
  console.log("1. Developer signups (A and B)");
  const ctxA = await browser.newContext();
  const a = await ctxA.newPage();
  a.on("dialog", (d) => d.accept());
  await signUp(a, A_EMAIL, A_NAME);
  check("developer A reaches dashboard", true);

  const ctxB = await browser.newContext();
  const b = await ctxB.newPage();
  b.on("dialog", (d) => d.accept());
  await signUp(b, B_EMAIL, B_NAME);
  check("developer B reaches dashboard", true);

  // ---- 2. Dashboard wiring + A's public profile ----
  console.log("2. Dashboard cards + developer A profile");
  await a.goto(`${BASE}/dashboard`, { waitUntil: "networkidle" });
  check("dashboard links My collaborations", (await a.locator('a[href="/dashboard/collaboration"]').count()) > 0);
  check("dashboard links Messages", (await a.locator('a[href="/dashboard/messages"]').count()) > 0);

  await a.goto(`${BASE}/dashboard/profile`, { waitUntil: "networkidle" });
  await a.fill('input[name="headline"]', `Collab smoke builder ${stamp}`);
  await a.fill(
    'textarea[name="bio"]',
    `E2E developer A bio ${stamp}. Created by the Playwright collaboration smoke — safe to delete.`,
  );
  await a.fill('input[name="skills"]', "React, Node.js");
  await a.click('form:has(input[name="headline"]) button[type="submit"]');
  await a.waitForSelector('p[role="status"]:has-text("live on the developer directory")', { timeout: 15000 });
  check("A's profile saved", true);
  const profileHref = await a.locator('a[href^="/developers/"]').first().getAttribute("href");
  const A_ID = (profileHref ?? "").split("/").pop() ?? "";
  check("A's public profile link present", A_ID.length > 10, A_ID);

  // ---- 3. A creates a collaboration project ----
  console.log("3. Create collaboration project");
  await a.goto(`${BASE}/dashboard/collaboration/new`, { waitUntil: "networkidle" });
  check("create form renders", (await a.locator('form input[name="title"]').count()) === 1);
  await a.fill('input[name="title"]', PROJECT_TITLE);
  await a.fill('textarea[name="summary"]', PROJECT_SUMMARY);
  await a.fill(
    'textarea[name="description"]',
    `Full description for the E2E collaboration smoke ${stamp}. Looking for a collaborator to build a small tool. Safe to delete.`,
  );
  await a.fill('input[name="roles"]', "Backend developer");
  await a.fill('input[name="skills"]', "PostgreSQL, TypeScript");
  await a.selectOption('select[name="terms"]', "PAID");
  await a.fill('input[name="termsNote"]', `Day rate agreed up front ${stamp}`);
  await Promise.all([
    a.waitForURL(
      (u) => /^\/dashboard\/collaboration\/[^/]+$/.test(u.pathname) && !u.pathname.endsWith("/new"),
      { timeout: 15000 },
    ),
    a.click('form:has(input[name="title"]) button[type="submit"]'),
  ]);
  const PROJECT_PATH = new URL(a.url()).pathname;
  const PROJECT_ID = PROJECT_PATH.split("/").pop() ?? "";
  check("create redirects to manage page", PROJECT_ID.length > 5, PROJECT_PATH);
  const manageBody = (await a.locator("main").first().textContent()) ?? "";
  check("manage page shows project", manageBody.includes(PROJECT_TITLE));
  check("manage page shows open toggle", (await a.locator('button:has-text("Open — click to close")').count()) === 1);

  // ---- 4. Public board (signed out) ----
  console.log("4. Public collaboration board");
  const ctxGuest = await browser.newContext();
  const guest = await ctxGuest.newPage();
  await guest.goto(`${BASE}/collaboration`, { waitUntil: "networkidle" });
  await guest.fill('input[name="q"]', PROJECT_TITLE);
  await Promise.all([
    guest.waitForURL((u) => u.pathname === "/collaboration", { timeout: 10000 }),
    guest.click('form:has(input[name="q"]) button[type="submit"]'),
  ]);
  const boardBody = (await guest.locator("main").first().textContent()) ?? "";
  check("board search finds the project", boardBody.includes(PROJECT_TITLE));
  check("board card shows Paid terms", boardBody.includes("Paid"));
  await Promise.all([
    guest.waitForURL((u) => u.pathname === `/collaboration/${PROJECT_ID}`, { timeout: 10000 }),
    guest.click(`main a:has-text("${PROJECT_TITLE}")`),
  ]);
  const detailBody = (await guest.locator("main").first().textContent()) ?? "";
  check("detail page shows title", detailBody.includes(PROJECT_TITLE));
  check("detail shows roles needed", detailBody.includes("Backend developer"));
  check("detail shows terms note", detailBody.includes("Day rate agreed up front"));
  check("signed-out visitor gets sign-in CTA", (await guest.locator('a[href="/login"]:has-text("Sign in to request")').count()) === 1);
  check("files locked for visitors", detailBody.includes("Files are shared with accepted collaborators."));
  check("group thread hidden from visitors", (await guest.locator('h2:has-text("Project discussion")').count()) === 0);
  await ctxGuest.close();

  // ---- 5. B sends a join request ----
  console.log("5. Join request");
  await b.goto(`${BASE}/collaboration/${PROJECT_ID}`, { waitUntil: "networkidle" });
  check("B sees the request form", (await b.locator('textarea[name="message"]').count()) === 1);
  await b.fill('textarea[name="message"]', REQ_MSG);
  await b.click('form:has(textarea[name="message"]) button[type="submit"]');
  // The action revalidates the page, which replaces the form with the
  // server-rendered "Request pending" panel — that panel is the success signal.
  await b.waitForSelector('h2:has-text("Request pending")', { timeout: 15000 });
  check("request sent — Request pending panel shown", true);
  const bDetail = (await b.locator("main").first().textContent()) ?? "";
  check("pending panel names the project", bDetail.includes("The owner has your request"));

  // ---- 6. A gets the notification and accepts ----
  console.log("6. Owner notification + accept");
  await a.goto(`${BASE}/dashboard`, { waitUntil: "networkidle" });
  await a.waitForSelector('button[aria-label*="unread"]', { timeout: 10000 });
  await a.click('button[aria-label*="unread"]');
  await a.waitForSelector('li:has-text("New collaboration request")', { timeout: 10000 });
  const bellText = (await a.locator('li:has-text("New collaboration request")').first().textContent()) ?? "";
  check("bell shows the collaboration request", bellText.includes(PROJECT_TITLE), bellText.slice(0, 120));
  await a.keyboard.press("Escape");

  await a.goto(`${BASE}${PROJECT_PATH}`, { waitUntil: "networkidle" });
  const pendingLi = a.locator(`li:has-text("${B_NAME}")`);
  check("pending request listed", (await pendingLi.count()) >= 1);
  await Promise.all([
    a.waitForSelector('li span.rounded-full:has-text("Accepted")', { timeout: 15000 }),
    pendingLi.first().locator('button:has-text("Accept")').click(),
  ]);
  check("request accepted (status chip)", true);
  const manageAfter = (await a.locator("main").first().textContent()) ?? "";
  check("collaborator listed", manageAfter.includes(B_NAME));

  // B sees the accept notification.
  await b.goto(`${BASE}/dashboard`, { waitUntil: "networkidle" });
  await b.waitForSelector('button[aria-label*="unread"]', { timeout: 10000 });
  await b.click('button[aria-label*="unread"]');
  await b.waitForSelector('li:has-text("Collaboration request accepted")', { timeout: 10000 });
  check("B's bell shows the acceptance", true);
  await b.keyboard.press("Escape");

  // ---- 7. B signs the agreement, files unlock ----
  console.log("7. Agreement + private files");
  await b.goto(`${BASE}/collaboration/${PROJECT_ID}`, { waitUntil: "networkidle" });
  const bMember = (await b.locator("main").first().textContent()) ?? "";
  check("B sees collaborator panel", bMember.includes("You're a collaborator") || bMember.includes("You&apos;re a collaborator"));
  check("agreement gate shown", bMember.includes("Review and accept it"));
  await b.click('button:has-text("Accept agreement & unlock files")');
  await b.waitForTimeout(1500);
  await b.reload({ waitUntil: "networkidle" });
  const bUnlocked = (await b.locator("main").first().textContent()) ?? "";
  check("agreement signed — files section unlocked", bUnlocked.includes("No files shared yet."));
  check("group thread visible to member", (await b.locator('h2:has-text("Project discussion")').count()) === 1);

  // A uploads a private file.
  const tmpFile = join(mkdtempSync(join(tmpdir(), "qa-collab-")), FILE_NAME);
  writeFileSync(tmpFile, `E2E collaboration smoke file ${stamp}\n`);
  await a.goto(`${BASE}${PROJECT_PATH}`, { waitUntil: "networkidle" });
  await a.setInputFiles('input[name="files"]', tmpFile);
  await Promise.all([
    a.waitForSelector(`a:has-text("${FILE_NAME}")`, { timeout: 15000 }),
    a.click('form:has(input[name="files"]) button[type="submit"]'),
  ]);
  check("owner upload succeeds", true);

  await b.reload({ waitUntil: "networkidle" });
  const bFile = (await b.locator("main").first().textContent()) ?? "";
  check("collaborator sees the private file", bFile.includes(FILE_NAME));

  // ---- 8. Group thread ----
  console.log("8. Group discussion");
  await b.fill('section:has(h2:has-text("Project discussion")) textarea[name="body"]', GROUP_MSG);
  await b.click('form:has(textarea[name="body"]) button:has-text("Post message")');
  await b.waitForSelector(`text="${GROUP_MSG}"`, { timeout: 15000 });
  check("B posts a group message", true);

  await a.goto(`${BASE}/collaboration/${PROJECT_ID}`, { waitUntil: "networkidle" });
  const aThread = (await a.locator("main").first().textContent()) ?? "";
  check("A sees B's group message", aThread.includes(GROUP_MSG));

  // ---- 9. Direct messages ----
  console.log("9. Direct messages");
  await b.goto(`${BASE}/developers/${A_ID}`, { waitUntil: "networkidle" });
  const msgLink = b.locator(`a[href="/dashboard/messages?to=${A_ID}"]`);
  check("A's profile has Message button", (await msgLink.count()) === 1);
  await msgLink.click();
  await b.waitForURL((u) => u.pathname === "/dashboard/messages", { timeout: 10000 });
  await b.fill('form textarea[name="body"]', DM_BODY);
  await b.click('form:has(textarea[name="body"]) button:has-text("Send message")');
  await b.waitForSelector(`text="${DM_BODY}"`, { timeout: 15000 });
  check("B sends a direct message", true);

  // A gets the DM notification and the unread thread.
  await a.goto(`${BASE}/dashboard`, { waitUntil: "networkidle" });
  await a.waitForSelector('button[aria-label*="unread"]', { timeout: 10000 });
  await a.click('button[aria-label*="unread"]');
  await a.waitForSelector(`li:has-text("New message from ${B_NAME}")`, { timeout: 10000 });
  check("A's bell shows the DM", true);
  await a.keyboard.press("Escape");

  await a.goto(`${BASE}/dashboard/messages`, { waitUntil: "networkidle" });
  const threadRow = a.locator(`a[href^="/dashboard/messages?to="]:has-text("${B_NAME}")`);
  check("thread list shows B", (await threadRow.count()) === 1);
  check("unread badge on thread", (await threadRow.locator("span.bg-red-700").count()) === 1);
  const B_ID = ((await threadRow.first().getAttribute("href")) ?? "").split("?to=")[1] ?? "";
  check("thread href carries B's user id", B_ID.length > 10, B_ID);
  await threadRow.click();
  await a.waitForSelector(`text="${DM_BODY}"`, { timeout: 10000 });
  check("A opens the thread with history", true);
  await a.waitForTimeout(1500); // let DirectReadMarker's action clear unread flags
  await a.goto(`${BASE}/dashboard/messages`, { waitUntil: "networkidle" });
  const threadRow2 = a.locator(`a[href^="/dashboard/messages?to="]:has-text("${B_NAME}")`);
  check("unread badge cleared after open", (await threadRow2.locator("span.bg-red-700").count()) === 0);

  // ---- 10. Block / unblock ----
  console.log("10. Block and unblock");
  await b.goto(`${BASE}/developers/${A_ID}`, { waitUntil: "networkidle" });
  await Promise.all([
    b.waitForSelector(`button:has-text("Unblock ${A_NAME}")`, { timeout: 15000 }),
    b.click(`button:has-text("Block ${A_NAME}")`),
  ]);
  check("B blocks A (unblock offered)", true);

  await a.goto(`${BASE}/dashboard/messages?to=${B_ID}`, { waitUntil: "networkidle" });
  const aBlocked = (await a.locator("main").first().textContent()) ?? "";
  check("A sees they are blocked", aBlocked.includes(`has blocked you`));
  check("composer paused for A", aBlocked.includes("Messaging is paused"));
  check("A has no composer", (await a.locator('form textarea[name="body"]').count()) === 0);

  await b.goto(`${BASE}/developers/${A_ID}`, { waitUntil: "networkidle" });
  await Promise.all([
    b.waitForSelector(`button:has-text("Block ${A_NAME}")`, { timeout: 15000 }),
    b.click(`button:has-text("Unblock ${A_NAME}")`),
  ]);
  check("B unblocks A", true);

  await a.goto(`${BASE}/dashboard/messages?to=${B_ID}`, { waitUntil: "networkidle" });
  check("composer restored after unblock", (await a.locator('form textarea[name="body"]').count()) === 1);

  // ---- 11. Report + admin moderation ----
  console.log("11. Report and admin moderation");
  await b.goto(`${BASE}/developers/${A_ID}`, { waitUntil: "networkidle" });
  await b.click('summary:has-text("Report this developer")');
  await b.selectOption('form select[name="reason"]', "scam");
  await b.fill('form textarea[name="details"]', REPORT_DETAILS);
  await b.click('form:has(textarea[name="details"]) button:has-text("File report")');
  await b.waitForSelector('p[role="status"]:has-text("our team will review")', { timeout: 15000 });
  check("report filed", true);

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
  const navBadge = await admin.locator('a[href="/admin/reports"] span').count();
  check("admin nav shows Reports badge", navBadge === 1);

  await admin.goto(`${BASE}/admin/reports`, { waitUntil: "networkidle" });
  const queueBody = (await admin.locator("main").last().textContent()) ?? "";
  check("report visible in open queue", queueBody.includes("Scam or fraud") && queueBody.includes(REPORT_DETAILS));
  const reportHref = await admin.evaluate((details) => {
    const links = [...document.querySelectorAll('main a[href^="/admin/reports/"]')];
    const row = links.find((el) => el.textContent?.includes(details));
    return row?.getAttribute("href") ?? null;
  }, REPORT_DETAILS);
  check("queue row links to detail", Boolean(reportHref), String(reportHref));
  await admin.goto(`${BASE}${reportHref}`, { waitUntil: "networkidle" });
  const detailAdmin = (await admin.locator("main").last().textContent()) ?? "";
  check("detail shows reporter and target", detailAdmin.includes(B_NAME) && detailAdmin.includes("Developer profile"));
  check("detail shows the report details", detailAdmin.includes(REPORT_DETAILS));
  await admin.fill('textarea[name="resolution"]', RESOLUTION);
  await Promise.all([
    admin.waitForSelector('span.rounded-full:has-text("Resolved")', { timeout: 15000 }),
    admin.click('button:has-text("Mark resolved")'),
  ]);
  check("report resolved with note", true);
  const resolvedBody = (await admin.locator("main").last().textContent()) ?? "";
  check("moderation note recorded", resolvedBody.includes(RESOLUTION));

  // ---- 12. Cleanup ----
  console.log("12. Cleanup (DB)");
  const q = (sql) =>
    execSync(`psql "${DB_URL}" -v ON_ERROR_STOP=1 -c "${sql.replace(/"/g, '\\"')}"`, { stdio: "pipe" }).toString();
  try {
    const devSel = `(SELECT id FROM "user" WHERE email IN ('${A_EMAIL}', '${B_EMAIL}'))`;
    q(`DELETE FROM "DirectMessage" WHERE "senderId" IN ${devSel} OR "recipientId" IN ${devSel};`);
    q(`DELETE FROM "ProjectMessage" WHERE "senderId" IN ${devSel};`);
    q(`DELETE FROM "ProjectFile" WHERE "projectId" IN (SELECT id FROM "CollaborationProject" WHERE "ownerId" IN ${devSel});`);
    q(`DELETE FROM "ProjectAgreement" WHERE "projectId" IN (SELECT id FROM "CollaborationProject" WHERE "ownerId" IN ${devSel});`);
    q(`DELETE FROM "Collaborator" WHERE "projectId" IN (SELECT id FROM "CollaborationProject" WHERE "ownerId" IN ${devSel});`);
    q(`DELETE FROM "CollaborationRequest" WHERE "projectId" IN (SELECT id FROM "CollaborationProject" WHERE "ownerId" IN ${devSel});`);
    q(`DELETE FROM "Report" WHERE "reporterId" IN ${devSel} OR "targetId" IN ${devSel} OR "targetId" IN (SELECT id FROM "CollaborationProject" WHERE "ownerId" IN ${devSel});`);
    q(`DELETE FROM "Block" WHERE "blockerId" IN ${devSel} OR "blockedId" IN ${devSel};`);
    q(`DELETE FROM "Notification" WHERE "userId" IN ${devSel};`);
    q(`DELETE FROM "CollaborationProject" WHERE "ownerId" IN ${devSel};`);
    q(`DELETE FROM "user" WHERE email IN ('${A_EMAIL}', '${B_EMAIL}');`);
    const left = q(
      `SELECT count(*) FROM "user" WHERE email IN ('${A_EMAIL}', '${B_EMAIL}');`,
    ).trim();
    check("test users and collaboration rows removed", left.includes("0"), left.slice(0, 80));
  } catch (err) {
    check("cleanup", false, String(err).slice(0, 300));
  }

  await ctxAdmin.close();
  await ctxA.close();
  await ctxB.close();
} catch (err) {
  failed++;
  console.error("FATAL:", err);
} finally {
  await browser.close();
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
