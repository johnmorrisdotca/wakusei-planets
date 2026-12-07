import { expect, test } from "@playwright/test";
import "./load.ts";

test("the dated Moon card updates its phase and local readings", async ({ page }) => {
  await page.goto("/wakusei-planets/moon-card.html?lang=en&t=2026-08-12T18:00:00Z");
  const facts = page.locator("#moon-date-facts");
  await expect(facts).toContainText("new moon");
  await expect(facts).not.toContainText("Altitude, azimuth");
  await page.locator("#moon-lat").fill("35.69");
  await page.locator("#moon-lon").fill("139.69");
  await page.locator("#moon-lon").dispatchEvent("change");
  await expect(facts).toContainText("Altitude, azimuth");
  await expect(page.locator("#moon-date-grid path")).toHaveAttribute("d", /^M/);
  await page.goto("/wakusei-planets/moon-card.html?lang=ja&t=2026-06-23T12:00:00Z");
  await expect(facts).toContainText("満ちていく月");
});

test("the Moon card saves a wallpaper with the data panel", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "capture the painted card in software GL");
  await page.goto("/wakusei-planets/moon-card.html?lang=en&t=2026-06-23T12:00:00Z");
  await expect(page.locator("#moon-date-view")).toHaveAttribute("data-state", /still|live/, { timeout: 60_000 });
  await page.locator("#moon-date-size").selectOption("tall");
  const save = page.waitForEvent("download");
  await page.getByRole("button", { name: "SVG", exact: true }).click();
  const download = await save;
  expect(download.suggestedFilename()).toBe("wakusei-moon.svg");
  const stream = (await download.createReadStream())!;
  const chunks: Buffer[] = [];
  for await (const chunk of stream) chunks.push(Buffer.from(chunk));
  const svg = Buffer.concat(chunks).toString("utf8");
  expect(svg).toContain('width="1080" height="1920"');
  expect(svg).toContain("Phase and illumination");
  expect(svg).toContain("data:image/png;base64,");
});
