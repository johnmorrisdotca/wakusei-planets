// The equation of time (`getEquationOfTime` in `/suncalc`): against the worked example of Meeus (Astronomical Algorithms, example 28.a), against astronomy-engine's apparent hour angle of the Sun taken from the mean solar
// time of a place (an independent route), and the facts of the curve: its four zero crossings and its extremes in the days they fall.
import assert from "node:assert/strict";
import { test } from "node:test";
import * as Astronomy from "astronomy-engine";
import { getEquationOfTime } from "../src/suncalc.ts";

const at = (y: number, m: number, d: number, h = 12): number => Date.UTC(y, m - 1, d, h);

test("it gives 13 minutes 42.6 seconds for 1992 October 13, as Meeus works it out", () => {
  const minutes = getEquationOfTime(Date.UTC(1992, 9, 13));
  assert.ok(Math.abs(minutes - (13 + 42.6 / 60)) * 60 < 2, `got ${minutes}`);
});

test("it agrees with the Sun's apparent hour angle from astronomy-engine to 2 seconds, twice a month from 1950 to 2090", () => {
  const observer = new Astronomy.Observer(0, 0, 0);
  let compared = 0;
  for (let year = 1950; year <= 2090; year += 10) {
    for (let month = 1; month <= 12; month += 1) {
      for (const day of [3, 18]) {
        const ms = at(year, month, day, 7);
        const apparentSolarHours = Astronomy.HourAngle(Astronomy.Body.Sun, new Date(ms), observer) + 12;
        const meanSolarHours = new Date(ms).getUTCHours() + new Date(ms).getUTCMinutes() / 60;
        const reference = ((((apparentSolarHours - meanSolarHours + 12) % 24) + 24) % 24 - 12) * 60;
        const ours = getEquationOfTime(ms);
        compared += 1;
        assert.ok(Math.abs(ours - reference) * 60 <= 2, `${year}-${month}-${day}: ${ours.toFixed(3)} min against ${reference.toFixed(3)}`);
      }
    }
  }
  assert.equal(compared, 15 * 12 * 2);
});

test("it is zero around April 15, June 13, September 1 and December 25, and at its extremes in early February and early November", () => {
  const zero = (month: number, day: number): number => Math.abs(getEquationOfTime(at(2026, month, day)));
  assert.ok(zero(4, 15) < 0.5, "April 15");
  assert.ok(zero(6, 13) < 0.5, "June 13");
  assert.ok(zero(9, 1) < 0.5, "September 1");
  assert.ok(zero(12, 25) < 0.5, "December 25");
  assert.ok(Math.abs(getEquationOfTime(at(2026, 2, 11)) + 14.2) < 0.2, "February 11");
  assert.ok(Math.abs(getEquationOfTime(at(2026, 11, 3)) - 16.4) < 0.2, "November 3");
  let low = Infinity;
  let high = -Infinity;
  for (let day = 0; day < 365; day += 1) {
    const m = getEquationOfTime(at(2026, 1, 1) + day * 86_400_000);
    low = Math.min(low, m);
    high = Math.max(high, m);
  }
  assert.ok(low > -14.4 && low < -14.0, `lowest ${low}`);
  assert.ok(high > 16.2 && high < 16.6, `highest ${high}`);
});

test("it takes a Date or milliseconds and refuses what is not a moment", () => {
  assert.equal(getEquationOfTime(new Date(at(2026, 5, 5))), getEquationOfTime(at(2026, 5, 5)));
  assert.throws(() => getEquationOfTime(Number.NaN), RangeError);
});
