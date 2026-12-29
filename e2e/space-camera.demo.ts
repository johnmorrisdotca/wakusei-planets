import "./load.ts";
import { expect, test, type Page } from "@playwright/test";
import type { WakuseiSpace } from "../src/space/element.ts";
import { drawnAfter, openSpace, quiet, setCounted, SPACE, statsOf } from "./space-ui.ts";

test.use({ reducedMotion: "no-preference" });
test.beforeEach(({ page }, info) => {
  void page;
  test.skip(!info.project.name.startsWith("chromium"), "3D in software, Chromium only");
});

const turn = (page: Page) => page.locator('#controls [data-b="play"]');
const camera = (page: Page) => page.locator(SPACE).evaluate((el) => (el as WakuseiSpace).stats.camera);

async function ready(page: Page): Promise<void> {
  await page.locator(`${SPACE}[data-state=live]`).waitFor({ timeout: 90_000 });
  await page.locator(SPACE).scrollIntoViewIfNeeded();
  await expect.poll(async () => (await statsOf(page)).draws, { timeout: 60_000 }).toBeGreaterThan(0);
}

for (const view of ["space", "space-full"]) {
  test(`${view}: a first visit circles the Earth until a tap, once only`, async ({ page }, info) => {
    await page.goto(`/wakusei-planets/${view}.html`);
    await ready(page);
    await expect(turn(page)).toHaveAttribute("aria-pressed", "true");
    const start = await camera(page);
    await expect.poll(async () => (await camera(page)).forward).not.toEqual(start.forward);
    const moved = await camera(page);
    expect(moved.position).not.toEqual(start.position);
    expect(Math.hypot(...moved.position)).toBeCloseTo(Math.hypot(...start.position), 5);
    const box = (await page.locator(SPACE).boundingBox())!;
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    if (info.project.name.endsWith("phone")) await page.touchscreen.tap(x, y);
    else await page.mouse.click(x, y);
    await expect(turn(page)).toHaveAttribute("aria-pressed", "false");
    expect(new URL(page.url()).searchParams.has("yaw")).toBe(false);
    await page.reload();
    await ready(page);
    await expect(turn(page)).toHaveAttribute("aria-pressed", "false");
  });
}

test("the camera travels at real time without changing the clock rate", async ({ page }) => {
  await openSpace(page, "play=on&speed=1");
  await page.locator(SPACE).scrollIntoViewIfNeeded();
  await expect(turn(page)).toHaveAttribute("aria-pressed", "true");
  const start = await camera(page);
  await expect.poll(async () => (await camera(page)).forward).not.toEqual(start.forward);
  await page.keyboard.press("Escape");
  await expect(turn(page)).toHaveAttribute("aria-pressed", "false");
  expect(await page.locator(SPACE).evaluate((el) => (el as WakuseiSpace).speed)).toBe(1);
});

test("a camera move round Saturn changes the sky at a fixed distance with the clock held", async ({ page }) => {
  await openSpace(page);
  await expect(turn(page)).toHaveAttribute("aria-pressed", "false");
  await drawnAfter(page, await setCounted(page, "body", "saturn"));
  await quiet(page);
  const sky = page.locator("#sky > canvas");
  const stars = () => sky.evaluate((el) => (el as HTMLCanvasElement).toDataURL());
  const picture = await stars();
  const before = await statsOf(page);
  const start = await camera(page);
  await turn(page).click();
  await page.locator(SPACE).scrollIntoViewIfNeeded();
  await expect.poll(async () => (await camera(page)).forward).not.toEqual(start.forward);
  await turn(page).click();
  await quiet(page);
  const after = await statsOf(page);
  expect(after.time).toBe(before.time);
  expect(after.distance).toBeCloseTo(before.distance, 5);
  expect((await camera(page)).position).not.toEqual(start.position);
  expect(await stars()).not.toBe(picture);
});

test("a press, pinch, wheel, key or hidden tab stops the turn until the reader starts it again", async ({ page }) => {
  await openSpace(page);
  const space = page.locator(SPACE);
  const start = async () => {
    await turn(page).dispatchEvent("click");
    await expect(turn(page)).toHaveAttribute("aria-pressed", "true");
  };
  const stopped = async () => {
    await expect(turn(page)).toHaveAttribute("aria-pressed", "false");
    await quiet(page);
  };
  await start();
  const box = (await space.boundingBox())!;
  await page.mouse.move(box.x + 50, box.y + 50);
  await page.mouse.down();
  await expect(turn(page)).toHaveAttribute("aria-pressed", "false");
  await page.mouse.move(box.x + 90, box.y + 50);
  await page.mouse.up();
  await stopped();

  await start();
  const touches = [{ identifier: 1, clientX: 50, clientY: 50 }, { identifier: 2, clientX: 80, clientY: 50 }];
  await space.dispatchEvent("touchstart", { touches });
  await space.dispatchEvent("touchend", { touches: [] });
  await stopped();

  await start();
  await page.mouse.wheel(0, 80);
  await stopped();
  await start();
  await page.keyboard.press("ArrowRight");
  await stopped();

  await start();
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", { configurable: true, value: true });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(turn(page)).toHaveAttribute("aria-pressed", "false");
  await page.evaluate(() => {
    Reflect.deleteProperty(document, "hidden");
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await stopped();
});

test("reduced motion keeps the camera still and stops a turn already under way", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/wakusei-planets/space.html");
  await ready(page);
  await expect(turn(page)).toBeDisabled();
  await expect(turn(page)).toHaveAttribute("aria-pressed", "false");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(turn(page)).toBeEnabled();
  await expect(turn(page)).toHaveAttribute("aria-pressed", "false");
  await turn(page).click();
  await expect(turn(page)).toHaveAttribute("aria-pressed", "true");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(turn(page)).toHaveAttribute("aria-pressed", "false");
  await expect(turn(page)).toBeDisabled();
});
