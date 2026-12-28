// The credits: every page of the demo links to every credit without opening a menu, and says in a line where its numbers come from. The family pages and the code builder carry both in the page's credit line,
// and the bare frame made for an iframe in a corner of its own, which must not cover a button, on a phone or on a desk.
import "./load.ts";
import { expect, test } from "@playwright/test";

const NOTICE = "https://github.com/johnmorrisdotca/wakusei-planets/blob/main/NOTICE.md";
const PAGES = ["", "portrait.html", "kids.html", "lineup.html", "star.html", "space.html"];
const FRAMES = ["embed.html?body=saturn&look=line", "embed.html?lineup=1&stars=bright&look=line", "embed.html?star=Betelgeuse&temperature-k=3600&radius-sun=764&look=line", "embed.html?body=jupiter&look=line&moons=1&time=2026-11-02T12:00Z"];

for (const lang of ["en", "ja"] as const) {
  for (const path of PAGES) {
    test(`${path || "the home page"} in ${lang} writes its credits once, with a link to every credit`, async ({ page }) => {
      await page.goto(`/wakusei-planets/${path}${path.includes("?") ? "&" : "?"}lang=${lang}`);
      const line = lang === "ja" ? "大きさ・傾き・自転は" : "Sizes, tilt and rotation: the IAU";
      await expect(page.locator("p").filter({ hasText: line, visible: true })).toHaveCount(1);
      const all = page.locator(`a[href="${NOTICE}"]`).filter({ visible: true });
      await expect(all).toHaveCount(1);
      await expect(all).toContainText(lang === "ja" ? "クレジット" : "credits");
    });
  }
  for (const path of FRAMES) {
    test(`${path} in ${lang} names its sources in a corner that covers no button`, async ({ page }) => {
      await page.goto(`/wakusei-planets/${path}&lang=${lang}`);
      const credit = page.getByTestId("frame-credit");
      await expect(credit).toBeVisible();
      await expect(credit).toContainText(lang === "ja" ? "出典の一覧" : "All credits");
      await expect(credit).toHaveAttribute("href", NOTICE);
      // The bar of buttons is added once the picture has drawn: look at the buttons only after it is there.
      if (!path.includes("lineup")) await page.locator("kazoku-view-controls").waitFor();
      const box = (await credit.boundingBox())!;
      const size = page.viewportSize()!;
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(size.width);
      for (const button of await page.locator("button").all()) {
        const other = await button.boundingBox();
        if (other !== null) expect(box.y + box.height <= other.y || other.y + other.height <= box.y || box.x + box.width <= other.x || other.x + other.width <= box.x, "the credit covers a button").toBe(true);
      }
    });
  }
}

test("the code builder links to every credit once, and back to the demo", async ({ page }) => {
  await page.goto("/wakusei-planets/builder.html");
  await expect(page.locator(`a[href="${NOTICE}"]`).filter({ visible: true })).toHaveCount(1);
  // On a phone the page links are in the Menu.
  if ((page.viewportSize()?.width ?? 0) < 700) await page.locator('header kazoku-menu[which="menu"] .opener').click();
  await expect(page.locator('header a[href="./"]').filter({ visible: true }).first()).toBeVisible();
});

// MODULES-1827: a quick double tap on a button zooms an iPhone's page unless the page asks for presses only; the page frame (kazoku-ui 0.54.5) sets `touch-action: manipulation` on the document.
for (const path of PAGES) {
  test(`${path || "the home page"} asks for presses, not zooms, on a double tap`, async ({ page }) => {
    await page.goto(`/wakusei-planets/${path}`);
    await expect(page.locator("footer.fam-foot")).toBeVisible();
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).touchAction)).toBe("manipulation");
  });
}
