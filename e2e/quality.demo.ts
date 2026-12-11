import "./load.ts";
import process from "node:process";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const pages = [
  { name: "home", path: "?look=line&body=saturn", ready: "#main svg", screenshot: true },
  { name: "builder", path: "builder.html", ready: '#embed-panel [part="preview"] wakusei-body svg', screenshot: true },
  { name: "documentation", path: "docs/", ready: "main h1", screenshot: true },
  { name: "embed", path: "embed.html?body=mars&look=line&turn=0", ready: "wakusei-body svg", screenshot: false },
];

test.use({ colorScheme: "light" });

for (const view of pages) {
  test.describe(view.name, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(`/wakusei-planets/${view.path}`);
      await expect(page.locator(view.ready)).toBeVisible();
      await page.evaluate(async () => { await document.fonts.ready; });
    });

    if (view.screenshot) {
      test("matches the screenshot", async ({ page, browserName }) => {
        test.skip(browserName !== "chromium" || process.platform !== "linux" || process.arch !== "x64", "baselines use Chromium in the Linux x64 CI image");
        await expect(page).toHaveScreenshot(`${view.name}.png`, { animations: "disabled", caret: "hide", scale: "css" });
      });
    }

    test("passes axe", async ({ page }, testInfo) => {
      const { passes, violations } = await new AxeBuilder({ page }).analyze();
      expect(passes.length).toBeGreaterThan(0);
      if (violations.length > 0) await testInfo.attach("axe findings", { body: JSON.stringify(violations, null, 2), contentType: "application/json" });
      const unexpected = violations.flatMap(({ id, nodes }) => nodes.flatMap(({ target, failureSummary }) => {
        // KAZOKU-UI-180: one known pair from the shared light palette. Keep other contrast findings in the gate.
        if (id === "color-contrast" && failureSummary?.includes("foreground color: #6b6f68, background color: #f4efe4,")) return [];
        // KAZOKU-UI-183: four pace buttons in the shared turn controls omit their visible glyphs from the name.
        const [shadow] = target;
        if (id === "label-content-name-mismatch" && Array.isArray(shadow) && shadow[0] === "#controls" && shadow[1] === ".pace" && /^button\[data-v="(?:0\.125|0\.25|0\.5|1)"\](?:\[part="button"\])?$/.test(shadow[2] ?? "")) return [];
        return [{ id, target, failureSummary }];
      }));
      expect(unexpected).toEqual([]);
    });
  });
}
