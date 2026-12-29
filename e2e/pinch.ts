import type { Page } from "@playwright/test";

/** Two fingers that start `gap` pixels apart about a point and end `gap + spread` apart. */
export async function pinch(page: Page, at: { x: number; y: number }, gap: number, spread: number): Promise<void> {
  const cdp = await page.context().newCDPSession(page);
  const points = (d: number) => [{ x: at.x - d / 2, y: at.y, id: 0 }, { x: at.x + d / 2, y: at.y, id: 1 }];
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: points(gap) });
  for (let i = 1; i <= 10; i += 1) await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: points(gap + (spread * i) / 10) });
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await cdp.detach();
  await page.waitForTimeout(500);
}
