import { chromium } from "playwright";
const SHOTS = "/var/folders/2c/4z75q_gn4zzd8xd965d95s500000gn/T/opencode/review2";
const browser = await chromium.launch({ channel: "chrome" });
const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
await page.goto("http://localhost:3000/", { waitUntil: "networkidle" });
await page.waitForTimeout(5000);
await page.screenshot({ path: `${SHOTS}/newhero.png` });
console.log("shot taken");
await browser.close();
