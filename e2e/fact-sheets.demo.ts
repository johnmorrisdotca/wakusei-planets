// The fact-sheet page: a button for the Sun, each planet and Pluto, the sheet of the one chosen beside its painted picture, the choice in the address, and Japanese. The picture draws WebGL, so off CI WebKit skips the page.
import "./load.ts";
import { expect, test } from "@playwright/test";
import { FACT_SHEET_IDS, factSheet } from "../src/fact-sheets.ts";

test("ten buttons, the sheet of the one chosen, the picture and the address", async ({ page, browserName }) => {
  test.skip(browserName === "webkit" && process.env["CI"] === undefined, "painted spheres draw in Chromium");
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/wakusei-planets/facts.html");
  await expect(page.locator("body")).toHaveAttribute("data-ready", "true");
  await expect(page.locator("#facts-pick button")).toHaveCount(FACT_SHEET_IDS.length);
  await expect(page.locator('#facts-pick [data-body="earth"]')).toHaveAttribute("aria-pressed", "true");
  await page.locator('#facts-pick [data-body="saturn"]').click();
  const saturn = factSheet("saturn");
  await expect(page.locator("#facts-name")).toHaveText("Saturn");
  await expect(page.locator("#facts-about")).toHaveText(saturn.description.en);
  await expect(page.locator("#facts-list")).toContainText(`${Math.round(saturn.radius.km).toLocaleString("en-US")} km`);
  await expect(page.locator("#facts-list")).toContainText(String(saturn.knownMoons));
  await expect(page.locator("#facts-nasa")).toHaveAttribute("href", saturn.nasaPage);
  await expect(page.locator("#facts-body")).toHaveAttribute("body", "saturn");
  await expect(page.locator("#facts-body")).toHaveAttribute("look", "painted");
  await expect(page.locator("#facts-credit")).not.toBeEmpty();
  await expect(page).toHaveURL(/[?&]body=saturn/);
  await page.locator('#facts-pick [data-body="sun"]').click();
  await expect(page.locator("#facts-list")).toContainText("None");
  await expect(page.locator('#facts-pick [data-body="saturn"]')).toHaveAttribute("aria-pressed", "false");
  if (browserName === "chromium") {
    await page.locator("#facts-body").scrollIntoViewIfNeeded();
    await expect(page.locator("#facts-body")).toHaveAttribute("data-state", /still|live|line/, { timeout: 30_000 });
  }
  expect(errors, errors.join("\n")).toEqual([]);
});

test("the address picks the body, and Japanese gives the Japanese sheet", async ({ page, browserName }) => {
  test.skip(browserName === "webkit" && process.env["CI"] === undefined, "painted spheres draw in Chromium");
  await page.goto("/wakusei-planets/facts.html?body=venus&lang=ja");
  await expect(page.locator("body")).toHaveAttribute("data-ready", "true");
  const venus = factSheet("venus");
  await expect(page.locator("#facts-name")).toHaveText(venus.name.ja);
  await expect(page.locator("#facts-about")).toHaveText(venus.description.ja);
  await expect(page.locator("#facts-list")).toContainText("逆向き");
  await expect(page.locator("#facts-list")).toContainText("半径");
  await expect(page.locator('#facts-pick [data-body="venus"]')).toHaveAttribute("aria-pressed", "true");
});

test("the page does not scroll sideways at 390 pixels", async ({ page, browserName }) => {
  test.skip(browserName === "webkit" && process.env["CI"] === undefined, "painted spheres draw in Chromium");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/wakusei-planets/facts.html?body=neptune");
  await expect(page.locator("body")).toHaveAttribute("data-ready", "true");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
