import assert from "node:assert/strict";
import { describe, it } from "vitest";
import { nameOf, posterSvg } from "../demo/poster-art.ts";
import { arrange, decodePoster, encodePoster, hosts, layouts, start } from "../demo/poster-model.ts";
import { allMoonPoster } from "../src/all-moons.ts";
import { BODIES } from "../src/facts.ts";
import { lineSvg } from "../src/line.ts";
import { catalogueMoonsOf, MOON_CATALOGUE } from "../src/moon-catalogue.ts";
import { moonCountGrid } from "../src/moon-counts.ts";
import { moonDotColumn } from "../src/moon-dots.ts";
import { HERO_ARC } from "../src/moon-pages/hero.ts";
import { MOON_PAGE_WORDS } from "../src/moon-pages/words.ts";

describe("moon posters", () => {
  it("starts with the reference selections and keeps the same picture in the frame", () => {
    const ids = (layout: (typeof layouts)[number]) => start("jupiter", layout).spots.map((s) => s.id);
    assert.deepEqual(ids("edge"), ["jupiter", ...HERO_ARC.jupiter]);
    assert.deepEqual(ids("table"), allMoonPoster().flatMap((row) => [row.id, ...row.shown.map((m) => m.id)]));
    assert.deepEqual(ids("counts"), moonCountGrid().map((row) => row.id));
    assert.deepEqual(ids("dots"), ["jupiter", ...moonDotColumn("jupiter").map((m) => m.id)]);
    assert.deepEqual(ids("distance"), ["jupiter", ...catalogueMoonsOf("jupiter").map((m) => m.id)]);
    for (const layout of layouts) {
      const p = start("jupiter", layout);
      assert.deepEqual(decodePoster(encodePoster(p)), p, layout);
      assert.equal(new Set(ids(layout)).size, p.spots.length, layout);
    }
  });

  it("keeps each moon with its parent in the frame after arranging the table by distance", () => {
    const table = start("jupiter", "table");
    const ids = table.spots.map((s) => s.id);
    const list = arrange({ ...table, layout: "distance" }, ids);
    assert.deepEqual(list.spots.map((s) => s.id), ids);
    assert.deepEqual(decodePoster(encodePoster(list)), list);
  });

  it("includes every catalogue moon, even on worlds with more than 40", () => {
    const seen = new Set<string>();
    for (const host of hosts) {
      const poster = start(host, "grid");
      const ids = poster.spots.map((s) => s.id);
      assert.deepEqual(ids, [host, ...catalogueMoonsOf(host).map((moon) => moon.id)]);
      for (const id of ids) seen.add(id);
      assert.deepEqual(decodePoster(encodePoster(poster)), poster);
    }
    for (const moon of MOON_CATALOGUE) assert.ok(seen.has(moon.id), moon.id);
  });

  it("keeps the true radius ratio in each arrangement and never draws a moon under it", () => {
    for (const layout of ["row", "arc", "grid", "distance", "edge"] as const) {
      const p = start("earth", layout);
      const [earth, moon] = arrange({ ...p, trueSize: true }, ["earth", "moon"]).spots;
      const ratio = BODIES.moon.radiusKm / BODIES.earth.radiusKm;
      assert.ok(Math.abs(moon.r / earth.r - ratio) < 1e-10, layout);
      assert.ok(p.spots[1].r / p.spots[0].r >= ratio - 1e-10, layout);
    }
  });

  it("uses the body table for true sizes missing from the catalogue", () => {
    for (const host of ["orcus", "haumea", "eris"] as const) {
      const grid = start(host, "grid");
      const [world, ...satellites] = arrange({ ...grid, trueSize: true }, grid.spots.map((s) => s.id)).spots;
      for (const moon of satellites) {
        const facts = BODIES[moon.id as keyof typeof BODIES];
        assert.ok(Math.abs(moon.r / world.r - facts.radiusKm / BODIES[host].radiusKm) < 1e-10, moon.id);
      }
    }
  });

  it("fits Haumea's long axis inside its drawing", () => {
    const svg = posterSvg(start("haumea", "grid"), "en");
    assert.ok(svg.includes(lineSvg("haumea", { lang: "en", size: 320 })));
  });

  it("keeps names at their own shape, and makes only the crowded ones smaller", () => {
    const few = posterSvg(start("jupiter", "edge"), "en");
    for (const name of ["Callisto", "Ganymede", "Europa", "Io"]) assert.match(few, new RegExp(`font-size="24">${name}</text>`));
    const many = posterSvg(start("saturn", "grid"), "en");
    assert.ok(!many.includes("textLength"));
    const sizes = [...many.matchAll(/font-size="([\d.]+)">S\//g)].map((m) => Number(m[1]));
    assert.ok(sizes.length > 100 && Math.min(...sizes) > 6 && Math.max(...sizes) < 12);
  });

  it("moves the distance label to the left at the right edge", () => {
    const p = start("earth", "distance");
    const moon = p.spots[1];
    moon.x = 1600;
    const svg = posterSvg(p, "en");
    assert.ok(svg.includes(`x="${-moon.r - 8}" y="8" text-anchor="end" font-size="24">Moon · `));
  });

  it("shows estimated rocks and the key in both languages even with names off", () => {
    const p = arrange({ ...start("jupiter", "edge"), labels: false, bg: "transparent" }, ["jupiter", "io", "himalia"]);
    for (const lang of ["en", "ja"] as const) {
      const svg = posterSvg(p, lang);
      assert.ok(svg.includes('id="rock-himalia"'));
      assert.ok(svg.includes('id="wk-io-clip"'));
      assert.ok(svg.includes(">*</text>"));
      assert.ok(svg.includes(MOON_PAGE_WORDS[lang].hero_estimated));
      assert.ok(!svg.includes(`>${nameOf("io", lang)}</text>`));
      assert.ok(!svg.includes("<rect width="));
      assert.ok(!svg.includes("data-body="));
      assert.ok(posterSvg(p, lang, true).includes('data-body="himalia"'));
    }
  });

  it("projects the same orbits from three directions", () => {
    const views = (["above", "tilted", "side"] as const).map((layout) => start("neptune", layout));
    const positions = views.map((view) => view.spots.find((s) => s.id === "triton")!.y);
    assert.equal(new Set(positions).size, 3);
    for (const view of views) assert.ok(posterSvg(view, "en").includes("<polygon "));
  });

  it("keeps manual edits and discards unknown, misplaced and repeated entries", () => {
    const query = new URLSearchParams({
      poster: "grid", host: "earth", bg: "gradient", names: "0",
      places: "earth:50:60:77,moon:9:8:7,moon:20:20:3,io:0:0:5,mars:0:Infinity:10,bad:0:1:4",
    });
    const p = decodePoster(query);
    assert.deepEqual(p.spots, [{ id: "earth", x: 50, y: 60, r: 77 }, { id: "moon", x: 9, y: 8, r: 7 }]);
    assert.deepEqual(decodePoster(encodePoster(p)), p);
    assert.equal(p.labels, false);
    assert.equal(p.bg, "gradient");
  });
});
