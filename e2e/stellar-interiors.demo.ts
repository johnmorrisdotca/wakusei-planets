import "./load.ts";
import { expect, test } from "@playwright/test";
import { embedCode } from "../src/embed.ts";
import { STAR_SUN, starLook } from "../src/star.ts";

const models = [
  ["mesa-red-dwarf", 1, "Convective interior"],
  ["mesa-massive-zams", 2, "Convective core"],
  ["mesa-giant-tip", 5, "Hydrogen-burning shell"],
  ["mesa-hot-white-dwarf", 3, "Carbon–oxygen core"],
] as const;

test("each named stellar model opens a sourced cut in the star demo", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-desk", "photographs the software 3D renderer");
  test.setTimeout(300_000);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/wakusei-planets/star.html");
  const star = page.locator("#star");
  const controls = page.locator("#stellar-cutaway-row");
  const legend = star.locator("#cutaway");
  await expect(controls).toBeVisible();
  await expect(star.locator("#cutaway-panel")).toBeHidden();
  for (const [id, layerCount, layer] of models) {
    await page.locator(`#interior-models [data-preset="${id}"]`).click();
    await controls.locator('[data-cut="quarter"]').click();
    await star.hover();
    await expect(star).toHaveAttribute("data-shells", String(layerCount), { timeout: 60_000 });
    await expect(legend.locator("li[data-layer]")).toHaveCount(layerCount);
    await expect(legend).toContainText(layer);
    await expect(legend).toContainText("Photosphere (depth 0 km), effective temperature");
    await expect(legend.locator("li[data-layer]").first()).toContainText("depth 0 km");
    await expect(legend.getByRole("link", { name: "Source model" })).toHaveAttribute("href", /MESAHub\/mesa\/blob\/24\.08\.1/);
    await expect(star.locator("#cutaway-heading")).toHaveText("Radius from the centre");
    const body = (await star.boundingBox())!;
    const picture = (await star.locator("#stage").boundingBox())!;
    if (id === "mesa-giant-tip") {
      const inset = star.locator("#stellar-detail");
      await expect(inset.locator("[data-scale]")).toHaveText("0–22,100 km from centre, inner 0.018% of the radius");
      const detail = (await inset.boundingBox())!;
      expect(detail.x).toBeGreaterThanOrEqual(picture.x + picture.width - 1);
      expect(detail.y + detail.height).toBeLessThanOrEqual(picture.y + picture.height);
      const ratio = await inset.locator("svg").evaluate((svg) => {
        const width = (layer: string) => svg.querySelector<SVGPathElement>(`[data-layer="${layer}"]`)!.getBBox().width;
        return width("helium-core") / width("hydrogen-shell");
      });
      expect(ratio).toBeCloseTo(18529.87 / 22091.93, 3);
      await expect(legend.locator('li[data-layer="hydrogen-shell"]')).toContainText("22,100 km");
    } else {
      expect(picture.x + picture.width / 2).toBeCloseTo(body.x + body.width / 2, 0);
    }
    await star.screenshot({ path: testInfo.outputPath(`${id}.png`) });
  }
  await controls.locator('[data-cut="half"]').click();
  await expect(star).toHaveAttribute("cutaway", "half");
  await expect(page).toHaveURL(/cutaway=half/);
  await expect(page.locator("#embed-panel a[href^='embed.html']")).toHaveAttribute("href", /[?&]cutaway=half/);
  await page.locator("#presets [data-preset=proxima]").click();
  await expect(controls).toBeHidden();
  await expect(star.locator("#cutaway-panel")).toBeHidden();
  expect(errors).toEqual([]);
});

test("the whole-star preview uses the model's display name", async ({ page }) => {
  await page.goto("/wakusei-planets/star.html?star=mesa-giant-tip&look=line");
  const preview = page.locator('#embed-panel [part="preview"] wakusei-body');
  await expect(preview).toHaveAttribute("aria-label", /^Red giant at helium ignition, line drawing/);
});

test("the Sun opens from the star page and a custom star loses the cut", async ({ page }) => {
  await page.goto("/wakusei-planets/star.html?star=Sun&look=line&lang=ja");
  const star = page.locator("#star");
  const cuts = page.locator("#stellar-cutaway");
  await expect(page.locator("#presets [data-preset=sun]")).toHaveAttribute("aria-pressed", "true");
  await expect(cuts.locator('[data-cut="off"]')).toHaveAttribute("aria-pressed", "true");
  await expect(star.locator("#cutaway-panel")).toBeHidden();
  await cuts.locator('[data-cut="quarter"]').click();
  await expect(star.locator("#stage svg [data-layer]")).toHaveCount(3);
  await expect(star.locator("#cutaway [data-temperature]")).toHaveCount(3);
  await expect(star.locator("#cutaway")).toContainText("中心は約1500万 K");
  await expect(star.locator("[data-atmosphere-layer] b")).toHaveText(["光球", "彩層", "コロナ"]);
  await expect(star.locator("[data-atmosphere-layer=photosphere]")).toContainText("4,400–6,600 K");
  await expect(star.locator("[data-atmosphere-layer=corona]")).toContainText(">2,400 km");
  const ratio = await star.locator("[data-atmosphere]").evaluate((strip) => {
    const width = (id: string) => strip.querySelector(`[data-band="${id}"]`)!.getBoundingClientRect().width;
    return width("chromosphere") / width("photosphere");
  });
  expect(ratio).toBeCloseTo(5, 2);
  await expect(page).toHaveURL(/cutaway=quarter/);
  await expect(page.locator("#embed-panel a[href^='embed.html']")).toHaveAttribute("href", /[?&]cutaway=quarter/);
  await cuts.locator('[data-cut="off"]').click();
  await expect(star.locator("#cutaway-panel")).toBeHidden();
  await cuts.locator('[data-cut="half"]').click();
  await page.locator("#n-radius").fill("2");
  await page.locator("#n-radius").blur();
  await expect(cuts).toBeHidden();
  await expect(star.locator("#cutaway-panel")).toBeHidden();
});

