import { chromium, type Browser } from "playwright";
import { afterAll, beforeAll, expect, test } from "vitest";

import { showcase } from "@/showcase";
import { serve } from "./serve";

let browser: Browser;
let site: Awaited<ReturnType<typeof serve>>;

beforeAll(async () => {
  site = await serve();
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    args: [
      "--use-gl=angle",
      "--use-angle=swiftshader",
      "--enable-unsafe-swiftshader",
      "--ignore-gpu-blocklist",
    ],
  });
});
afterAll(async () => {
  await browser?.close();
  site?.close();
});

const world = {
  tilejson: "3.0.0",
  tiles: ["https://tiles.openfreemap.org/none/{z}/{x}/{y}.pbf"],
  maxzoom: 14,
};
const nothing = { type: "FeatureCollection", features: [] };

/** Opens a page, with empty answers from the map services it uses. */
async function open(path: string) {
  const page = await browser.newPage();
  const problems: string[] = [];
  const requests: string[] = [];
  page.on("pageerror", (error) => problems.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") problems.push(message.text());
  });
  page.on("request", (request) => requests.push(request.url()));
  await page.context().route(
    (url) => url.origin !== site.url,
    (route) => {
      const url = route.request().url();
      if (url.endsWith("/planet")) return route.fulfill({ json: world });
      if (url.endsWith("geojson")) return route.fulfill({ json: nothing });
      return route.fulfill({ status: 200, body: "" });
    },
  );
  await page.goto(site.url + path);
  return { page, problems, requests };
}

const pages = ["/", ...showcase.map(({ slug }) => `/view/${slug}`)];

test.each(pages)("%s draws its map within the site's policy", async (path) => {
  const { page, problems, requests } = await open(path);
  await page.waitForSelector(".maplibregl-canvas");
  await page.getByText("Loading map").waitFor({ state: "detached" });
  await page.waitForTimeout(500);
  expect(problems).toEqual([]);
  expect(requests).toContain(`${site.url}/maplibre-gl-worker.mjs`);
  expect(requests.filter((url) => url.includes("unpkg.com"))).toEqual([]);
  await page.context().close();
});

test("the home page stays up in a browser without WebGL", async () => {
  const plain = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    args: ["--disable-gpu", "--disable-3d-apis"],
  });
  const page = await plain.newPage();
  await page.goto(site.url);
  await page.getByText("can't draw the map").waitFor();
  expect(await page.getByRole("link", { name: "Read the docs" }).count()).toBe(
    1,
  );
  await page.getByRole("link", { name: "See map pages" }).click();
  await page.waitForURL("**/pages");
  await page.getByRole("heading", { level: 1 }).waitFor();
  await plain.close();
});

test("the policy stops a script that isn't the site's own", async () => {
  const { page } = await open("/support");
  await page.evaluate(() => {
    const script = document.createElement("script");
    script.textContent = "window.injected = true";
    document.body.append(script);
  });
  expect(await page.evaluate(() => "injected" in window)).toBe(false);
  await page.context().close();
});
