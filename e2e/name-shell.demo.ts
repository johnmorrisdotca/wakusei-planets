import "./load.ts";
import { expect, test } from "@playwright/test";

test("a name on a lumpy moon is sized for its highest point, and on a smooth globe for its radius", async ({ page }, info) => {
  test.skip(info.project.name !== "chromium-desk", "3D in software, Chromium only");
  await page.goto("/wakusei-planets/?body=thebe&look=realistic");
  const main = page.locator("#main");
  await main.evaluate((el) => {
    el.setAttribute("live", "always");
    el.setAttribute("body-label", "painted");
  });
  const shell = (): Promise<number | null> => main.evaluate((el) => (el as unknown as { stats: { label: { shell: number } | null } }).stats.label?.shell ?? null);
  await expect(main).toHaveAttribute("data-state", "live", { timeout: 90_000 });
  await expect.poll(shell, { timeout: 60_000 }).not.toBeNull();
  const lumpy = (await shell())!;
  expect(lumpy).toBeGreaterThan(1.02);
  await main.evaluate((el) => el.setAttribute("body", "jupiter"));
  await expect.poll(async () => (await shell()) !== null && (await shell()) !== lumpy, { timeout: 60_000 }).toBe(true);
  expect(await shell()).toBe(1);
});

for (const id of ["thebe", "amalthea", "phobos", "deimos", "bennu", "eros", "jupiter", "saturn"]) {
  test(`the whole name of ${id} stays in the picture at a tilt and close up`, async ({ page }, info) => {
    test.skip(!["chromium-desk", "chromium-phone"].includes(info.project.name), "3D in software, Chromium only");
    await page.goto(`/wakusei-planets/?body=${id}&look=realistic&sky=real&t=2026-12-04T17:00Z&play=off`);
    const main = page.locator("#main");
    await main.evaluate((el) => {
      el.setAttribute("live", "always");
      el.setAttribute("rate", "0");
      el.setAttribute("turn", "0");
      el.setAttribute("surface-names", "off");
      el.setAttribute("body-label", "painted");
      el.setAttribute("body-label-facing", "");
      el.setAttribute("body-label-strength", "1");
      el.setAttribute("body-label-latitude", "55");
    });
    await expect(main).toHaveAttribute("data-state", "live", { timeout: 90_000 });
    await main.evaluate((el) => {
      Reflect.apply(Reflect.get(el, "setView"), el, [{ yaw: -13, tilt: -25, zoom: 3.6, panX: el.clientWidth / 4 }]);
    });
    // Changing just the tone isolates the letters even on a patch of the same colour.
    const shot = async (tone: "light" | "dark") => {
      await main.evaluate((el, value) => el.setAttribute("body-label-tone", value), tone);
      await expect.poll(() => main.evaluate((el) => {
        const label = Reflect.get(el, "stats").label;
        return label?.shown ? label.look : null;
      }), { timeout: 60_000 }).toBe(tone === "light" ? "painted" : "burned");
      const png = await main.screenshot({ scale: "css" });
      await info.attach(`${id}-${tone}`, { body: png, contentType: "image/png" });
      return png.toString("base64");
    };
    const light = await shot("light");
    const dark = await shot("dark");
    const bounds = await page.evaluate(async ({ light, dark }) => {
      const read = async (png: string) => {
        const bitmap = await createImageBitmap(await (await fetch(`data:image/png;base64,${png}`)).blob());
        const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
        const ctx = canvas.getContext("2d")!;
        ctx.drawImage(bitmap, 0, 0);
        return ctx.getImageData(0, 0, bitmap.width, bitmap.height);
      };
      const a = await read(light);
      const b = await read(dark);
      const { width, height } = a;
      let left = width, right = 0, top = height, bottom = 0;
      for (let y = 0; y < height; y += 1) {
        for (let x = 0; x < width; x += 1) {
          const i = (y * width + x) * 4;
          if (a.data[i]! - b.data[i]! < 40) continue;
          left = Math.min(left, x);
          right = Math.max(right, x);
          top = Math.min(top, y);
          bottom = Math.max(bottom, y);
        }
      }
      return { span: right - left, height: bottom - top, short: Math.min(width, height), margin: Math.min(left, top, width - right - 1, height - bottom - 1) };
    }, { light, dark });
    expect(bounds.span).toBeGreaterThan(bounds.short * 0.5);
    expect(bounds.height).toBeGreaterThan(5);
    expect(bounds.margin).toBeGreaterThan(0);
  });
}
