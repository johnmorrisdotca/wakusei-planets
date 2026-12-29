import "./load.ts";
import type { ViewControlsElement } from "@johnmorrisdotca/kazoku-ui/view-controls/element";
import { expect, type Page, test } from "@playwright/test";
import type { WakuseiSpace } from "../src/space/element.ts";
import { advance, holdClock, takeClock } from "./clock.ts";
import { pinch } from "./pinch.ts";
import { drawnAfter, openSpace, quiet, SPACE, setCounted, settle, statsOf } from "./space-ui.ts";

test.use({ reducedMotion: "no-preference" });
test.beforeEach(({ page }, info) => {
  void page;
  test.skip(!info.project.name.startsWith("chromium"), "3D in software, Chromium only");
});

const turn = (page: Page) => page.locator('#controls [data-b="play"]');
const viewState = (page: Page) => page.locator("#controls").evaluate((el) => (el as ViewControlsElement).state);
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
    const distance = (await statsOf(page)).distance;
    await expect.poll(async () => Math.abs((await viewState(page)).yaw)).toBeGreaterThanOrEqual(2);
    await expect.poll(async () => (await camera(page)).forward).not.toEqual(start.forward);
    const moved = await camera(page);
    expect(moved.position).not.toEqual(start.position);
    expect((await statsOf(page)).distance).toBeCloseTo(distance, 5);
    const box = (await page.locator(SPACE).boundingBox())!;
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    if (info.project.name.endsWith("phone")) await page.touchscreen.tap(x, y);
    else await page.mouse.click(x, y);
    await expect(turn(page)).toHaveAttribute("aria-pressed", "false");
    await settle(page);
    expect(new URL(page.url()).searchParams.has("yaw")).toBe(false);
    await page.reload();
    await ready(page);
    await expect(turn(page)).toHaveAttribute("aria-pressed", "false");
    await page.goto(`/wakusei-planets/${view === "space" ? "space-full" : "space"}.html`);
    await ready(page);
    await expect(turn(page)).toHaveAttribute("aria-pressed", "false");
  });
}

test("speed=1 holds the panel still and gives full screen one minute of turning in real time", async ({ page }) => {
  await openSpace(page, "speed=1");
  await expect(turn(page)).toHaveAttribute("aria-pressed", "false");
  await takeClock(page);
  await page.addInitScript(() => {
    document.addEventListener("kazoku-viewchange", (event) => {
      const { reason } = (event as CustomEvent<{ reason: string }>).detail;
      if (reason === "play" || reason === "pause") document.documentElement.dataset[reason] = String(performance.now());
    });
  });
  await page.goto("/wakusei-planets/space-full.html?speed=1");
  await ready(page);
  await expect(turn(page)).toHaveAttribute("aria-pressed", "true");
  await expect.poll(async () => (await viewState(page)).yaw).toBeGreaterThanOrEqual(2);
  await holdClock(page);
  const { yaw } = await viewState(page);
  const { time } = await statsOf(page);
  await advance(page, 1000);
  expect(((await viewState(page)).yaw - yaw + 360) % 360).toBeCloseTo(6, 0);
  expect((await statsOf(page)).time - time).toBe(1000);

  // One frame per second counts towards the limit without drawing a minute of frames.
  for (let second = 0; second < 60 && (await viewState(page)).turning; second += 1) {
    await page.clock.fastForward(1000);
  }
  expect((await viewState(page)).turning).toBe(false);
  const elapsed = await page.evaluate(() => Number(document.documentElement.dataset["pause"]) - Number(document.documentElement.dataset["play"]));
  expect(elapsed).toBeGreaterThanOrEqual(60_000);
  expect(elapsed).toBeLessThan(62_000);
  expect(await page.locator(SPACE).evaluate((el) => (el as WakuseiSpace).speed)).toBe(1);
});

test("the camera keeps the travel length in the address and on reload", async ({ page }) => {
  await openSpace(page);
  await page.locator('#paces [data-pace="2"]').dispatchEvent("click");
  await expect.poll(() => new URL(page.url()).searchParams.get("pace")).toBe("2");
  await turn(page).dispatchEvent("click");
  await settle(page);
  expect(new URL(page.url()).searchParams.get("pace")).toBe("2");
  await turn(page).dispatchEvent("click");
  const halfSpeed = page.locator('#controls kazoku-speed-buttons [data-v="0.5"]');
  await halfSpeed.dispatchEvent("click");
  await expect.poll(() => new URL(page.url()).searchParams.get("cameraPace")).toBe("0.5");
  await page.reload();
  await ready(page);
  expect(await page.locator(SPACE).evaluate((el) => (el as WakuseiSpace).pace)).toBe(2);
  await expect(halfSpeed).toHaveAttribute("aria-pressed", "true");
});

test("saved directions and camera pace keep the opening view still", async ({ page }) => {
  for (const choice of ["rollDirection=left", "tiltDirection=left", "cameraPace=2"]) {
    await page.goto(`/wakusei-planets/space.html?${choice}`);
    await ready(page);
    await expect(turn(page)).toHaveAttribute("aria-pressed", "false");
  }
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

test("a press, pinch, wheel, key or hidden tab stops the turn until the reader starts it again", async ({ page }, info) => {
  await openSpace(page);
  const space = page.locator(SPACE);
  await space.scrollIntoViewIfNeeded();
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

  if (info.project.name.endsWith("phone")) {
    await start();
    const { zoom } = await viewState(page);
    await pinch(page, { x: box.x + box.width / 2, y: box.y + box.height / 2 }, 60, 120);
    await stopped();
    expect((await viewState(page)).zoom).toBeGreaterThan(zoom);
  }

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
  expect(await page.evaluate(() => localStorage.getItem("wakusei-camera-seen"))).toBeNull();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(turn(page)).toBeEnabled();
  await expect(turn(page)).toHaveAttribute("aria-pressed", "false");
  await turn(page).click();
  await expect(turn(page)).toHaveAttribute("aria-pressed", "true");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(turn(page)).toHaveAttribute("aria-pressed", "false");
  await expect(turn(page)).toBeDisabled();
});
