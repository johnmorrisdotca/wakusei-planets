import assert from "node:assert/strict";
import { test } from "vitest";
import * as THREE from "three";
import { BODIES } from "../src/index.ts";
import { nameClearYaw, nameLabelKey, nameLabelLook, nameLabelText, nameTone, nameWindow, readNameLabel } from "../src/scene/name-label.ts";
import { createPainter } from "../src/scene/painter.ts";

/** An element as `readNameLabel` reads one: its attributes in a map. */
const elementWith = (attributes: Record<string, string>) => ({
  getAttribute: (name: string): string | null => (name in attributes ? attributes[name]! : null),
  hasAttribute: (name: string): boolean => name in attributes,
});

test("the text is the body's English name in capitals, or its Japanese name as it is", () => {
  assert.equal(nameLabelText(BODIES.earth.name), "EARTH");
  assert.equal(nameLabelText(BODIES.earth.name, "en"), "EARTH");
  assert.equal(nameLabelText(BODIES.earth.name, "ja"), "地球");
  assert.equal(nameLabelText(BODIES.makemake.name), "MAKEMAKE");
  assert.equal(nameLabelText(BODIES.halley.name, "ja"), BODIES.halley.name.ja);
});

test("in French the text is the French name in capitals, with its accents", () => {
  assert.equal(nameLabelText(BODIES.earth.name, "fr"), "TERRE");
  assert.equal(nameLabelText(BODIES.mercury.name, "fr"), BODIES.mercury.name.fr.toLocaleUpperCase("fr-CA"));
  assert.equal(nameLabelText({ en: "Ceres", ja: "ケレス", fr: "Cérès" }, "fr"), "CÉRÈS");
  assert.equal(nameLabelText({ en: "Io", ja: "イオ" }, "fr"), "IO", "no French name: the English one");
});

test("the family's attributes: body-label alone is the look with the defaults, and the six beside it fill the options; anything that is not a look is no label", () => {
  assert.equal(readNameLabel(elementWith({})), null);
  assert.equal(readNameLabel(elementWith({ "body-label": "" })), null);
  assert.equal(readNameLabel(elementWith({ "body-label": "bold" })), null);
  assert.deepEqual(readNameLabel(elementWith({ "body-label": "painted" })), { look: "painted" });
  assert.deepEqual(
    readNameLabel(elementWith({ "body-label": "etched", "body-label-strength": "0.8", "body-label-repeat": "both", "body-label-latitude": "-55", "body-label-facing": "", "body-label-font": "Orbitron", "body-label-fallback-font": "Noto Sans JP" })),
    { look: "etched", strength: 0.8, repeat: "both", latitude: -55, facing: true, font: "Orbitron", fallbackFont: "Noto Sans JP" },
  );
  // a strength is kept within 0 to 1; a repeat that is not one of the three, or a number that is not one, is left out; `body-label-facing="off"` is not facing
  assert.deepEqual(readNameLabel(elementWith({ "body-label": "outline", "body-label-strength": "7", "body-label-repeat": "twice", "body-label-latitude": "north", "body-label-facing": "off", "body-label-font": " " })), { look: "outline", strength: 1 });
});

test("the key changes with the text and with every setting, and reads the same for the defaults written out or left out", () => {
  const plain = nameLabelKey("EARTH", { look: "painted" });
  assert.equal(nameLabelKey("EARTH", { look: "painted", strength: 0.5, repeat: "once", latitude: 0, facing: false, font: "Microma JP" }), plain);
  assert.notEqual(nameLabelKey("地球", { look: "painted" }), plain);
  assert.notEqual(nameLabelKey("EARTH", { look: "etched" }), plain);
  assert.notEqual(nameLabelKey("EARTH", { look: "painted", repeat: "both" }), plain);
  assert.notEqual(nameLabelKey("EARTH", { look: "painted", latitude: 55 }), plain);
  assert.notEqual(nameLabelKey("EARTH", { look: "painted", facing: true }), plain);
  assert.notEqual(nameLabelKey("EARTH", { look: "painted", strength: 1 }), plain);
  assert.equal(nameLabelKey("EARTH", null), "");
});

