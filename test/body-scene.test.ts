import assert from "node:assert/strict";
import { createAssetCache } from "@johnmorrisdotca/kazoku-ui/renderer";
import * as THREE from "three";
import { test, vi } from "vitest";
import "../src/bodies/mars.ts";
import "../src/bodies/saturn.ts";
import "../src/bodies/sun.ts";
import type { BodyId } from "../src/facts.ts";
import { interiorOf } from "../src/interior.ts";
import { portrait } from "../src/pose.ts";
import { createBodyItem, type BodyItemOptions, type BodyScene, type SceneState, type ThreeParts } from "../src/scene/body.ts";

async function bodyScene(id: BodyId, options: Partial<BodyItemOptions> = {}, three: ThreeParts = THREE) {
  const state: SceneState = { pose: portrait(id), extent: 4, zoom: 1, panX: 0, panY: 0 };
  const item = createBodyItem({
    id, look: "realistic", key: id, state: () => state,
    textureBase: () => "/maps/", farBase: () => "/sharp/", wantedWidth: () => 512, redraw: () => undefined,
    ...options,
  });
  const cache = createAssetCache({ lingerMs: 0 });
  const assets = cache.scope();
  const view = await item.build({ three, assets, width: 320, height: 240 }) as BodyScene;
  const release = () => { view.dispose?.(); assets.release(); };
  return { view, state, cache, release, scene: view.scene as THREE.Scene, camera: view.camera as THREE.OrthographicCamera };
}

test("the painter keeps the loaded map, requests one sharper map at a time and frees a late map", async () => {
  const asked: string[] = [];
  let requested!: (ready: (texture: THREE.Texture) => void) => void;
  const pending = new Promise<(texture: THREE.Texture) => void>((resolve) => { requested = resolve; });
  class Loader {
    setCrossOrigin(): void { /* Test image source. */ }
    load(url: string, ready: (texture: THREE.Texture) => void): void {
      asked.push(url);
      if (url.startsWith("/sharp/")) requested(ready);
      else ready(new THREE.Texture());
    }
  }
  let wanted = 512;
  const redraw = vi.fn();
  const report = vi.fn();
  const three = { ...THREE, TextureLoader: Loader } as unknown as ThreeParts;
  const { view, state, release, cache } = await bodyScene("mars", { look: "painted", wantedWidth: () => wanted, redraw, report }, three);
  assert.deepEqual(asked, ["/maps/mars-512.webp"]);
  assert.equal(view.textureWidth, 512);
  wanted = 1024;
  view.apply({ ...state, zoom: 2 });
  await vi.waitFor(() => assert.equal(view.textureWidth, 1024));
  assert.deepEqual(report.mock.lastCall, [{ painted: true, width: 1024 }]);

  wanted = 2048;
  view.apply({ ...state, zoom: 4 });
  view.apply({ ...state, zoom: 6 });
  assert.deepEqual(asked, ["/maps/mars-512.webp", "/maps/mars-1024.webp", "/sharp/mars-2048.webp"]);
  assert.equal(view.textureWidth, 1024, "the previous map stays visible while the high-resolution one loads");
  release();
  assert.equal(cache.stats().entries, 0);
  const late = new THREE.Texture();
  const disposed = vi.fn();
  late.addEventListener("dispose", disposed);
  (await pending)(late);
  await vi.waitFor(() => assert.equal(disposed.mock.calls.length, 1));
  assert.equal(redraw.mock.calls.length, 1, "only the installed map schedules a redraw");
});

test("a failed surface map falls back to the shader without retrying each draw", async () => {
  const failed = vi.fn();
  class Loader {
    setCrossOrigin(): void { /* Test image source. */ }
    load(_url: string, _ok: unknown, _progress: unknown, reject: (error: Event) => void): void {
      failed();
      reject(new Event("error"));
    }
  }
  const report = vi.fn();
  const three = { ...THREE, TextureLoader: Loader } as unknown as ThreeParts;
  const { view, state, release } = await bodyScene("mars", { look: "painted", wantedWidth: () => 2048, report }, three);
  try {
    view.apply({ ...state, zoom: 3, sky: true });
    assert.equal(view.painted, false);
    assert.equal(view.textureWidth, 0);
    assert.deepEqual(report.mock.calls, [[{ painted: false, width: 0, failed: true }]]);
    assert.equal(failed.mock.calls.length, 1);
  } finally {
    release();
  }
});

test("the ringed view resizes its camera and removes orbit geometry when the moon leaves the view", async () => {
  const { view, state, scene, camera, release } = await bodyScene("saturn");
  try {
    assert.equal(scene.children.filter((object) => object.renderOrder > 0).length, 2, "the front and back halves of the ring are drawn separately");
    const moon = { id: "titan", x: 2, y: 0, z: 0, orbit: new Float32Array([1, 0, 0, 0, 1, 0]) } as const;
    view.apply({ ...state, moons: [moon], orbitColour: "#aabbcc" });
    const orbit = scene.children.find((object) => object instanceof THREE.Line);
    assert.ok(orbit);
    const disposed = vi.fn();
    orbit.geometry.addEventListener("dispose", disposed);
    assert.equal(orbit.material.color.getHexString(), "aabbcc");
    view.resize?.(240, 480);
    assert.equal(camera.top - camera.bottom, 2 * (camera.right - camera.left));
    view.apply({ ...state, moons: [] });
    assert.ok(!scene.children.includes(orbit));
    assert.equal(disposed.mock.calls.length, 1);
    assert.equal(view.update?.(1 / 30, 1000), false, "the renderer can rest when its state is stable");
  } finally {
    release();
  }
});

test("the classic Sun cutaway frees its own layers when the view closes", async () => {
  const onShells = vi.fn();
  const { scene, release, cache } = await bodyScene("sun", { cutaway: true, onShells });
  const cutaway = scene.children.find((child) => child instanceof THREE.Group);
  assert.ok(cutaway);
  assert.equal(cutaway.children.length, interiorOf("sun")?.layers.length);
  assert.deepEqual(onShells.mock.lastCall, [cutaway.children.length]);
  const disposed = vi.fn();
  cutaway.children.forEach((shell) => (shell as THREE.Mesh).geometry.addEventListener("dispose", disposed));
  release();
  assert.equal(disposed.mock.calls.length, cutaway.children.length);
  assert.equal(cache.stats().refs, 0);
});