test("the Sun body keeps the legend below its section and restores the whole view", async ({ page }) => {
  await page.goto("/wakusei-planets/?body=sun&look=line");
  const sun = page.locator("#main");
  const cuts = page.locator("#cutaway-options");
  await expect(sun.locator("#cutaway-panel")).toBeHidden();
  await cuts.locator('[data-cutaway="quarter"]').click();
  await expect(sun.locator("#stage svg [data-layer]")).toHaveCount(3);
  await expect(sun.locator("#cutaway")).toContainText("Chromosphere");
  await expect(sun.locator("#cutaway")).toContainText("Centre about 15 million K");
  await expect.poll(async () => {
    const picture = await sun.locator("#stage").boundingBox();
    const legend = await sun.locator("#cutaway-panel").boundingBox();
    const body = await sun.boundingBox();
    return picture !== null && legend !== null && body !== null && picture.y + picture.height <= legend.y + 1 && legend.y + legend.height <= body.y + body.height + 1;
  }).toBe(true);
  await cuts.locator('[data-cutaway="off"]').click();
  await expect(sun.locator("#cutaway-panel")).toBeHidden();
  await expect(sun.locator("#stage svg [data-layer]")).toHaveCount(0);
});

test("a solar embed takes precedence over a different star registered as Sun", async ({ page }) => {
  await page.goto("/wakusei-planets/embed.html?star=Sun&look=line");
  const star = page.locator("wakusei-body");
  const { key, numbers } = starLook({ name: "Sun", temperatureK: 6000, radiusSun: 2, oblateness: 0.2 });
  const html = embedCode({ body: "sun", star: STAR_SUN, look: "line", cutaway: "quarter" });
  await star.evaluate((element, { key, numbers, html }) => {
    const registry = Reflect.get(globalThis, Symbol.for("johnmorrisdotca.wakusei-planets.looks"));
    registry.stars.set("sun", { key, numbers });
    element.outerHTML = html;
  }, { key, numbers, html });
  await expect(star.locator("#stage svg [data-layer]")).toHaveCount(3);
});

test("a solar preset passed as numbers opens a cut only while the model matches", async ({ page }) => {
  await page.goto("/wakusei-planets/embed.html?star=Sun&look=line&cutaway=quarter");
  const star = page.locator("wakusei-body");
  await expect(star.locator("#stage svg [data-layer]")).toHaveCount(3);
  await star.evaluate((element) => element.setAttribute("star", JSON.stringify({ name: "Custom", temperatureK: 5772, radiusSun: 1, luminosityClass: "V", rotationDays: 25.38 })));
  await expect(star.locator("#cutaway [data-empty]")).toBeVisible();
  await star.evaluate((element, numbers) => element.setAttribute("star", JSON.stringify(numbers)), STAR_SUN);
  await expect(star.locator("#cutaway")).toContainText("Photosphere");
  await star.evaluate((element) => element.setAttribute("lang", "ja"));
  await expect(star).toHaveAttribute("aria-label", "太陽の断面");
  await expect(star.locator("#stage svg")).toHaveAttribute("aria-label", "太陽の断面");
  await star.evaluate((element) => element.setAttribute("temperature-k", "6000"));
  await expect(star.locator("#stage svg [data-layer]")).toHaveCount(0);
  await expect(star.locator("#cutaway [data-empty]")).toBeVisible();
});

test("a named stellar model keeps its cutaway in a line embed with a Japanese legend", async ({ page }, testInfo) => {
  await page.goto("/wakusei-planets/embed.html?star=mesa-giant-tip&cutaway=half&look=line&lang=ja");
  const star = page.locator("wakusei-body");
  await expect(star.locator("#stage svg [data-layer]")).toHaveCount(5);
  await expect(star.locator("#cutaway-heading")).toHaveText("中心からの半径");
  await expect(star.locator("#stellar-detail")).toContainText("水素燃焼殻の拡大図");
  await expect(star.locator("#stellar-detail [data-scale]")).toContainText("中心から 0〜22,100 km");
  await expect(star).toHaveAttribute("data-stellar-cut", "");
  await expect.poll(async () => {
    const legend = await star.locator("#cutaway-panel").boundingBox();
    const controls = await page.locator("kazoku-view-controls").boundingBox();
    return legend !== null && controls !== null && legend.y + legend.height <= controls.y;
  }).toBe(true);
  if (testInfo.project.name === "chromium-phone") await star.screenshot({ path: testInfo.outputPath("mesa-giant-tip-ja-phone.png") });
  await star.evaluate((element) => element.setAttribute("radius-sun", "150"));
  await expect(star.locator("#stage svg [data-layer]")).toHaveCount(0);
  await expect(star.locator("#stellar-detail")).toBeHidden();
  await expect(star.locator("#cutaway [data-empty]")).toBeVisible();
});
