import { expect, type Page, test } from "@playwright/test";
import "./load.ts";
import { decodePoster } from "../demo/poster-model.ts";
import { catalogueMoonsOf } from "../src/moon-catalogue.ts";

const PAGE = "/wakusei-planets/portrait.html";
const picture = async (page: Page) => {
  const code = await page.locator("#poster-code").inputValue();
  const src = code.match(/src="([^"]+)"/)![1].replaceAll("&amp;", "&");
  return { src, poster: decodePoster(new URL(src).searchParams) };
};

test("the portrait builder opens a moon poster and offers the whole catalogue", async ({ page }) => {
  await page.goto(PAGE);
  await page.locator('a[href="portrait.html?poster=edge"]').click();
  await expect(page.locator("#poster-art [data-body]")).toHaveCount(5);
  await page.locator("#poster-search").fill("Himalia");
  const rock = page.locator('#poster-moons input[value="himalia"]');
  await rock.check();
  await expect(page.locator("#poster-body")).toHaveValue("himalia");
  await expect(page.locator("#poster-note")).not.toBeEmpty();
  await page.locator("#poster-labels").uncheck();
  await expect(page.locator('[data-body="himalia"] > text')).toHaveText("*");
  await page.locator("#poster-host").selectOption("saturn");
  await page.locator("#poster-all").click();
  const total = catalogueMoonsOf("saturn").length;
  await expect(page.locator("#poster-art [data-body]")).toHaveCount(total + 1);
  await expect(page.locator("#poster-moons input:checked")).toHaveCount(total);
  await page.locator('#poster [data-arrange="grid"]').click();
  await page.locator("#poster-none").click();
  await expect(page.locator("#poster-art [data-body]")).toHaveCount(1);
  await page.locator("#poster-undo").click();
  await expect(page.locator("#poster-art [data-body]")).toHaveCount(total + 1);
});

test("dragging, resizing and undo feed the saved picture and the frame", async ({ page }) => {
  await page.goto(`${PAGE}?poster=edge&host=jupiter`);
  const io = page.locator('#poster-art [data-body="io"]');
  await expect(io).toBeVisible();
  const viewport = io.locator("svg");
  await expect(viewport).toHaveAttribute("width", "320");
  await expect(viewport).toHaveAttribute("height", "320");
  const before = (await picture(page)).poster.spots.find((s) => s.id === "io")!;
  const area = (await page.locator("#poster-art svg").first().boundingBox())!;
  const x = area.x + (area.width * before.x) / 1600;
  const y = area.y + (area.height * before.y) / 900;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - 25, y - 10, { steps: 4 });
  await page.mouse.up();
  await expect(page.locator("#poster-body")).toHaveValue("io");
  await expect.poll(async () => (await picture(page)).poster.spots.find((s) => s.id === "io")!.x).toBeLessThan(before.x);
  const moved = (await picture(page)).poster;
  await page.locator("#poster-size").press("ArrowRight");
  expect((await picture(page)).poster.spots.find((s) => s.id === "io")!.r).toBeGreaterThan(before.r);
  await page.locator("#poster-undo").click();
  expect((await picture(page)).poster).toEqual(moved);
  await page.locator("#poster-bg").selectOption("gradient");
  await page.locator("#poster-body").selectOption("jupiter");
  await page.locator("#poster-size").press("ArrowLeft");
  const { src, poster } = await picture(page);
  const download = page.waitForEvent("download");
  await page.locator("#poster-save").click();
  expect((await download).suggestedFilename()).toBe("jupiter-moons.png");
  await page.goto(src);
  await expect(page.locator("#frame > svg")).toBeVisible();
  await expect(page.locator("#poster-sky")).toHaveCount(1);
  for (const spot of poster.spots) {
    await expect(page.locator(`#frame > svg > g[transform="translate(${spot.x} ${spot.y})"]`)).toHaveCount(1);
  }
  await expect(page.locator(".poster-ring")).toHaveCount(0);
  await page.locator('#frame [data-body="io"]').press("Enter");
  await expect(page.locator("#frame output")).toHaveText("Io");
  await page.keyboard.press("Escape");
  await expect(page.locator("#frame output")).toBeHidden();
});

test("the full picture and the controls fit in both languages", async ({ page }, testInfo) => {
  await page.goto(`${PAGE}?poster=edge`);
  const panel = page.locator("#poster");
  await expect(panel).toBeVisible();
  for (const lang of ["en", "ja"]) {
    if (lang === "ja") {
      await page.locator("kazoku-language-picker .opener").click();
      await page.locator("kazoku-language-picker button", { hasText: "日本語" }).click();
      await page.keyboard.press("Escape");
      await expect(page.locator("#poster-title")).toHaveText("衛星のポスター");
      await expect(page.locator("#poster-code")).toHaveValue(/lang=ja/);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    await testInfo.attach(`poster-${lang}.png`, { body: await panel.screenshot(), contentType: "image/png" });
  }
  await page.locator("#poster-full").click();
  await expect(panel).toHaveClass(/poster-full/);
  await expect(page.locator("#poster-full")).toHaveText("全画面をやめる");
  await page.locator("#poster-full").click();
  await expect(panel).not.toHaveClass(/poster-full/);
  await page.locator("#poster-layout").selectOption("above");
  await expect(page.locator("#poster-art polygon").first()).toBeAttached();
  await page.locator("#poster-layout").selectOption("counts");
  await expect(page.locator("#poster-art [data-body]")).toHaveCount(9);
  await page.locator("#poster-layout").selectOption("table");
  await expect(page.locator('#poster-art [data-body="moon"]')).toBeVisible();
});
