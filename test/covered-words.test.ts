import assert from "node:assert/strict";
import { test } from "vitest";
import { coveredArrowLabel, COVERED_ARROW_WORDS } from "../src/space/covered-words.ts";

test("a covered arrow's screen-reader words come from the string table", () => {
  const parts = { bodies: "Moon, Mars", cover: "Earth", hint: "choose to look at it" };
  assert.equal(coveredArrowLabel("en", parts), "Moon, Mars: Earth is in front. choose to look at it");
  assert.equal(coveredArrowLabel(null, parts), COVERED_ARROW_WORDS["en"]!.replace("{bodies}", parts.bodies).replace("{cover}", parts.cover).replace("{hint}", parts.hint));
  assert.equal(coveredArrowLabel("de", parts), coveredArrowLabel("en", parts));
  assert.equal(coveredArrowLabel("fr", parts), "Moon, Mars : derrière Earth. choose to look at it");
  assert.equal(coveredArrowLabel("fr-CA", parts), coveredArrowLabel("fr", parts));
  assert.notEqual(COVERED_ARROW_WORDS["fr"], COVERED_ARROW_WORDS["en"]);
  for (const lang of ["en", "ja", "fr"]) for (const name of ["bodies", "cover", "hint"]) assert.ok(COVERED_ARROW_WORDS[lang]!.includes(`{${name}}`), `${lang} keeps {${name}}`);
  assert.equal(coveredArrowLabel("ja", { bodies: "月, 火星", cover: "地球", hint: "choose to look at it" }), "月, 火星: 地球 の後ろ. choose to look at it");
});
