/**
 * Takes the pictures of the map pages, in both themes and two widths.
 * Serve the site first: `npm run build && npm run preview`.
 */
import path from "node:path";
import { chromium } from "playwright";
import sharp from "sharp";

import { showcase } from "../src/showcase";

const site = process.env.BASE_URL ?? "http://localhost:3000";
const only = process.argv.slice(2);
const folder = path.join(process.cwd(), "public/pages");

const jobs = showcase
  .filter(({ slug }) => only.length === 0 || only.includes(slug))
  .flatMap(({ slug }) =>
    (["light", "dark"] as const).map((colorScheme) => ({ slug, colorScheme })),
  );

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"],
});

async function work() {
  for (let job = jobs.shift(); job; job = jobs.shift()) {
    const { slug, colorScheme } = job;
    const page = await browser.newPage({
      colorScheme,
      viewport: { width: 1120, height: 700 },
      deviceScaleFactor: 1280 / 1120,
    });
    await page.goto(`${site}/view/${slug}`);
    await page.waitForSelector(".maplibregl-canvas");
    // Tiles have no "done" event out here, so wait for the network to rest.
    await page
      .waitForLoadState("networkidle", { timeout: 10_000 })
      .catch(() => {});
    await page.waitForTimeout(1200);
    const shot = sharp(await page.screenshot());
    const file = path.join(folder, `${slug}-${colorScheme}`);
    await shot.clone().webp({ quality: 82 }).toFile(`${file}.webp`);
    await shot
      .clone()
      .resize(640)
      .webp({ quality: 80 })
      .toFile(`${file}-640.webp`);
    console.log(`${slug} ${colorScheme}`);
    await page.close();
  }
}

await Promise.all([work(), work(), work()]);
await browser.close();
