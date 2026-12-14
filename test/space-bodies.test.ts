// The order a hopper goes through the bodies, and reading a body from what a reader types: every body once, the planets in order from the Sun with each one's moons after it, names in any case and in Japanese.
import assert from "node:assert/strict";
import { test } from "vitest";
import { BODY_IDS, BODIES, MOONS_OF } from "../src/facts.ts";
import { bodyKindOf, findBody, HOP_ORDER, hopFrom, hostOf, inHopKind, systemOf } from "../src/space/index.ts";

test("the hopper's order holds every body once, the Sun first, and each planet is followed by its moons nearest first", () => {
  assert.equal(HOP_ORDER.length, BODY_IDS.length);
  assert.deepEqual([...HOP_ORDER].sort(), [...BODY_IDS].sort());
  assert.deepEqual(HOP_ORDER.slice(0, 13), ["sun", "mercury", "venus", "earth", "moon", "bennu", "eros", "mars", "phobos", "deimos", "vesta", "ceres", "pallas"]);

  const at = (id: string): number => HOP_ORDER.indexOf(id as (typeof HOP_ORDER)[number]);
  assert.ok(at("earth") < at("bennu") && at("bennu") < at("eros") && at("eros") < at("mars"), "Bennu and Eros orbit between the Earth and Mars");
  // the minor bodies are among the planets by the size of their orbits: Chiron and Halley between Saturn and Uranus, Pholus just beyond Uranus
  assert.ok(at("saturn") < at("chiron") && at("chiron") < at("halley") && at("halley") < at("uranus") && at("uranus") < at("pholus") && at("pholus") < at("neptune"));
  for (const [host, moons] of Object.entries(MOONS_OF)) {
    for (const [i, moon] of (moons as readonly string[]).entries()) assert.equal(at(moon), at(host) + 1 + i, `${moon} follows ${host}`);
  }
  assert.ok(at("jupiter") < at("saturn") && at("saturn") < at("uranus") && at("uranus") < at("neptune") && at("neptune") < at("pluto") && at("pluto") < at("eris"));
});

test("a body is read from its English, Japanese or French name in any case", () => {
  assert.equal(findBody("Saturn"), "saturn");
  assert.equal(findBody("土星"), "saturn");
  assert.equal(findBody("Saturne"), "saturn");
  assert.equal(findBody("vénus"), "venus");
  assert.equal(findBody("Soleil"), "sun");
  assert.equal(findBody("Déimos"), "deimos");
  assert.equal(findBody("nothing"), undefined);
});

test("a hop goes to the next body and round: the last goes to the Sun, the Sun back to the last; a body the view cannot reach is passed over", () => {
  assert.equal(hopFrom("earth", 1), "moon");
  assert.equal(hopFrom("moon", -1), "earth");
  assert.equal(hopFrom("sedna", 1), "sun");
  assert.equal(hopFrom("sun", -1), "sedna");
  assert.equal(hopFrom("mars", 1, (id) => id !== "phobos"), "deimos");
  assert.equal(hopFrom("sun", 1, (id) => id === "sun"), "sun");
  // going round the whole order returns to where it started
  let id = HOP_ORDER[0]!;
  for (let i = 0; i < HOP_ORDER.length; i += 1) id = hopFrom(id, 1);
  assert.equal(id, HOP_ORDER[0]);
  for (let i = 0; i < HOP_ORDER.length; i += 1) id = hopFrom(id, -1);
  assert.equal(id, HOP_ORDER[0]);
});

test("a hop of one kind skips the others: planets keep the Sun, moons stay with their planet", () => {
  const planets = (here: string, step: 1 | -1): string => hopFrom(here as (typeof HOP_ORDER)[number], step, (id) => inHopKind(id, here as (typeof HOP_ORDER)[number], "planet"));
  assert.equal(planets("earth", 1), "mars");
  assert.equal(planets("mars", -1), "earth");
  assert.equal(planets("mercury", -1), "sun");
  assert.equal(planets("sun", 1), "mercury");
  assert.equal(planets("neptune", 1), "sun");
  assert.equal(inHopKind("moon", "earth", "planet"), false);
  assert.equal(inHopKind("pluto", "neptune", "planet"), false);
  const moons = (here: string, step: 1 | -1): string => hopFrom(here as (typeof HOP_ORDER)[number], step, (id) => inHopKind(id, here as (typeof HOP_ORDER)[number], "moon"));
  assert.equal(moons("earth", 1), "moon");
  assert.equal(moons("europa", 1), "ganymede");
  assert.equal(moons("europa", -1), "io");
  assert.equal(moons("titan", 1) === "phobos", false);
  assert.equal(inHopKind("ceres", "pluto", "dwarf-planet"), true);
  assert.equal(inHopKind("mars", "pluto", "dwarf-planet"), false);
});

test("a body is read from its name in any case, in English or in Japanese; anything else is none", () => {
  assert.equal(findBody("Saturn"), "saturn");
  assert.equal(findBody("  TITAN "), "titan");
  assert.equal(findBody("土星"), "saturn");
  assert.equal(findBody("Hiʻiaka"), "hiiaka");
  assert.equal(findBody("ハレー彗星"), "halley");
  assert.equal(findBody("nowhere"), undefined);
  assert.equal(findBody(""), undefined);
  for (const id of BODY_IDS) assert.equal(findBody(BODIES[id].name.en), id);
});

test("kinds and hosts: a moon has its planet, the Moon has the Earth, a planet has none", () => {
  assert.equal(bodyKindOf("sun"), "star");
  assert.equal(bodyKindOf("mars"), "planet");
  assert.equal(bodyKindOf("pluto"), "dwarf-planet");
  assert.equal(bodyKindOf("eris"), "dwarf-planet");
  assert.equal(bodyKindOf("titan"), "moon");
  assert.equal(bodyKindOf("vesta"), "asteroid");
  assert.equal(bodyKindOf("chiron"), "centaur");
  assert.equal(bodyKindOf("halley"), "comet");
  assert.equal(hostOf("halley"), undefined);
  assert.equal(hostOf("titan"), "saturn");
  assert.equal(hostOf("moon"), "earth");
  assert.equal(hostOf("dysnomia"), "eris");
  assert.equal(hostOf("mars"), undefined);
});

test("a body's system is its host and the host's moons: a moon shares its planet's, the Sun and a body with no moons are alone", () => {
  assert.deepEqual(systemOf("saturn"), { host: "saturn", moons: [...MOONS_OF.saturn] });
  assert.deepEqual(systemOf("titan"), systemOf("saturn"));
  assert.deepEqual(systemOf("moon"), { host: "earth", moons: ["moon"] });
  assert.deepEqual(systemOf("earth"), { host: "earth", moons: ["moon"] });
  assert.deepEqual(systemOf("sun"), { host: "sun", moons: [] });
  assert.deepEqual(systemOf("ceres"), { host: "ceres", moons: [] });
  assert.deepEqual(systemOf("dysnomia"), { host: "eris", moons: ["dysnomia"] });
  // every moon is in its own host's system
  for (const id of BODY_IDS) if (bodyKindOf(id) === "moon") assert.ok(systemOf(id).moons.includes(id), id);
});
