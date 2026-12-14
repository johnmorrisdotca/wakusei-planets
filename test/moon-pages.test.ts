// The moon pages' numbers: worked out from the package's data, the same object for the same planet, every catalogue moon there, the cards nearest first.
import assert from "node:assert/strict";
import { test } from "vitest";
import { MOONS_OF } from "../src/facts.ts";
import { catalogueMoonsOf, moonCounts } from "../src/moon-catalogue.ts";
import { moonPage, MOON_PAGE_HOSTS, MOON_PAGE_TIME } from "../src/moon-pages/index.ts";
import { MOON_PAGE_WORDS } from "../src/moon-pages/words.ts";

test("each giant planet's pages hold every moon of the list, its orbit where it has one, and the moons drawn in full nearest first", () => {
  assert.equal(new Date(MOON_PAGE_TIME).toISOString(), "2026-12-01T00:00:00.000Z");
  for (const host of MOON_PAGE_HOSTS) {
    const page = moonPage(host);
    assert.equal(moonPage(host), page, "the same object again");
    const catalogue = catalogueMoonsOf(host);
    assert.equal(page.moons.length, catalogue.length);
    assert.equal(page.counts.total, moonCounts()[host]!.total);
    assert.equal(page.counts.prograde + page.counts.retrograde, catalogue.filter((m) => m.orbit !== null).length);
    for (const moon of page.moons) {
      assert.equal(moon.orbit === null, moon.a === null, moon.id);
      if (moon.orbit !== null) assert.equal(moon.orbit.length, 48 * 3, moon.id);
    }
    assert.deepEqual(page.cards.map((c) => c.id).sort(), [...MOONS_OF[host]].sort());
    const distances = page.cards.map((c) => c.a ?? Infinity);
    assert.deepEqual(distances, [...distances].sort((p, q) => p - q));
    assert.ok(page.inner > 0 && page.inner < Math.max(...page.moons.flatMap((m) => m.orbit ?? [0]).map(Math.abs)));
  }
});

test("the moon pages' words are in all three languages, with the same keys and the same placeholders", () => {
  const holes = (text: string): string[] => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]!).sort();
  const keys = Object.keys(MOON_PAGE_WORDS.en);
  for (const lang of ["ja", "fr"] as const) {
    assert.deepEqual(Object.keys(MOON_PAGE_WORDS[lang]), keys, lang);
    for (const key of keys as (keyof typeof MOON_PAGE_WORDS.en)[]) assert.deepEqual(holes(MOON_PAGE_WORDS[lang][key]), holes(MOON_PAGE_WORDS.en[key]), `${lang} ${key}`);
  }
  const same = keys.filter((key) => MOON_PAGE_WORDS.fr[key as keyof typeof MOON_PAGE_WORDS.en] === MOON_PAGE_WORDS.en[key as keyof typeof MOON_PAGE_WORDS.en]);
  assert.deepEqual(same, ["prograde", "card_distance", "col_distance"], "only the words that are the same in French");
  assert.equal(MOON_PAGE_WORDS.fr.title, "{planet} et ses lunes");
  assert.match(MOON_PAGE_WORDS.fr.pick, /^\{name\} \(\{planet\}\) : /);
});

test("a card's names and a page's moons carry the French name where there is one", () => {
  const jupiter = moonPage("jupiter");
  assert.equal(jupiter.name.fr, "Jupiter");
  assert.equal(jupiter.cards.find((c) => c.id === "europa")!.name.fr, "Europe");
  assert.equal(jupiter.moons.find((m) => m.id === "europa")!.fr, "Europe");
  assert.equal(jupiter.moons.find((m) => m.id === "io")!.fr, null);
  assert.equal(moonPage("saturn").name.fr, "Saturne");
  assert.ok(jupiter.families.every((family) => family.names.fr.length > 0));
  assert.ok(jupiter.cards.every((c) => c.shape === null || c.shape.fr.length > 0));
});
