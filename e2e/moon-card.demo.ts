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
  await page.goto("/wakusei-planets/moon-card.html?lang=ja&t=2026-06-26T12:00:00Z");
  await expect(facts).toContainText("満ちていく月");
});

test("the Moon card saves the three wallpaper formats", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "capture the painted card in software GL");
  // the card is below the screen and never in sight: the picture is drawn when it is saved
  await page.addInitScript(() => {
    document.addEventListener("DOMContentLoaded", () => {
      const spacer = document.createElement("div");
      spacer.style.height = "6000px";
      document.body.prepend(spacer);
    });
  });
  await page.goto("/wakusei-planets/moon-card.html?lang=en&t=2026-06-26T12:00:00Z");
  await page.locator("#moon-date-size").selectOption("tall");
  const save = async (format: string): Promise<Buffer> => {
    const pending = page.waitForEvent("download");
    await page.getByRole("button", { name: format, exact: true }).evaluate((button) => (button as HTMLButtonElement).click());
    const download = await pending;
    expect(download.suggestedFilename()).toBe(`wakusei-moon.${format.toLowerCase()}`);
    const stream = (await download.createReadStream())!;
    const chunks: Buffer[] = [];
    for await (const chunk of stream) chunks.push(Buffer.from(chunk));
    return Buffer.concat(chunks);
  };
  const svg = (await save("SVG")).toString("utf8");
  expect(svg).toContain('width="1080" height="1920"');
  expect(svg).toContain("Phase and illumination");
  expect(svg).toContain("data:image/png;base64,");
  expect(await page.locator("#moon-date-view").evaluate((el) => el.getBoundingClientRect().top > innerHeight), "the card was out of sight").toBe(true);
  const png = await save("PNG");
  expect(png.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1080, 1920]);
  const jpeg = await save("JPEG");
  expect(jpeg.subarray(0, 3).toString("hex")).toBe("ffd8ff");
});
