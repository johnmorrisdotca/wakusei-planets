// Jupiter's map is a true equirectangular one: the Great Red Spot, the reddest oval in the south, sits at its real latitude. Chromium decodes the webp.
import { readFileSync } from "node:fs";
import "./load.ts";
import { expect, test } from "@playwright/test";

test("the Great Red Spot is at 18 to 26 south and 40 to 52 west on the 512 map", async ({ page }, info) => {
  test.skip(info.project.name !== "chromium-desk", "the file is the same in every browser");
  const spot = await page.evaluate(async (url) => {
    const image = new Image();
    image.src = url;
    await image.decode();
    const { width, height } = image;
    const context = new OffscreenCanvas(width, height).getContext("2d")!;
    context.drawImage(image, 0, 0);
    const { data } = context.getImageData(0, 0, width, height);
    // how much redder each pixel is than the middle of its row, so a red band does not count
    const red = Array.from({ length: height }, (_, y) => {
      const row = Array.from({ length: width }, (_, x) => data[(y * width + x) * 4]! - data[(y * width + x) * 4 + 2]!);
      const middle = [...row].sort((a, b) => a - b)[width >> 1]!;
      return row.map((value) => value - middle);
    });
    let best = { sum: -Infinity, x: 0, y: 0 };
    for (let y = height / 2; y < (height * 5) / 6; y++)
      for (let x = 0; x < width; x++) {
        let sum = 0;
        for (let j = -4; j <= 4; j++) for (let i = -7; i <= 7; i++) sum += red[Math.floor(y) + j]![(x + i + width) % width]!;
        if (sum > best.sum) best = { sum, x, y: Math.floor(y) };
      }
    return { south: ((best.y + 0.5) / height) * 180 - 90, west: 180 - ((best.x + 0.5) / width) * 360 };
  }, `data:image/webp;base64,${readFileSync("textures/jupiter-512.webp").toString("base64")}`);
  expect(spot.south).toBeGreaterThanOrEqual(18);
  expect(spot.south).toBeLessThanOrEqual(26);
  expect(spot.west).toBeGreaterThanOrEqual(40);
  expect(spot.west).toBeLessThanOrEqual(52);
});
