// The build puts kazoku-ui's page frame into every demo page. The checker's comment is only the marker the build replaces.
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { test } from "vitest";
import { renderBuilder, renderEmbed, renderIndex, renderPlan } from "../scripts/page.ts";

test("the home page says what it is and credits its data", () => {
  const html = renderIndex();
  assert.match(html, /<h1>Wakusei Planets <span lang="ja">惑星<\/span><\/h1>/);
  assert.match(html, /<footer[\s\S]*NASA, USGS and JPL maps/);
  assert.match(html, /role="tab" id="tab-explore"/);
  assert.doesNotMatch(html, /<!--frame:/);
  assert.match(html, /data-host="jupiter"[\s\S]*?<wakusei-body body="jupiter"/);
  assert.match(html, /data-host="jupiter"[\s\S]*?<wakusei-body body="ganymede"/);
});

test("the embed credits its data and has no page header", () => {
  const html = renderEmbed();
  assert.match(html, /<kazoku-page-credits/);
  assert.doesNotMatch(html, /<kazoku-page-header/);
  assert.doesNotMatch(html, /<!--frame:/);
});

test("the header lines are in Japanese too", () => {
  assert.match(renderPlan(), /what-ja="上から見た図"/);
});

test("the code builder says what it is", () => {
  const html = renderBuilder();
  assert.match(html, /<kazoku-page-header/);
  assert.match(html, /<footer[\s\S]*NASA, USGS and JPL maps/);
});

test("the Explore tab has a card for every page of the site", () => {
  const html = renderIndex();
  const not = ["index", "embed", "moons", "space-full"];
  const pages = readdirSync("demo").filter((name) => name.endsWith(".html")).map((name) => name.slice(0, -5)).filter((name) => !not.includes(name));
  for (const page of [...pages, "jupiter", "saturn", "uranus", "neptune"]) assert.match(html, new RegExp(`<a class="giant" href="${page}\\.html"`), page);
  assert.doesNotMatch(html, />undefined</);
});
