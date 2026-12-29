import assert from "node:assert/strict";
import { test } from "vitest";
import * as THREE from "three";
import { lineSvg } from "../src/line.ts";
import { createCutaway } from "../src/scene/cutaway.ts";
import { cutOpening, inCutOpening, interiorDepthHeading, interiorLegend, interiorOf } from "../src/interior.ts";
import { stellarExample, STELLAR_EXAMPLES } from "../src/stellar-interiors.ts";
import { stellarReadings } from "../src/stellar-readings.ts";

test("the Sun preset uses the same radii as the Sun body and reports local temperatures", () => {
  const sun = stellarExample("Sun")!;
  assert.equal(stellarExample("sun"), sun);
  assert.equal(sun.interior, interiorOf("sun"));
  assert.deepEqual(stellarReadings(sun, "en").map((row) => row.temperature), [
    "Base about 2 million K", "About 2–7 million K", "Centre about 15 million K",
  ]);
  assert.equal(stellarReadings(sun, "ja")[2]!.temperature, "中心は約1500万 K");
  assert.equal(stellarExample("Custom"), undefined);
});

test("stellar readings pair the outermost layer with the last temperature range and the shallowest depth", () => {
  const massive = stellarExample("mesa-massive-zams")!;
  const sample = { ...massive, layerTemperaturesK: [[1000000, 2000000], [30000, 1000000]] as const };
  const [outer, inner] = stellarReadings(sample, "en");
  assert.equal(outer!.temperature, "30,000–1,000,000 K");
  assert.equal(inner!.temperature, "1,000,000–2,000,000 K");
  assert.match(outer!.below!, /^\(depth 0 km to about /);
  assert.match(stellarReadings(sample, "ja")[0]!.below!, /深さ 0 km/);
  assert.match(stellarReadings(sample, "fr")[0]!.below!, /profondeur de 0 km/);
});

test("the giant's hydrogen shell has two distinct depths", () => {
  const giant = stellarExample("mesa-giant-tip")!;
  const shell = stellarReadings(giant, "en")[3]!;
  assert.equal(shell.below, "(depth about 122,888,000 km to about 122,891,000 km)");
});

test("the saved profiles have a temperature range for every layer after regeneration", () => {
  // The original four profiles predate the extraction of cell temperatures.
  const legacy = process.env.REQUIRE_STELLAR_PROFILES !== "1" && STELLAR_EXAMPLES.length === 4 &&
    STELLAR_EXAMPLES.every((model) => model.layerTemperaturesK === undefined);
  assert.deepEqual(STELLAR_EXAMPLES.map((model) => model.id), [
    "mesa-red-dwarf", ...(legacy ? [] : ["mesa-solar-zams"]), "mesa-giant-tip", "mesa-massive-zams", "mesa-hot-white-dwarf",
  ]);
  for (const model of STELLAR_EXAMPLES) {
    const readings = stellarReadings(model, "en");
    assert.equal(readings.length, model.interior.layers.length);
    if (legacy) {
      assert.ok(readings.every((row) => row.temperature === undefined));
      continue;
    }
    assert.ok(model.layerTemperaturesK, model.id);
    assert.equal(model.layerTemperaturesK.length, readings.length);
    for (const [low, high] of model.layerTemperaturesK) assert.ok(low > 0 && high >= low);
    assert.ok(readings.every((row) => row.temperature?.endsWith(" K")));
  }
});

test("the Earth and Mars use the figures read from NASA, and a body with none is left out", () => {
  const earth = interiorOf("earth");
  assert.ok(earth);
  assert.equal(earth.radiusKm, 6371);
  assert.deepEqual(earth.layers.map((layer) => [layer.id, layer.outerKm, layer.about]), [
    ["inner-core", 1221, true],
    ["outer-core", 3485, false],
    ["mantle", 6341, true],
    ["crust", 6371, false],
  ]);
  const mars = interiorOf("mars");
  assert.ok(mars);
  assert.equal(mars.radiusKm, 3389.5);
  assert.deepEqual(mars.layers.map((layer) => layer.outerKm), [1830, 3389.5]);
  for (const id of ["io", "europa", "ganymede", "titan"]) {
    assert.equal(interiorOf(id), undefined, id);
  }
});

test("the Moon, Mercury, Jupiter and Saturn use their named sources", () => {
  const moon = interiorOf("moon");
  assert.ok(moon);
  assert.equal(moon.radiusKm, 1737.4);
  assert.equal(moon.source.read, "2026-11-26");
  assert.deepEqual(moon.layers.map((layer) => [layer.id, layer.outerKm, layer.about]), [
    ["inner-core", 240, false],
    ["outer-core", 330, false],
    ["mantle", 1697.4, true],
    ["crust", 1737.4, false],
  ]);
  const mercury = interiorOf("mercury");
  assert.ok(mercury);
  assert.equal(mercury.radiusKm, 2439.7);
  assert.deepEqual(mercury.layers.map((layer) => [layer.id, layer.outerKm, layer.about]), [
    ["core", 2074, true],
    ["mantle-crust", 2439.7, false],
  ]);
  const jupiter = interiorOf("jupiter");
  assert.ok(jupiter);
  assert.equal(jupiter.radiusKm, 69911);
  assert.deepEqual(jupiter.layers.map((layer) => [layer.outerKm, layer.about]), [
    [0.41 * 69911, true],
    [0.63 * 69911, true],
    [0.72 * 69911, false],
    [0.83 * 69911, false],
    [69911, false],
  ]);
  const saturn = interiorOf("saturn");
  assert.ok(saturn);
  assert.equal(saturn.radiusKm, 58232);
  assert.deepEqual(saturn.layers.map((layer) => [layer.outerKm, layer.about]), [
    [0.6 * 58232, true],
    [58232, false],
  ]);
  assert.equal(interiorLegend("moon", "en")?.[0]?.depth, "0 km to about 40 km");
  assert.equal(interiorLegend("moon", "ja")?.[0]?.name, "地殻");
  assert.equal(interiorLegend("mercury", "en")?.[0]?.depth, "0 km to about 366 km");
  assert.equal(interiorLegend("mercury", "ja")?.[0]?.name, "マントルと地殻");
  assert.equal(interiorLegend("jupiter", "en")?.length, 5);
  assert.equal(interiorLegend("jupiter", "en")?.[0]?.depth, "0 km to 11,900 km");
  assert.equal(interiorLegend("jupiter", "en")?.[2]?.depth, "19,600 km to about 25,900 km");
  assert.equal(interiorLegend("jupiter", "en")?.[1]?.madeOf, "helium falls as droplets");
  assert.equal(interiorLegend("jupiter", "ja")?.[1]?.madeOf, "ヘリウムが液滴になって沈む");
  assert.equal(interiorLegend("jupiter", "ja")?.[3]?.name, "遷移層");
  assert.equal(interiorLegend("jupiter", "ja")?.[4]?.name, "均質な内層");
  assert.equal(interiorLegend("saturn", "ja")?.[1]?.name, "境界のぼやけた核");
  assert.equal(interiorLegend("saturn", "ja")?.[1]?.madeOf, "氷と岩石が混ざっている");
  assert.equal(interiorLegend("earth", "ja")?.[2]?.madeOf, "鉄とニッケル、液体");
  assert.equal(interiorDepthHeading("en"), "From the surface down");
  assert.equal(interiorDepthHeading("ja"), "表面から下へ");
  assert.equal(interiorDepthHeading("fr"), "De la surface vers le centre");
  assert.equal(interiorLegend("moon", "fr")?.[0]?.name, "Croûte");
  assert.equal(interiorLegend("mercury", "fr")?.[0]?.name, "Manteau et croûte");
  assert.equal(interiorLegend("jupiter", "fr")?.[1]?.madeOf, "l'hélium tombe en gouttelettes");
  assert.equal(interiorLegend("jupiter", "fr")?.[3]?.name, "Transition");
  assert.equal(interiorLegend("saturn", "fr")?.[1]?.name, "Noyau diffus");
  assert.equal(interiorLegend("earth", "fr")?.[2]?.name, "Noyau externe");
  assert.equal(interiorLegend("earth", "fr")?.[2]?.madeOf, "fer et nickel, liquide");
  assert.equal(interiorLegend("earth", "fr")?.[3]?.name, "Noyau interne");
  assert.equal(inCutOpening([0, 0, 1]), true);
  assert.equal(inCutOpening([1, 0, 0]), false);
});

test("the legend lists each layer from the surface, outermost first, in English and Japanese", () => {
  assert.deepEqual(interiorLegend("earth", "en")?.map((row) => [row.name, row.depth, row.madeOf]), [
    ["Crust", "0 km to about 30 km", "rock"],
    ["Mantle", "about 30 km to 2,890 km", "rock"],
    ["Outer core", "2,890 km to about 5,150 km", "iron and nickel, fluid"],
    ["Inner core", "about 5,150 km to 6,370 km", "iron and nickel, solid"],
  ]);
  assert.equal(interiorLegend("earth", "ja")?.[0]?.name, "地殻");
  assert.equal(interiorLegend("earth", "ja")?.[0]?.depth, "0 km から 約30 km");
  assert.deepEqual(interiorLegend("earth", "fr")?.map((row) => [row.name, row.depth, row.madeOf]), [
    ["Croûte", "de 0 km à environ 30 km", "roche"],
    ["Manteau", "d'environ 30 km à 2\u00a0890 km", "roche"],
    ["Noyau externe", "de 2\u00a0890 km à environ 5\u00a0150 km", "fer et nickel, liquide"],
    ["Noyau interne", "d'environ 5\u00a0150 km à 6\u00a0370 km", "fer et nickel, solide"],
  ]);
  assert.deepEqual(interiorLegend("mars", "en")?.map((row) => row.depth), ["0 km to 1,560 km", "1,560 km to 3,390 km"]);
  assert.equal(interiorLegend("titan", "en"), undefined);
});

test("the Venus, ice-giant and solar cutaways use the selected source radii", () => {
  const cases = [
    { id: "venus", radius: 6051.8, layers: [["core", 3500], ["mantle", 6051.8]] },
    { id: "uranus", radius: 25378, layers: [["rock-core", 0.15 * 25378], ["inner-envelope", 0.757 * 25378], ["outer-envelope", 25378]] },
    { id: "neptune", radius: 24650, layers: [["rock-core", 0.15 * 24650], ["inner-envelope", 0.605 * 24650], ["outer-envelope", 24650]] },
    { id: "sun", radius: 695700, layers: [["core", 138000], ["radiative-zone", 0.7127 * 695700], ["convective-zone", 695700]] },
  ] as const;
  for (const { id, radius, layers } of cases) {
    const interior = interiorOf(id);
    assert.ok(interior?.note?.en && interior.note.ja && interior.note.fr, id);
    assert.equal(interior.radiusKm, radius);
    assert.deepEqual(interior.layers.map((layer) => [layer.id, layer.outerKm]), layers);
    assert.ok(interior.layers.slice(0, -1).every((layer) => layer.about), id);
    assert.deepEqual([...lineSvg(id, { cutaway: true }).matchAll(/data-layer="([^"]+)"/g)].map((match) => match[1]), layers.map(([layer]) => layer));
  }
  assert.match(interiorOf("venus")!.note!.en, /3,500 km.+500 km.+2,900–3,450 km/);
  assert.match(interiorOf("uranus")!.note!.en, /U2/);
  assert.match(interiorOf("neptune")!.note!.en, /N2b/);
  assert.deepEqual(interiorLegend("sun", "en")?.map((row) => row.depth), [
    "0 km to about 200,000 km", "about 200,000 km to about 558,000 km", "about 558,000 km to 696,000 km",
  ]);
  assert.deepEqual(interiorLegend("sun", "ja")?.map((row) => row.name), ["対流層", "放射層", "中心核"]);
  assert.deepEqual(interiorLegend("sun", "fr")?.map((row) => row.name), ["Zone convective", "Zone radiative", "Noyau"]);
});

test("the SVG keeps Earth's layers fixed while its flow bands move", () => {
  const earth = lineSvg("earth", { cutaway: true, size: 240 });
  const flowing = lineSvg("earth", { cutaway: true, size: 240, cutawaySeconds: 2 });
  assert.match(earth, /aria-label="Earth cross-section"/);
  assert.notEqual(earth, flowing);
  assert.deepEqual(earth.match(/<path data-layer[^>]+>/g), flowing.match(/<path data-layer[^>]+>/g));
  assert.match(earth, /data-magma/);
  assert.equal(lineSvg("sun", { cutaway: true, cutawaySeconds: 2 }), lineSvg("sun", { cutaway: true }));
  assert.equal(lineSvg("iapetus", { cutaway: true }), lineSvg("iapetus"));
});

test("half and quarter faces share the camera opening and release their resources", () => {
  const earth = interiorOf("earth")!;
  for (const size of ["half", "quarter"] as const) {
    const [centre, halfWidth] = cutOpening(size);
    const sample = (angle: number) => [Math.sin(angle), 0, Math.cos(angle)] as const;
    assert.equal(inCutOpening(sample(centre), size), true);
    assert.equal(inCutOpening(sample(centre + halfWidth + .01), size), false);
    assert.equal(inCutOpening(sample(centre - halfWidth - .01), size), false);
    const cut = createCutaway(THREE, earth, size);
    const shape = cut.faceMesh.geometry;
    const positions = shape.getAttribute("position");
    for (const [j, angle] of [centre + halfWidth, centre - halfWidth].entries()) {
      const equator = j * positions.count / 2 + (earth.layers.length - 1) * 97 * 2 + 97;
      assert.ok(Math.abs(positions.getX(equator) - Math.sin(angle)) < 1e-6);
      assert.ok(Math.abs(positions.getZ(equator) - Math.cos(angle)) < 1e-6);
    }
    cut.setTime(2.5);
    assert.equal(cut.faceMesh.material.uniforms.uTime?.value, 2.5);
    let disposed = 0;
    for (const resource of [shape, cut.faceMesh.material]) resource.addEventListener("dispose", () => { disposed++; });
    cut.dispose();
    assert.equal(disposed, 2);
  }
});
