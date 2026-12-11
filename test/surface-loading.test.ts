import assert from "node:assert/strict";
import { afterEach, test, vi } from "vitest";
import { loadTerrain, sampleLevel, type TerrainManifest, type TerrainProgress } from "../src/surface/index.ts";

const base = "https://tiles.test/";
const site = `${base}moon/test-site/`;
const manifest: TerrainManifest = {
  version: 1, body: "moon", site: "test-site", name: { en: "Test site", ja: "テスト地点" },
  lat: 0, lon: 0, radius: 1_737_400, tile: 2, height: { min: 0, range: 65_535 }, ground: 0,
  levels: [{ id: "h5", res: 1, tiles: 6, half: 6 }, { id: "h20", res: 8, tiles: 1, half: 8 }, { id: "far", res: 32, tiles: 1, half: 32 }],
  picture: { levels: [{ id: "a5", res: 1, tiles: 6, half: 6 }, { id: "a20", res: 8, tiles: 1, half: 8 }], credit: "Test picture", sun: { azimuth: 90, elevation: 45, correlation: 1 } },
  horizon: { cells: 2, sectors: 6, from: -10, to: 10, levels: [{ id: "h5", file: "horizon-h5.png" }, { id: "h20", file: "horizon-h20.png" }] },
  credit: "Test heights", accuracy: "Synthetic test fixture",
};

function stubImageDecoding() {
  const bitmap = vi.fn(async (blob: Blob, _options?: ImageBitmapOptions) => ({ code: new Uint8Array(await blob.arrayBuffer())[0]!, close: vi.fn() }));
  vi.stubGlobal("createImageBitmap", bitmap);
  vi.stubGlobal("OffscreenCanvas", class {
    getContext() {
      let code = 0;
      return {
        drawImage: (image: { code: number }) => { code = image.code; },
        getImageData: (_x: number, _y: number, width: number, height: number) => {
          const data = new Uint8ClampedArray(width * height * 4);
          for (let index = 0; index < data.length; index += 4) data.set([code, 0x34, 0, 255], index);
          return { data };
        },
      };
    }
  });
  return bitmap;
}

afterEach(() => vi.unstubAllGlobals());

test("terrain returns the first view, fills the ring from coarser tiles, then replaces it in place", async () => {
  const decode = stubImageDecoding();
  let release!: () => void;
  const outerTiles = new Promise<void>((resolve) => { release = resolve; });
  const progress: TerrainProgress[] = [];
  const changes: string[] = [];
  const requests: string[] = [];
  const controller = new AbortController();
  const get: typeof fetch = async (input, options) => {
    const url = String(input);
    requests.push(url);
    assert.equal(options?.signal, controller.signal);
    if (url === `${site}manifest.json`) return Response.json(manifest);
    // Outer tiles and the far level wait while the first-view assertions inspect the placeholder heights.
    const edge = /\/(?:0|5)\/\d\.(?:webp|png)$|\/\d\/(?:0|5)\.(?:webp|png)$/.test(url);
    const fine = /\/(?:h5|a5)\//.test(url);
    if (fine && edge) await outerTiles;
    return new Response(Uint8Array.of(fine ? 0x56 : 0x12));
  };

  const terrain = await loadTerrain(base.slice(0, -1), "moon", manifest.site, {
    fetch: get, concurrency: 1, signal: controller.signal,
    onProgress: (value) => { progress.push(value); }, onChange: (id) => { changes.push(id); },
  });
  try {
    const fine = terrain.levels[0]!;
    assert.equal(sampleLevel(fine, manifest.height, 0, 0), 0x5634);
    assert.equal(sampleLevel(fine, manifest.height, -5, 5), 0x1234, "the unrequested corner uses the coarse grid");
    assert.equal(terrain.pictures[0]!.data[0], 0x12);
    assert.deepEqual(terrain.horizons[0]!.data.slice(0, 4), Uint8Array.of(0x12, 0x34, 0, 255));
    assert.equal(decode.mock.calls.length, terrain.firstBytes, "each tile in this fixture supplies one byte");
    assert.ok(decode.mock.calls.every(([, options]) => options?.colorSpaceConversion === "none"));
    assert.ok(requests.includes(`${site}ground/a5/1/1.webp`));
    assert.ok(!requests.includes(`${site}terrain/far/0/0.png`), "far terrain comes after the visible levels");
    assert.ok(changes.includes("horizon:h5"));
  } finally {
    release();
  }
  await terrain.complete;
  assert.equal(sampleLevel(terrain.levels[0]!, manifest.height, -5, 5), 0x5634, "fine bytes replace the placeholder");
  assert.equal(terrain.pictures[0]!.data[0], 0x56);
  assert.deepEqual(progress.at(-1), { done: requests.length - 1, total: requests.length - 1, bytes: requests.length - 1, first: terrain.firstBytes });
  assert.equal(requests.at(-1), `${site}terrain/far/0/0.png`);
  assert.ok(changes.includes("horizon:h20"));
});

test("a missing manifest rejects immediately and a later tile failure leaves the first view usable", async () => {
  await assert.rejects(loadTerrain(base, "moon", "missing", { fetch: async () => new Response(null, { status: 404 }) }), /moon\/missing.*404/);

  stubImageDecoding();
  const tiled = { ...manifest, picture: null, horizon: null };
  const get: typeof fetch = async (input) => {
    const url = String(input);
    if (url.endsWith("manifest.json")) return Response.json(tiled);
    if (url.includes("/terrain/far/")) return new Response(null, { status: 503 });
    return new Response(Uint8Array.of(0x12));
  };
  const terrain = await loadTerrain(base, "moon", tiled.site, { fetch: get });
  await assert.rejects(terrain.complete, /tile far\/0\/0: 503/);
  assert.equal(sampleLevel(terrain.levels[0]!, tiled.height, 0, 0), 0x1234);
});