test("the painter takes a label, says what it would write, and lets it go: in Node, with no canvas, nothing is added to the body and nothing throws", () => {
  const painter = createPainter({ textureBase: "/none/", farBase: "/none/" });
  const mars = painter.make(THREE, "Mars", { look: "realistic", label: { look: "painted", lang: "ja" } });
  const mesh = mars.object.children[0] as THREE.Mesh;
  assert.equal(mars.label?.text, "火星");
  assert.equal(mars.label?.shown, false);
  assert.equal(mesh.children.length, 1, "the label's group is a child of the turning mesh");
  mars.update({ toSun: [0, 0, 1], ms: Date.UTC(2026, 10, 2), radiusPx: 80 });
  mars.setLabel({ look: "etched", text: "RED" });
  assert.equal(mars.label?.text, "RED");
  mars.setLabel(null);
  assert.equal(mars.label, null);
  assert.equal(mesh.children.length, 0);
  const sun = painter.make(THREE, "Sun", { label: { look: "painted" } });
  assert.equal(sun.label?.text, "SUN");
  sun.dispose();
  mars.dispose();
});

test("the tone of the letters comes from the body's own colour: dark on Venus, Saturn, Uranus, the Sun and the ice moons, pale on Mars, the Moon, the Earth and Neptune (MODULES-983)", () => {
  for (const id of ["venus", "saturn", "uranus", "sun", "io", "europa", "enceladus", "tethys", "dione", "rhea"] as const) assert.equal(nameTone(BODIES[id].colour), "dark", id);
  for (const id of ["mars", "moon", "earth", "neptune", "jupiter", "pluto", "ganymede", "callisto", "mercury", "ceres"] as const) assert.equal(nameTone(BODIES[id].colour), "light", id);
  // dark letters are the burned look and pale ones the painted look; the outline has one tone; a forced tone wins over the body's
  assert.equal(nameLabelLook({ look: "painted" }, BODIES.uranus.colour), "burned");
  // auto changes only `painted`: a look the page names is drawn as asked
  assert.equal(nameLabelLook({ look: "etched" }, BODIES.uranus.colour), "etched");
  assert.equal(nameLabelLook({ look: "painted" }, BODIES.mars.colour), "painted");
  assert.equal(nameLabelLook({ look: "burned" }, BODIES.mars.colour), "burned");
  assert.equal(nameLabelLook({ look: "painted", tone: "auto" }, BODIES.mars.colour), "painted");
  assert.equal(nameLabelLook({ look: "burned", tone: "light" }, BODIES.mars.colour), "painted");
  assert.equal(nameLabelLook({ look: "etched", tone: "dark" }, BODIES.mars.colour), "burned");
  assert.equal(nameLabelLook({ look: "burned" }, BODIES.uranus.colour), "burned");
  assert.equal(nameLabelLook({ look: "outline" }, BODIES.uranus.colour), "outline");
  assert.equal(nameLabelLook({ look: "painted", tone: "light" }, BODIES.uranus.colour), "painted");
  assert.equal(nameLabelLook({ look: "painted", tone: "dark" }, BODIES.mars.colour), "burned");
  assert.equal(nameLabelLook({ look: "painted", tone: "auto" }, BODIES.venus.colour), "burned");
  // with no colour to go by, auto leaves the look as it is
  assert.equal(nameLabelLook({ look: "painted" }), "painted");
});

test("a name already on the front is left where the body put it, and one running off the limb is slid until its letters clear the edge", () => {
  const band = { latitude: 0, height: 14 };
  const narrow = [{ centre: 0, width: 30 }];
  assert.equal(nameClearYaw(1, 0, 0, band.latitude, band.height, narrow), 0);
  // the camera is 80 degrees east of a wide name, so the trailing letters are past the limb
  const camera = Math.PI / 180 * 80;
  const yaw = nameClearYaw(Math.cos(camera), 0, -Math.sin(camera), band.latitude, band.height, [{ centre: 0, width: 70 }]);
  assert.ok(yaw > 0.2 && yaw < camera, `slid ${yaw} toward the camera, not all the way`);
  // two copies: the one already facing the camera stays, even when the other is on the far side
  assert.equal(nameClearYaw(-1, 0, 0, band.latitude, band.height, [{ centre: 0, width: 30 }, { centre: 180, width: 30 }]), 0);
  assert.equal(nameClearYaw(0, 0, 0, band.latitude, band.height, narrow), 0);
});

