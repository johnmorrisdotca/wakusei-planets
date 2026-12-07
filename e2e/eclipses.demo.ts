import { expect, test } from "@playwright/test";
import "./load.ts";

test("the space demo lists forthcoming eclipses and plays their diagram on demand", async ({ page }) => {
  await page.goto("/wakusei-planets/space.html?lang=en&play=off#eclipses");
  const select = page.getByLabel("Choose an eclipse (UTC)");
  await select.scrollIntoViewIfNeeded();
  await expect(select).toBeEnabled({ timeout: 30_000 });
  await expect(select.locator("option")).toHaveCount(8);
  await select.selectOption("1");
  await expect(page.locator("#eclipse-detail")).toContainText(/Greatest eclipse at .* UTC/);
  const circle = page.locator("#eclipse-shadow");
  await expect.poll(() => circle.evaluate((el) => el.getAnimations().length)).toBe(0);
  await page.getByRole("button", { name: "Play diagram" }).click();
  await expect.poll(() => circle.evaluate((el) => el.getAnimations().length)).toBe(1);
  await select.selectOption("2");
  await expect.poll(() => circle.evaluate((el) => el.getAnimations().length)).toBe(0);
});
