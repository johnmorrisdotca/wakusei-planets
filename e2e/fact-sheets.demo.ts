import "./load.ts";
import { expect, test } from "@playwright/test";
import { FACT_SHEET_IDS, factSheet } from "../src/fact-sheets.ts";

const SHEETS = "/wakusei-planets/fact-sheets.html";

test("Plan opens the fact sheets and each of the ten choices opens a distinct illustrated sheet", async ({ page }) => {
  await page.goto("/wakusei-planets/plan.html?lang=en");
  await page.getByRole("link", { name: "Fact sheets" }).click();
  const choices = page.getByRole("group", { name: "Choose a body" });
  const sheet = page.getByRole("article");
  await expect(choices.getByRole("button", { name: "Earth" })).toHaveAttribute("aria-pressed", "true");
  await expect(choices.getByRole("button")).toHaveCount(10);
  for (const id of FACT_SHEET_IDS) {
    const facts = factSheet(id);
    const button = choices.getByRole("button", { name: facts.name.en, exact: true });
    await button.click();
    await expect(button).toHaveAttribute("aria-pressed", "true");
    await expect(sheet.getByRole("heading", { level: 2 })).toHaveText(facts.name.en);
    const illustration = sheet.getByRole("img", { name: facts.picture.alt.en });
    await expect(illustration).toHaveAttribute("src", facts.picture.path);
    await expect.poll(() => illustration.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
    await expect(sheet.getByRole("link", { name: `${facts.name.en} at NASA` })).toHaveAttribute("href", facts.nasaPage);
    await expect(sheet.locator("time")).toHaveAttribute("datetime", facts.moonsReadOn);
    if (id === "sun") await expect(sheet.locator("#fs-distance")).toHaveText("—");
  }
  await expect(page).toHaveURL(/body=pluto/);
  await page.reload();
  await expect(sheet.getByRole("heading", { level: 2 })).toHaveText("Pluto");
});

test("the selected sheet is shareable, localised, readable on a phone, and keyboard selectable", async ({ page }) => {
  await page.goto(`${SHEETS}?body=saturn&lang=en&theme=dark`);
  const sheet = page.getByRole("article");
  await expect(sheet.getByRole("heading", { level: 2 })).toHaveText("Saturn");
  await expect(page.locator("#fs-distance")).toContainText("9.54 au");
  await expect(page.locator("#fs-distance small")).toHaveText("1.43 billion km · 886 million mi");
  await expect(page.locator("#fs-radius small")).toHaveText("37,449 mi");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  const theme = page.locator("kazoku-theme-switch");
  for (const name of ["Light", "Dark", "Auto"]) await expect(theme.getByRole("button", { name, exact: true })).toHaveCount(1);
  const picker = page.locator("kazoku-language-picker");
  await picker.getByRole("button", { name: "日本語" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "天体データ" })).toBeVisible();
  await expect(sheet.getByRole("heading", { level: 2 })).toHaveText("土星");
  await expect(sheet.getByRole("img", { name: "土星の線画" })).toBeVisible();
  await expect(page.locator("#fs-distance small")).toHaveText("14.3億 km · 8.86億マイル");
  await expect(page.locator("#fs-radius small")).toHaveText("37,449マイル");
  for (const name of ["ライト", "ダーク", "自動"]) await expect(theme.getByRole("button", { name, exact: true })).toHaveCount(1);
  if ((page.viewportSize()?.width ?? 0) === 390) await expect(sheet.locator("dl")).toBeInViewport({ ratio: 1 });
  await page.getByRole("button", { name: "太陽", exact: true }).click();
  await expect(page.locator("#fs-distance")).toHaveText("—");
  const pluto = page.getByRole("button", { name: "冥王星", exact: true });
  await pluto.focus();
  await pluto.press("Enter");
  await expect(sheet.getByRole("heading", { level: 2 })).toHaveText("冥王星");
  await expect(pluto).toBeFocused();
  await expect(page).toHaveURL(/body=pluto/);
  const button = (await pluto.boundingBox())!;
  expect(button.height).toBeGreaterThanOrEqual(44);
  expect(button.width).toBeGreaterThanOrEqual(44);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("ringed portraits put the far arcs behind the globe and join them to the near arcs", async ({ page, request }) => {
  await page.goto(SHEETS);
  for (const id of ["saturn", "uranus", "neptune"] as const) {
    const response = await request.get(`/wakusei-planets/${factSheet(id).picture.path}`);
    expect(response.ok()).toBe(true);
    const layers = await page.evaluate((source) => {
      const svg = new DOMParser().parseFromString(source, "image/svg+xml").documentElement;
      const children = [...svg.children];
      const disc = children.findIndex((child) => child.localName === "ellipse");
      const diskFill = children[disc]?.getAttribute("fill");
      const points = (arcs: Element[]): string[][] => arcs
        .filter((child) => child.localName === "path")
        .map((child) => child.getAttribute("d")!.slice(1).split("L"));
      const far = points(children.slice(0, disc));
      const near = points(children.slice(disc + 1));
      const joined = far.every((arc, i) => arc[0] === near[i]?.at(-1) && arc.at(-1) === near[i]?.[0]);
      return { diskFill, far: far.length, near: near.length, joined };
    }, await response.text());
    expect(layers.diskFill).toMatch(/^#[0-9a-f]{6}$/);
    expect(layers.far).toBeGreaterThan(0);
    expect(layers.near).toBe(layers.far);
    expect(layers.joined).toBe(true);
  }
});
