import assert from "node:assert/strict";
import { Camera, DirectionalLight, Matrix4, Mesh, Scene } from "three";
import { afterEach, beforeEach, test, vi } from "vitest";
import { startDrive } from "../src/surface/index.ts";
import { loadVehicleModel } from "../src/surface/model.ts";

function roverUrl(withWheels: boolean) {
  const triangle = new Float32Array([-0.2, -0.25, 0, 0.2, 0.25, 0, -0.2, 0.25, 0]);
  const vertices = Buffer.from(triangle.buffer).toString("base64");
  const wheels = [
    { name: "wheel-fl", translation: [1, 0.25, 1.5], mesh: 0 },
    { name: "wheel-fr", translation: [-1, 0.25, 1.5], mesh: 0 },
    { name: "wheel-rl", translation: [1, 0.25, -1.5], mesh: 0 },
    { name: "wheel-rr", translation: [-1, 0.25, -1.5], mesh: 0 },
  ];
  const nodes = [
    ...(withWheels ? wheels : wheels.slice(0, 3)),
    { name: "steer-fl" }, { name: "steer-rr" }, { name: "eye", translation: [0.5, 2, 0] },
  ];
  const gltf = {
    asset: { version: "2.0" }, scene: 0, scenes: [{ nodes: nodes.map((_, index) => index) }], nodes,
    meshes: [{ primitives: [{ attributes: { POSITION: 0 } }] }],
    buffers: [{ byteLength: triangle.byteLength, uri: `data:application/octet-stream;base64,${vertices}` }],
    bufferViews: [{ buffer: 0, byteLength: triangle.byteLength }],
    accessors: [{ bufferView: 0, componentType: 5126, count: 3, type: "VEC3", min: [-0.2, -0.25, 0], max: [0.2, 0.25, 0] }],
  };
  return `data:model/gltf+json;base64,${Buffer.from(JSON.stringify(gltf)).toString("base64")}`;
}

beforeEach(() => vi.stubGlobal("ProgressEvent", Event));
afterEach(() => vi.unstubAllGlobals());

test("the rover loader reads the model's four wheels and renders with the ground's camera", async () => {
  const model = await loadVehicleModel(roverUrl(true));
  assert.equal(model.rig.wheelbase, 3);
  assert.equal(model.rig.track, 2);
  assert.equal(model.rig.wheelRadius, 0.25);
  assert.deepEqual(model.rig.seat, [-0.5, 2, 0]);
  assert.equal(model.shadowClouds.length, 4);

  const state = { ...startDrive(10, 20, 0, 0), steer: 0.3, spin: [1, 2, 3, 4] as const };
  model.place(state, [0, 1, 0], 0.5);
  assert.equal(model.angles["wheel-rr"], 4);
  assert.equal(model.angles["steer-fl"], -0.3);
  assert.equal(model.angles["steer-rr"], 0.3);

  const projection = new Matrix4().makeScale(2, 3, 4);
  const disposed = vi.fn();
  const renderer = {
    autoClear: true,
    render(scene: unknown, camera: unknown) {
      assert.equal(this.autoClear, false, "the model draws over the ground already in the frame");
      assert.ok(scene instanceof Scene && camera instanceof Camera);
      assert.deepEqual(camera.projectionMatrix.elements, projection.elements);
      const sun = scene.children.find((child) => child instanceof DirectionalLight);
      assert.equal(sun?.intensity, 1.5);
      const wheel = scene.getObjectByName("wheel-fl");
      assert.ok(wheel instanceof Mesh);
      assert.equal(wheel.matrixWorld.elements[12], 9, "the left wheel is west of a north-facing rover");
      assert.equal(wheel.matrixWorld.elements[14], -21.5);
      wheel.geometry.addEventListener("dispose", disposed);
    },
  };
  model.render(renderer, new Float32Array(projection.elements));
  assert.equal(renderer.autoClear, true);
  assert.equal(model.renders, 1);
  model.dispose();
  assert.ok(disposed.mock.calls.length > 0);
});

test("the rover loader rejects a missing corner wheel and honors a cancelled request", async () => {
  await assert.rejects(loadVehicleModel(roverUrl(false)), /no wheel-fl, wheel-fr, wheel-rl and wheel-rr nodes/);
  await assert.rejects(loadVehicleModel(roverUrl(true), { signal: AbortSignal.abort() }), { name: "AbortError" });
});
