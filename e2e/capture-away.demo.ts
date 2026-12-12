// A saved picture is drawn on demand by the shared renderer's `capture()`, so it works when the element is scrolled out of sight (the renderer draws nothing by itself for a view out of sight),
// both for a view that was live (the portrait) and for one that never was (the Moon card, the line-up that was never seen).
import "./load.ts";
import { expect, test, type Page } from "@playwright/test";

test.beforeEach(({ browserName }, testInfo) => {
  test.skip(browserName !== "chromium" || testInfo.project.name !== "chromium-desk", "3D in software, Chromium only");
});

const SPACER = 6000;
/** A tall block above everything, put there before the page's own script runs, so the element starts below the screen and is never in sight. */
const pushDown = async (page: Page): Promise<void> => {
  await page.addInitScript((height) => {
    document.addEventListener("DOMContentLoaded", () => {
      const spacer = document.createElement("div");
      spacer.id = "capture-spacer";
      spacer.style.height = `${height}px`;
      document.body.prepend(spacer);
    });
  }, SPACER);
};
const away = async (page: Page, selector: string): Promise<void> => {
  const outside = await page.locator(selector).evaluate((el) => {
    const box = el.getBoundingClientRect();
    return box.top >= innerHeight || box.bottom <= 0;
  });
  expect(outside, `${selector} is out of sight`).toBe(true);
};
/** What a PNG holds: its size and the share of its pixels that are not dark. */
const readPng = (page: Page, selector: string): Promise<{ type: string; width: number; height: number; lit: number }> =>
  page.evaluate(async (query) => {
    const blob = await (document.querySelector(query) as unknown as { toPng(scale: number): Promise<Blob> }).toPng(1);
    const bitmap = await createImageBitmap(blob);
    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(bitmap, 0, 0);
    const data = ctx.getImageData(0, 0, bitmap.width, bitmap.height).data;
    let lit = 0;
    for (let i = 0; i < data.length; i += 4) if (data[i]! + data[i + 1]! + data[i + 2]! > 90) lit += 1;
    return { type: blob.type, width: bitmap.width, height: bitmap.height, lit: lit / (data.length / 4) };
  }, selector);

test("the portrait is saved as a PNG and an SVG while it is live and scrolled out of sight", async ({ page }) => {
  const scene = "layout:manual~look:painted~labels:0~orbits:0~shadows:0~jupiter_-0.4_0_0.3_0~io_0.3_0_0.1_0";
  await page.goto(`/wakusei-planets/portrait.html?scene=${encodeURIComponent(scene)}`);
  await expect(page.locator("#view")).toHaveAttribute("data-state", "live", { timeout: 90_000 });
  await page.evaluate((height) => {
    const spacer = document.createElement("div");
    spacer.style.height = `${height}px`;
    document.body.prepend(spacer);
    window.scrollTo(0, 0);
  }, SPACER);
  await away(page, "#view");
  const png = await readPng(page, "#view");
  expect(png.type).toBe("image/png");
  expect(png.lit, "Jupiter is in the picture, not just the sky").toBeGreaterThan(0.02);
  const svg = await page.evaluate(() => (document.querySelector("#view") as unknown as { toSvg(): Promise<string> }).toSvg());
  expect(svg).toContain("<image");
  expect(svg).toContain("data:image/png;base64,");
  await away(page, "#view");
});

test("the portrait is saved before it was ever in sight", async ({ page }) => {
  const scene = "layout:manual~look:painted~labels:0~orbits:0~shadows:0~jupiter_-0.4_0_0.3_0~io_0.3_0_0.1_0";
  await pushDown(page);
  await page.goto(`/wakusei-planets/portrait.html?scene=${encodeURIComponent(scene)}`);
  await expect(page.locator("#capture-spacer")).toHaveCount(1);
  await away(page, "#view");
  const png = await readPng(page, "#view");
  expect(png.lit, "Jupiter is in the picture, not just the sky").toBeGreaterThan(0.02);
  const svg = await page.evaluate(() => (document.querySelector("#view") as unknown as { toSvg(): Promise<string> }).toSvg());
  expect(svg).toContain("data:image/png;base64,");
  await away(page, "#view");
});

test("the line-up is saved as a PNG and an SVG while it is live and scrolled out of sight, and before it was ever in sight", async ({ page }) => {
  await page.goto("/wakusei-planets/lineup.html");
  await expect(page.locator("wakusei-lineup#lineup")).toHaveAttribute("data-state", "live", { timeout: 90_000 });
  await page.evaluate((height) => {
    const spacer = document.createElement("div");
    spacer.style.height = `${height}px`;
    document.body.prepend(spacer);
  }, SPACER);
  await away(page, "wakusei-lineup#lineup");
  const live = await readPng(page, "wakusei-lineup#lineup");
  expect(live.type).toBe("image/png");
  expect(live.lit, "the Sun is in the picture, not just the sky").toBeGreaterThan(0.01);
  const svg = await page.evaluate(() => (document.querySelector("wakusei-lineup#lineup") as unknown as { toSvg(): Promise<string> }).toSvg());
  expect(svg).toContain("data:image/png;base64,");
  await away(page, "wakusei-lineup#lineup");

  await pushDown(page);
  await page.goto("/wakusei-planets/lineup.html");
  await expect(page.locator("#capture-spacer")).toHaveCount(1);
  await away(page, "wakusei-lineup#lineup");
  const unseen = await readPng(page, "wakusei-lineup#lineup");
  expect(unseen.lit, "the Sun is in the picture, not just the sky").toBeGreaterThan(0.01);
  await away(page, "wakusei-lineup#lineup");
});
