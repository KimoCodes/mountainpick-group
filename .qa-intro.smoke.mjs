// Intro animation e2e smoke — run: node .qa-intro.smoke.mjs
import { chromium } from "playwright";

const BASE = "http://localhost:3000";
const SHOTS = "/var/folders/2c/4z75q_gn4zzd8xd965d95s500000gn/T/opencode";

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
  // ---- 1. First visit: intro plays, then hero reveals ----
  console.log("1. First visit (desktop)");
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/`, { waitUntil: "domcontentloaded" });

  const intro = page.locator("div.intro");
  await intro.waitFor({ state: "visible", timeout: 5000 });
  check("overlay visible on first visit", true);

  await page.waitForTimeout(400);
  const counter1 = (await page.locator("div.intro span.tabular-nums").textContent()) ?? "";
  await page.waitForTimeout(700);
  const counter2 = (await page.locator("div.intro span.tabular-nums").textContent()) ?? "";
  check("counter counts up", /^\d{3}$/.test(counter1) && /^\d{3}$/.test(counter2) && Number(counter2) > Number(counter1), `${counter1} → ${counter2}`);
  check("brand label bottom right", (await page.locator("div.intro").textContent())?.includes("Tensorafrica"));
  const fillWidth = await page.locator("div.intro .bg-gold").first().evaluate((el) => el.getBoundingClientRect().width);
  check("progress line grows", fillWidth > 10, `width=${Math.round(fillWidth)}px`);

  const letterCount = await page.locator("div.intro .intro-letter").count();
  check("12 wordmark letters", letterCount === 12, `got ${letterCount}`);
  await page.screenshot({ path: `${SHOTS}/intro-desktop-mid.png` });

  // Panel lifts and hero reveals
  await page.waitForTimeout(1600); // ~2.7s total — exit/lift in progress
  await page.screenshot({ path: `${SHOTS}/intro-desktop-lift.png` });

  await page.waitForSelector("section.reveal", { timeout: 6000 });
  check("hero gets .reveal after intro", true);
  await intro.waitFor({ state: "hidden", timeout: 6000 });
  check("overlay hidden after lift", true);
  check("sessionStorage flag set", (await page.evaluate(() => sessionStorage.getItem("ta-intro-v1"))) === "1");

  await page.waitForTimeout(2600); // let hero entrance (letters + headline + button + sharpen) finish
  check("hero headline visible", await page.locator("#hero-heading").isVisible());
  const heroLetters = await page.locator(".hero-letter").count();
  check("giant wordmark has 12 letters", heroLetters === 12, `got ${heroLetters}`);
  check("gold CTA visible", await page.locator('section.reveal a[href="/about"]').isVisible());
  check("data-intro flag cleaned up", await page.evaluate(() => !("intro" in document.documentElement.dataset)));
  await page.screenshot({ path: `${SHOTS}/intro-desktop-hero.png` });

  // ---- 2. Reload: intro does not replay ----
  console.log("2. Reload (same tab)");
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForTimeout(700);
  check("overlay stays hidden on reload", !(await intro.isVisible()));
  check("hero headline visible immediately", await page.locator("#hero-heading").isVisible());

  // ---- 3. Reduced motion: no intro, static hero ----
  console.log("3. prefers-reduced-motion");
  const rmCtx = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });
  const rmPage = await rmCtx.newPage();
  await rmPage.goto(`${BASE}/`, { waitUntil: "networkidle" });
  await rmPage.waitForTimeout(600);
  check("overlay never shown", !(await rmPage.locator("div.intro").isVisible()));
  check("no play flag set", await rmPage.evaluate(() => !("intro" in document.documentElement.dataset)));
  check("hero headline visible", await rmPage.locator("#hero-heading").isVisible());
  check("no .reveal class", (await rmPage.locator("section.reveal").count()) === 0);
  await rmCtx.close();

  // ---- 4. Mobile: full flow fits the viewport ----
  console.log("4. Mobile (390x844)");
  const mobCtx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const mobPage = await mobCtx.newPage();
  await mobPage.goto(`${BASE}/`, { waitUntil: "domcontentloaded" });
  await mobPage.waitForSelector("div.intro", { state: "visible", timeout: 5000 });
  await mobPage.waitForTimeout(900);
  const wordBox = await mobPage.locator("div.intro .intro-word").boundingBox();
  check("intro wordmark fits viewport", Boolean(wordBox) && wordBox.x >= 0 && wordBox.x + wordBox.width <= 390, JSON.stringify(wordBox));
  await mobPage.screenshot({ path: `${SHOTS}/intro-mobile-mid.png` });
  await mobPage.waitForSelector("section.reveal", { timeout: 6000 });
  await mobPage.waitForTimeout(2600);
  check("mobile hero headline visible", await mobPage.locator("#hero-heading").isVisible());
  const heroBox = await mobPage.locator("section.reveal .hero-letter").first().boundingBox();
  check("mobile wordmark inside viewport", Boolean(heroBox) && heroBox.x >= 0 && heroBox.x + heroBox.width <= 390, JSON.stringify(heroBox));
  await mobPage.screenshot({ path: `${SHOTS}/intro-mobile-hero.png` });
  await mobCtx.close();

  // ---- 5. Client-side navigation from another page: intro plays or stays static, never frozen ----
  console.log("5. Client nav to /");
  const navCtx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const navPage = await navCtx.newPage();
  await navPage.goto(`${BASE}/about`, { waitUntil: "networkidle" });
  await navPage.click('header a[href="/"]');
  await navPage.waitForURL((u) => u.pathname === "/", { timeout: 10000 });
  await navPage.waitForTimeout(500);
  const navIntroVisible = await navPage.locator("div.intro").isVisible();
  if (navIntroVisible) {
    const c1 = (await navPage.locator("div.intro span.tabular-nums").textContent()) ?? "";
    await navPage.waitForTimeout(600);
    const c2 = (await navPage.locator("div.intro span.tabular-nums").textContent()) ?? "";
    check("client-nav intro is animating (not frozen)", c1 !== c2, `${c1} → ${c2}`);
    await navPage.waitForSelector("section.reveal", { timeout: 6000 });
    check("client-nav intro completes", true);
  } else {
    check("client-nav static hero visible (script not re-run)", await navPage.locator("#hero-heading").isVisible());
  }
  check("no frozen overlay after client nav", !(await navPage.locator("div.intro").isVisible()));
  await navCtx.close();

  await ctx.close();
} catch (err) {
  failed++;
  console.error("FATAL:", err.message);
} finally {
  await browser.close();
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
