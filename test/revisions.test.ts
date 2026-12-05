// Every body has a revision, counted by `pnpm revisions` from the fingerprint of its line drawing: it moves when the drawing does, and for nothing else.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, test } from "node:test";
import { BODIES, BODY_IDS, lineSvg, RENAMED_IDS, type RevisionsFile } from "../src/index.ts";
import { LEDGER, NEXT, currentOf, hashOf, readLedger, shippedText, updateLedger } from "../scripts/revisions.mjs";

const entry = (revision: number, version: string, hash: string) => ({ revision, version, hash });

describe("the revision ledger, as it is updated", () => {
  const released = { mars: [entry(1, "1.0.0", "aaaa")], io: [entry(1, "1.0.0", "bbbb"), entry(2, "1.2.0", "cccc")] };

  test("leaves every body as it was when no drawing changed", () => {
    assert.deepEqual(updateLedger(released, { mars: "aaaa", io: "cccc" }), released);
  });

  test("takes a new body in at revision 1, marked next until a release stamps it", () => {
    const next = updateLedger(released, { mars: "aaaa", io: "cccc", eris: "dddd" });
    assert.deepEqual(next.eris, [entry(1, NEXT, "dddd")]);
    assert.deepEqual(updateLedger(next, { mars: "aaaa", io: "cccc", eris: "dddd" }, { release: true, version: "1.1.0" }).eris, [entry(1, "1.1.0", "dddd")]);
  });

  test("gives a body whose drawing changed its next revision, and no other body", () => {
    const next = updateLedger(released, { mars: "eeee", io: "cccc" });
    assert.deepEqual(next.mars, [entry(1, "1.0.0", "aaaa"), entry(2, NEXT, "eeee")]);
    assert.deepEqual(next.io, released.io);
    assert.deepEqual(currentOf(next.mars), { revision: 2, revisedIn: NEXT });
  });

  test("keeps one revision for a drawing changed twice before a release, and none for one changed back", () => {
    const once = updateLedger(released, { mars: "eeee", io: "cccc" });
    const twice = updateLedger(once, { mars: "ffff", io: "cccc" });
    assert.deepEqual(twice.mars, [entry(1, "1.0.0", "aaaa"), entry(2, NEXT, "ffff")]);
    assert.deepEqual(updateLedger(twice, { mars: "aaaa", io: "cccc" }).mars, released.mars);
  });

  test("stamps the revisions marked next with the release's version, and no others", () => {
    const changed = updateLedger(released, { mars: "eeee", io: "cccc" });
    const stamped = updateLedger(changed, { mars: "eeee", io: "cccc" }, { release: true, version: "1.1.0" });
    assert.deepEqual(stamped.mars, [entry(1, "1.0.0", "aaaa"), entry(2, "1.1.0", "eeee")]);
    assert.deepEqual(stamped.io, released.io);
  });

  test("does not change the ledger it was given", () => {
    const before = structuredClone(released);
    updateLedger(released, { mars: "eeee", io: "zzzz", eris: "dddd" }, { release: true, version: "1.1.0" });
    assert.deepEqual(released, before);
  });

  test("refuses a released id that is neither a body nor renamed: an id is never removed", () => {
    assert.throws(() => updateLedger(released, { mars: "aaaa" }), /io/);
    assert.deepEqual(updateLedger(released, { mars: "aaaa", "io-new": "cccc" }, { renamed: { io: "io-new" } })["io-new"], released.io);
  });

  test("refuses to discard a body's history when renaming it to an existing id", () => {
    assert.throws(() => updateLedger(released, { mars: "aaaa" }, { renamed: { io: "mars" } }), /cannot rename io to mars/);
  });

  test("ships each id's current revision, the version it first shipped in, and its history", () => {
    const file = JSON.parse(shippedText(released, "1.2.0")) as RevisionsFile;
    assert.equal(file.version, "1.2.0");
    assert.deepEqual(file.bodies.io, { revision: 2, revisedIn: "1.2.0", history: released.io });
    assert.deepEqual(Object.keys(file.bodies), ["io", "mars"]);
  });

  test("fingerprints the SVG alone, the same each time", () => {
    assert.equal(hashOf("<svg/>"), hashOf("<svg/>"));
    assert.notEqual(hashOf("<svg/>"), hashOf("<svg />"));
    assert.match(hashOf("<svg/>"), /^[0-9a-f]{16}$/);
  });
});

describe("the revision ledger, as it stands", () => {
  const ledger = readLedger();

  test("holds every body, at the fingerprint of the line drawing it has now (if not: pnpm revisions)", () => {
    for (const id of BODY_IDS) {
      assert.ok(ledger[id], `${id} is not in ${LEDGER}: run pnpm revisions`);
      assert.equal(ledger[id].at(-1)?.hash, hashOf(lineSvg(id)), `${id} is drawn differently from its last revision: run pnpm revisions`);
    }
  });

  test("holds no id that is not a body: ids are never removed or renamed away", () => {
    const ids = new Set<string>(BODY_IDS);
    for (const id of Object.keys(ledger)) assert.ok(ids.has(id), `${id} is in ${LEDGER} but is not a body`);
    for (const [old, now] of Object.entries(RENAMED_IDS)) {
      assert.ok(!ids.has(old), `${old} is renamed, so it is no body`);
      assert.ok(ids.has(now), `${old} is renamed to ${now}, which is no body`);
      assert.equal((BODIES as Record<string, unknown>)[old], (BODIES as Record<string, unknown>)[now], `${old} does not give ${now}'s facts`);
    }
  });

  test("numbers each body's revisions 1, 2, 3 in order, with only the latest marked next", () => {
    for (const [id, entries] of Object.entries(ledger) as [string, { revision: number; version: string }[]][]) {
      assert.deepEqual(entries.map((one) => one.revision), entries.map((_, at) => at + 1), id);
      for (const one of entries.slice(0, -1)) assert.notEqual(one.version, NEXT, `${id}: only the latest revision can be marked ${NEXT}`);
    }
  });

  test("is on the facts, each body's revision and the version it first shipped in", () => {
    for (const id of BODY_IDS) assert.deepEqual({ revision: BODIES[id].revision, revisedIn: BODIES[id].revisedIn }, currentOf(ledger[id]), id);
  });

  test("has no revision marked next once the changelog's Unreleased is empty (a release: run pnpm revisions --release)", () => {
    const log = readFileSync("CHANGELOG.md", "utf8").replace(/\r\n/g, "\n");
    const unreleased = log.split(/^## \[Unreleased\]\n/m)[1]?.split(/^## \[/m)[0]?.trim() ?? "";
    const waiting = Object.entries(ledger).filter(([, entries]) => (entries as { version: string }[]).some((one) => one.version === NEXT)).map(([id]) => id);
    if (unreleased === "") assert.deepEqual(waiting, [], "a release has revisions not yet stamped with its version: run pnpm revisions --release");
  });
});

describe("the shipped revisions.json", () => {
  test("is exported by package.json", () => {
    assert.equal((JSON.parse(readFileSync("package.json", "utf8")) as { exports: Record<string, string> }).exports["./revisions.json"], "./dist/revisions.json");
  });
});
