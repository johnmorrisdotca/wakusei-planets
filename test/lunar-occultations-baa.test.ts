// The Regulus occultation of 29 March 2026 against the British Astronomical Association's published prediction: disappearance and reappearance in UT to the second at twelve places in Britain and Ireland.
// The places' coordinates are the cities' own, to a hundredth of a degree: a few kilometres is a few seconds on the limb.
import assert from "node:assert/strict";
import { test } from "node:test";
import { lunarOccultations } from "../src/sky.ts";
import { starByName, starPosition } from "../src/stars.ts";

const DAY = 86_400_000;
const at = (text: string): number => Date.parse(`2026-03-29T${text}Z`);
const regulus = starPosition(starByName("Regulus")!, at("18:30:00"));
const TABLE: ReadonlyArray<readonly [string, number, number, string, string]> = [
  ["Aberdeen", 57.15, -2.09, "18:21:50", "19:14:39"],
  ["Belfast", 54.6, -5.93, "18:14:04", "19:14:13"],
  ["Birmingham", 52.49, -1.89, "18:14:22", "19:18:54"],
  ["Bristol", 51.45, -2.59, "18:12:27", "19:18:42"],
  ["Cardiff", 51.48, -3.18, "18:12:02", "19:18:14"],
  ["Dublin", 53.35, -6.26, "18:11:56", "19:14:40"],
  ["Glasgow", 55.86, -4.25, "18:17:33", "19:14:24"],
  ["Liverpool", 53.41, -2.99, "18:14:29", "19:17:16"],
  ["London", 51.51, -0.13, "18:14:40", "19:21:04"],
  ["Newcastle upon Tyne", 54.98, -1.62, "18:18:10", "19:17:12"],
  ["Norwich", 52.63, 1.3, "18:17:22", "19:21:36"],
  ["Plymouth", 50.38, -4.14, "18:10:06", "19:17:45"],
];

test("the Regulus occultation of 29 March 2026 comes within 12 seconds of the published times at twelve places", () => {
  for (const [name, latitude, longitude, down, up] of TABLE) {
    const events = lunarOccultations(regulus, at("00:00:00"), at("00:00:00") + DAY, { observer: { latitude, longitude } });
    assert.equal(events.length, 1, name);
    const early = (+events[0]!.disappearance.time - at(down)) / 1000;
    const late = (+events[0]!.reappearance.time - at(up)) / 1000;
    assert.ok(Math.abs(early) <= 12, `${name} disappears ${early} s from the table`);
    assert.ok(Math.abs(late) <= 12, `${name} reappears ${late} s from the table`);
  }
});
