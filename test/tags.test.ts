import assert from "node:assert/strict";
import { test } from "vitest";
import { ASTEROIDS, findAsteroid, findAsteroids } from "../src/asteroids.ts";
import { findComet, findComets, listComets } from "../src/comets.ts";
import { BODIES, BODY_IDS, TAGS, type WakuseiTag } from "../src/index.ts";
import { findLandingSites, LANDING_SITES } from "../src/landing-sites.ts";
import { findCatalogueMoon, findCatalogueMoons, MOON_CATALOGUE, moonCatalogueFacets } from "../src/moon-catalogue.ts";
import { findBodies, findBody } from "../src/space/index.ts";
import { findSpacecraft, SPACECRAFT } from "../src/spacecraft.ts";

test("catalogue tags are translated, inherited, used and sorted", () => {
  const vocabulary: readonly WakuseiTag[] = TAGS;
  const byId = new Map(vocabulary.map((tag) => [tag.id, tag]));
  assert.equal(byId.size, TAGS.length);
  for (const tag of vocabulary) {
    assert.match(tag.id, /^[a-z]+(?:-[a-z]+)*$/);
    assert.match(tag.reading, /^[\p{Script=Hiragana}]+$/u);
    for (const lang of ["en", "ja", "fr"] as const) {
      assert.ok(tag[lang].trim(), `${tag.id}: no ${lang} label`);
      assert.ok(tag.search[lang].length > 0 && tag.search[lang].every((word) => word.trim()));
    }
    const seen = new Set([tag.id]);
    for (let parent = tag.parent; parent !== undefined; parent = byId.get(parent)?.parent) {
      assert.ok(byId.has(parent), parent);
      assert.ok(!seen.has(parent), `Parent cycle at ${parent}`);
      seen.add(parent);
    }
  }

  const used = new Set<string>();
  const rows = [...Object.values(BODIES), ...MOON_CATALOGUE, ...ASTEROIDS, ...listComets(), ...Object.values(SPACECRAFT), ...LANDING_SITES];
  for (const record of rows) {
    assert.ok(record.tags.length > 0, record.id);
    assert.deepEqual(record.tags, [...new Set(record.tags)].sort(), record.id);
    for (const id of record.tags) {
      const tag = byId.get(id);
      assert.ok(tag, id);
      if (tag.parent !== undefined) assert.ok(record.tags.includes(tag.parent), record.id);
      used.add(id);
    }
  }
  assert.deepEqual([...used].sort(), [...byId.keys()].sort());
  for (const moon of MOON_CATALOGUE) {
    if (moon.id in BODIES) assert.deepEqual(BODIES[moon.id as keyof typeof BODIES].tags, moon.tags, moon.id);
  }
});

test("body search finds ice giants in all catalogue languages and preserves exact lookup", () => {
  for (const query of ["Ice giants", "ice-giant", "巨大氷惑星", "きょだいこおりわくせい", "GEANTES DE GLACES"]) {
    assert.deepEqual(findBodies(query), ["uranus", "neptune"]);
  }
  assert.equal(findBody("Saturne"), "saturn");
  assert.equal(findBody("ice giants"), undefined);
  assert.equal(findBodies("moon")[0], "moon");
  assert.deepEqual(findBodies("", { tag: ["gas-giant", "ice-giant"] }), ["jupiter", "saturn", "uranus", "neptune"]);
  assert.deepEqual(findBodies("", { tag: "dwarf-planet" }).sort(), ["ceres", "eris", "haumea", "makemake", "pluto"]);
  assert.equal(findBodies().length, BODY_IDS.length);
});

test("irregular moon search combines kind, host, discovery and rendering tier", () => {
  const options = { host: "saturn", discovered: { to: 1900 }, full: true, tag: ["asteroid", "irregular-moon"] } as const;
  assert.deepEqual(findCatalogueMoons("不規則衛星", options).map((moon) => moon.id), ["phoebe"]);
  assert.deepEqual(findCatalogueMoons("ふきそくえいせい", options).map((moon) => moon.id), ["phoebe"]);
  assert.deepEqual(findCatalogueMoons("fukisoku eisei", options).map((moon) => moon.id), ["phoebe"]);
  assert.deepEqual(moonCatalogueFacets("satellites irreguliers", options), {
    total: 1,
    tags: { moon: 1, "irregular-moon": 1 },
  });
  assert.equal(findCatalogueMoons("501")[0]?.id, "io");
  assert.equal(findCatalogueMoons(501, { host: "jupiter" })[0]?.id, "io");
  assert.equal(findCatalogueMoon("S/2003 J 18")?.host, "jupiter");
  assert.equal(findCatalogueMoon("不規則衛星"), undefined);
  assert.equal(moonCatalogueFacets().total, MOON_CATALOGUE.length);
  assert.equal(moonCatalogueFacets().tags.moon, MOON_CATALOGUE.length);
});

test("mission search combines tag words and preserves existing names and aliases", () => {
  assert.deepEqual(findSpacecraft("outer solar system flyby probes"), ["voyager1", "voyager2", "newhorizons", "pioneer10", "pioneer11", "lucy"]);
  assert.deepEqual(findSpacecraft("voyager"), ["voyager1", "voyager2"]);
  assert.deepEqual(findSpacecraft("tesla"), ["roadster"]);
  assert.deepEqual(findSpacecraft("telescope spatial"), ["webb"]);
  // words from two different tags are not one kind
  assert.deepEqual(findSpacecraft("sonde solaire"), ["parker"]);
  assert.deepEqual(findSpacecraft("cassini", { tag: "lander" }), ["cassini"]);
  assert.deepEqual(findSpacecraft("juno", { tag: "flyby-probe" }), []);
  assert.deepEqual(findSpacecraft(""), []);
  assert.ok(findLandingSites("landers", { body: "mars" }).some((site) => site.id === "mars/viking-1"));
});

test("small-body searches retain exact lookups and structured filters", () => {
  assert.equal(findAsteroids("25143")[0]?.id, findAsteroid(25143)?.id);
  assert.ok(findAsteroids("centaures", { kind: "centaur" }).length > 0);
  const distant = findAsteroids("TNOs");
  assert.ok(distant.length > 0 && distant.every((body) => body.kind === "trans-neptunian"));
  assert.equal(findComets("1P")[0]?.id, findComet("1P")?.id);
  assert.ok(findComets("ほうき星", { kind: "interstellar" }).length > 0);
  for (const search of [findAsteroids, findComets, findBodies, findCatalogueMoons, findSpacecraft, findLandingSites]) {
    assert.deepEqual(search("zorpazoid"), []);
  }
});

test("probe finds the tracked craft and not the crewed landings, and giant planet finds both kinds of giant", () => {
  for (const query of ["probes", "探査機", "sondes"]) assert.ok(findSpacecraft(query).includes("voyager1"), query);
  assert.ok(!findLandingSites("probes").some((site) => site.id === "moon/apollo-11"));
  assert.deepEqual(findBodies("giant planets"), ["jupiter", "saturn", "uranus", "neptune"]);
});
