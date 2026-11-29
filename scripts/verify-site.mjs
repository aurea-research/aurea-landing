import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";

const require = createRequire(import.meta.url);
const { chromium } = require("/home/eduardoaugustolb/.agents/skills/reanimate/scripts/node_modules/playwright");

const URL = process.env.VERIFY_URL || "http://127.0.0.1:3100/";
const OUT_DIR = path.resolve(process.cwd(), ".reanimate/aurea/verify-shots");
fs.mkdirSync(OUT_DIR, { recursive: true });

async function run() {
  const browser = await chromium.launch({ headless: true });
  const errors = [];
  const failedAssets = [];

  // Desktop 1440x900
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(`console.error: ${msg.text()}`);
  });
  page.on("response", (res) => {
    if (res.status() >= 400 && !res.url().includes("/api/apply")) {
      failedAssets.push(`${res.status()} ${res.url()}`);
    }
  });

  await page.goto(URL, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(2200);

  const stops = [0, 0.084, 0.16, 0.28, 0.32, 0.35, 0.42, 0.50, 0.56, 0.58, 0.67, 0.742, 0.86, 0.98];
  for (let i = 0; i < stops.length; i++) {
    const p = stops[i];
    await page.evaluate((ratio) => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      window.scrollTo(0, Math.round(max * ratio));
    }, p);
    await page.waitForTimeout(1600);
    await page.screenshot({
      path: path.join(OUT_DIR, `desk-${String(i).padStart(2, "0")}-${Math.round(p * 100)}.png`),
    });
  }

  // Test form submission at ~86%
  await page.evaluate(() => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo(0, Math.round(max * 0.86));
  });
  await page.waitForTimeout(1800);
  const formVisible = await page.locator(".cf.live").count();
  let formStatus = "not-live";
  if (formVisible > 0) {
    await page.fill('.cf-in [data-k="name"]', "Helena Vance");
    await page.fill('.cf-in [data-k="email"]', "helena@aurea.lab");
    await page.fill('.cf-in [data-k="grow"]', "Evaluating Aurea Versus 1 FIM latency locally.");
    await page.click(".cf-cta");
    await page.waitForTimeout(800);
    formStatus = await page.locator(".cf-cta").innerText();
  }

  // Test menu open/close
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(1000);
  await page.click(".ov .menu");
  await page.waitForTimeout(700);
  const menuOpenShot = path.join(OUT_DIR, "desk-menu.png");
  await page.screenshot({ path: menuOpenShot });
  const menuVisible = await page.locator("body.nav-open").count();
  await page.keyboard.press("Escape");
  await page.waitForTimeout(500);

  // Mobile 390x844
  const mctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const mpage = await mctx.newPage();
  mpage.on("pageerror", (err) => errors.push(`mobile pageerror: ${err.message}`));
  await mpage.goto(URL, { waitUntil: "domcontentloaded" });
  await mpage.waitForTimeout(2000);
  for (const p of [0, 0.45, 0.86, 0.98]) {
    await mpage.evaluate((ratio) => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      window.scrollTo(0, Math.round(max * ratio));
    }, p);
    await mpage.waitForTimeout(1500);
    await mpage.screenshot({
      path: path.join(OUT_DIR, `mob-${Math.round(p * 100)}.png`),
    });
  }

  await browser.close();

  console.log(
    JSON.stringify(
      {
        url: URL,
        formVisible,
        formStatus,
        menuVisible,
        errors,
        failedAssets,
      },
      null,
      2
    )
  );
  if (errors.length > 0 || failedAssets.length > 0) {
    process.exitCode = 1;
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
