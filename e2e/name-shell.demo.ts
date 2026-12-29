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
    test.setTimeout(240_000);
    await page.goto(`/wakusei-planets/?body=${id}&lang=en&look=realistic&sky=real&t=2026-12-04T17:00Z&play=off`);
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
      const before = await main.evaluate((el, value) => {
        const draws = Reflect.get(el, "stats").renderer.draws;
        el.setAttribute("body-label-tone", value);
        return draws;
      }, tone);
      const look = tone === "light" ? "painted" : "burned";
      await expect.poll(() => main.evaluate((el, expected) => {
        const { label, renderer } = Reflect.get(el, "stats");
        return label?.shown && label.look === expected.look && renderer.draws > expected.before;
      }, { before, look }), { timeout: 60_000 }).toBe(true);
      const png = await main.screenshot({ scale: "css" });
      await info.attach(`${id}-${tone}`, { body: png, contentType: "image/png" });
      return png.toString("base64");
    };
    const light = await shot("light");
    const dark = await shot("dark");
    const word = id.toUpperCase();
    const bounds = await page.evaluate(async ({ light, dark, word }) => {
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
      const ink = (x: number, y: number) => {
        const i = (y * width + x) * 4;
        return a.data[i]! - b.data[i]! >= 24;
      };
      let left = width, right = 0, top = height, bottom = 0;
      for (let y = 0; y < height; y += 1) {
        for (let x = 0; x < width; x += 1) {
          if (!ink(x, y)) continue;
          left = Math.min(left, x);
          right = Math.max(right, x);
          top = Math.min(top, y);
          bottom = Math.max(bottom, y);
        }
      }
      const span = right - left + 1;
      const rows = bottom - top + 1;
      const margin = Math.min(left, top, width - right - 1, height - bottom - 1);
      if (span <= 0 || rows <= 0) return { span, rows, margin, letters: [], aspect: 0 };

      // Draw the full word independently, then compare the ink in each letter's share of the picture.
      const ctx = new OffscreenCanvas(span, rows).getContext("2d")!;
      ctx.font = '100px "Microma JP", system-ui, sans-serif';
      const box = ctx.measureText(word);
      const sx = span / (box.actualBoundingBoxLeft + box.actualBoundingBoxRight);
      const sy = rows / (box.actualBoundingBoxAscent + box.actualBoundingBoxDescent);
      ctx.scale(sx, sy);
      ctx.fillText(word, box.actualBoundingBoxLeft, box.actualBoundingBoxAscent);
      const mask = ctx.getImageData(0, 0, span, rows).data;
      let start = 0;
      const letters = Array.from(word, (letter, index) => {
        const end = index === word.length - 1 ? span : Math.round((box.actualBoundingBoxLeft + ctx.measureText(word.slice(0, index + 1)).width) * sx);
        let expected = 0, found = 0;
        for (let y = 0; y < rows; y += 1) {
          for (let x = start; x < end; x += 1) {
            if (mask[(y * span + x) * 4 + 3]! < 128) continue;
            expected += 1;
            // Allow a pixel for rounding and the different edges of the two drawings.
            const px = left + x, py = top + y;
            if (ink(px, py) || ink(px - 1, py) || ink(px + 1, py) || ink(px, py - 1) || ink(px, py + 1)) found += 1;
          }
        }
        start = end;
        return { letter, coverage: found / Math.max(1, expected) };
      });
      return { span, rows, margin, letters, aspect: sx / sy };
    }, { light, dark, word });
    expect(bounds.span).toBeGreaterThan(0);
    expect(bounds.rows).toBeGreaterThan(5);
    expect(bounds.margin).toBeGreaterThan(0);
    expect(bounds.aspect).toBeGreaterThan(0.85);
    expect(bounds.aspect).toBeLessThan(1.15);
    expect(bounds.letters).toHaveLength(word.length);
    for (const { letter, coverage } of bounds.letters) expect(coverage, `${word}: ${letter}`).toBeGreaterThan(0.7);
  });
}
