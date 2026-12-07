import assert from "node:assert/strict";
import { test } from "node:test";
import { moonCardData } from "../src/sky.ts";

// NASA SVS Moon Phase and Libration 2026, https://svs.gsfc.nasa.gov/5587/.
// Hourly numeric rows only. Latitudes and east longitudes in degrees. Diameter in arcseconds.
const samples = [
  { when: Date.UTC(2026, 2, 3, 11), earth: [0.457, 4.741], sun: [0.138, 5.072], km: 382510, diameter: 1873.7, tilt: 20.876, phase: 100 },
  { when: Date.UTC(2026, 5, 23, 12), earth: [4.984, 6.279], sun: [1.360, 77.833], km: 396355, diameter: 1808.3, tilt: 21.362, phase: 65.86 },
  { when: Date.UTC(2026, 7, 12, 18), earth: [-1.119, 4.107], sun: [0.248, -176.134], km: 367006, diameter: 1952.9, tilt: 16.914, phase: 0.01 },
];

test("the Moon card reproduces NASA's 2026 new, nearly full and gibbous views", () => {
  for (const sample of samples) {
    const card = moonCardData(sample.when);
    for (const [point, [lat, lon]] of [[card.subEarth, sample.earth], [card.subSolar, sample.sun]] as const) {
      assert.ok(Math.abs(point.latitude - lat!) < 0.01);
      assert.ok(Math.abs(point.longitude - lon!) < 0.01);
    }
    assert.ok(Math.abs(card.distanceKm - sample.km) < 50);
    assert.ok(Math.abs(card.angularDiameterArcsec - sample.diameter) < 0.25);
    assert.ok(Math.abs(card.illumination * 100 - sample.phase) < 0.01);
    assert.ok(Math.abs(Math.atan2(-card.pose.pole[0], card.pose.pole[1]) * 180 / Math.PI - sample.tilt) < 0.01);
    assert.deepEqual(card.subEarth, card.subObserver);
    assert.equal(card.horizontal, undefined);
  }
});

test("a site changes the view through parallax while the sub-Earth point stays fixed", () => {
  const when = Date.UTC(2026, 5, 21, 12);
  const earth = moonCardData(when);
  const tokyo = moonCardData(when, { observer: { latitude: 35.69, longitude: 139.69, heightM: 40 } });
  assert.deepEqual(tokyo.subEarth, earth.subEarth);
  assert.notDeepEqual(tokyo.subObserver, earth.subObserver);
  assert.notDeepEqual(tokyo.pose, earth.pose);
  assert.ok(tokyo.distanceKm < earth.distanceKm);
  assert.ok(tokyo.horizontal!.altitude > 26 && tokyo.horizontal!.altitude < 28);
  // JPL Horizons APmag for the geocentre, same epoch, also held by test/sky-bodies.test.ts.
  assert.ok(Math.abs(earth.magnitude - -9.89) < 0.06);
  assert.throws(() => moonCardData(when, { observer: { latitude: 91, longitude: 0 } }), /latitude/);
});
