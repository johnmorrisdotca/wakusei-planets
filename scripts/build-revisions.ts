// Counts each body's revision from the fingerprint of its line drawing, keeps scripts/revisions.json, and writes src/data/revisions.data.ts.
// Run it with `pnpm revisions`. At a release, after the version is bumped and the CHANGELOG's Unreleased is moved, `pnpm revisions --release`
// stamps the revisions marked `next` with package.json's version.
import { readFileSync, writeFileSync } from "node:fs";

import { BODY_IDS } from "../src/facts.ts";
import { lineSvg } from "../src/line.ts";
import { RENAMED_IDS } from "../src/revisions.ts";
import { currentOf, hashOf, readLedger, updateLedger, writeLedger } from "./revisions.mjs";

const release = process.argv.includes("--release");
const version = (JSON.parse(readFileSync("package.json", "utf8")) as { version: string }).version;
const ledger = updateLedger(readLedger(), Object.fromEntries(BODY_IDS.map((id) => [id, hashOf(lineSvg(id))])), { renamed: { ...RENAMED_IDS }, release, version });
writeLedger(ledger);

const rows = BODY_IDS.map((id) => `  ${/^[a-z]+$/.test(id) ? id : JSON.stringify(id)}: [${currentOf(ledger[id]).revision}, ${JSON.stringify(currentOf(ledger[id]).revisedIn)}],`);
writeFileSync("src/data/revisions.data.ts", `// Made by scripts/build-revisions.ts (pnpm revisions) from scripts/revisions.json. Do not edit by hand.
/** Each body's current revision and the package version it first shipped in: [revision, revisedIn]. */
export const REVISIONS = {\n${rows.join("\n")}\n} as const;\n`);
console.log(`${BODY_IDS.length} bodies: ${Object.values(ledger).filter((entries) => entries.some((one) => one.version === "next")).length} waiting for a release`);