const north = { x: 0, y: 1 };
const front = { x: 1, y: 0, z: 0 };

test("the whole name fits on the disc even when the camera looks down from the opposite pole", () => {
  for (const latitude of [-55, 55]) {
    const layout = { latitude, height: 9, stretch: 1 / Math.cos(latitude * Math.PI / 180), spans: [{ centre: 0, width: 64 }] };
    const eye = { x: 0, y: -Math.sign(latitude), z: 0 };
    const strip = nameWindow(layout, eye, 0, 100, { x: 0, y: 0 });
    assert.equal(strip.centre, 0.5);
    assert.ok(strip.textureWidth > 64 * Math.PI / 180);
    assert.ok(Math.abs(strip.width * layout.stretch - strip.textureWidth) < 1e-10);
    assert.ok(Math.hypot(Math.abs(strip.x) + strip.width / 2, Math.abs(strip.y) + strip.height / 2) <= 0.961);
  }
});

test("at the smallest visible radius the enlarged strip keeps all four corners inside the disc", () => {
  const layout = { latitude: 0, height: 14, stretch: 1, spans: [{ centre: 0, width: 64 }] };
  const strip = nameWindow(layout, front, 0, 24, north);
  assert.ok(strip.height > 14 * 1.4 * Math.PI / 180);
  assert.ok(Math.hypot(strip.width, strip.height) <= 1.92 + 1e-10);
  assert.equal(strip.textureWidth, nameWindow(layout, front, 0, 100, north).textureWidth);
});

test("a northern name follows the pole when the picture rolls", () => {
  const layout = { latitude: 55, height: 9, stretch: 1 / Math.cos(55 * Math.PI / 180), spans: [{ centre: 0, width: 64 }] };
  const up = nameWindow(layout, front, 0, 100, north);
  const down = nameWindow(layout, front, 0, 100, { x: 0, y: -1 });
  const right = nameWindow(layout, front, 0, 100, { x: 1, y: 0 });
  assert.ok(up.y > 0);
  assert.equal(down.y, -up.y);
  assert.ok(right.x > 0);
  assert.equal(right.y, 0);
});

test("the strip takes the whole word across the seam and stops between copies when repeated", () => {
  const spans = Array.from({ length: 12 }, (_, i) => ({ centre: i * 30, width: 10 }));
  for (const z of [-0.01, 0.01]) {
    const eye = { x: -1, y: 0, z };
    const both = nameWindow({ latitude: 0, height: 14, stretch: 1, spans: [{ centre: 0, width: 30 }, { centre: 180, width: 30 }] }, eye, 0, 100, north);
    assert.equal(both.centre, z < 0 ? 1 : 0);
    assert.ok(both.width > 30 * Math.PI / 180 && both.width < Math.PI);
    const around = nameWindow({ latitude: 0, height: 9, stretch: 1, spans }, eye, 0, 100, north);
    assert.equal(around.centre, both.centre);
    assert.ok(around.width > 70 * Math.PI / 180 && around.width < 90 * Math.PI / 180);
    assert.ok(Math.hypot(around.width / 2, around.height / 2) <= 0.96);
  }
});

test("body-label-tone is read as auto, light or dark, and anything else is left out; the key changes with it", () => {
  assert.deepEqual(readNameLabel(elementWith({ "body-label": "painted", "body-label-tone": "dark" })), { look: "painted", tone: "dark" });
  assert.deepEqual(readNameLabel(elementWith({ "body-label": "painted", "body-label-tone": "light" })), { look: "painted", tone: "light" });
  assert.deepEqual(readNameLabel(elementWith({ "body-label": "painted", "body-label-tone": "auto" })), { look: "painted", tone: "auto" });
  assert.deepEqual(readNameLabel(elementWith({ "body-label": "painted", "body-label-tone": "grey" })), { look: "painted" });
  assert.equal(nameLabelKey("EARTH", { look: "painted", tone: "auto" }), nameLabelKey("EARTH", { look: "painted" }));
  assert.notEqual(nameLabelKey("EARTH", { look: "painted", tone: "dark" }), nameLabelKey("EARTH", { look: "painted" }));
});
