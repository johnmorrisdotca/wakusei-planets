---
title: Comets
section: how-to
order: 19
description: "Thirty-four well-known comets with orbits from JPL's Small-Body Database: position on a date, distance from the Sun and Earth, orbit line, last and next perihelion, associated meteor showers, and a way to add newly discovered comets without waiting for a release."
---

`/comets` has a set of 34 well-known comets and tells you where each is on a date. Each comes with its orbit from the NASA/JPL Small-Body Database, its names in English and Japanese, its kind and, for the few that have one, its meteor shower. It runs anywhere, without a DOM, three.js or a loading step. The table (about 6 kB gzipped) belongs to this entry point only, so a page that does not import `/comets` does not download it.

```ts
import { cometDistance, cometPerihelia, cometPosition, findComet } from "@johnmorrisdotca/wakusei-planets/comets";

const comet = findComet("hale-bopp")!;
const perihelion = new Date(Date.UTC(1997, 2, 29, 12));
const d = cometDistance(comet, perihelion);
console.log(comet.name.en, comet.name.ja, "was", d.sunAu.toFixed(2), "au from the Sun and", d.earthAu.toFixed(2), "au from the Earth");
console.log("x, y, z in au:", cometPosition(comet, perihelion).map((v) => v.toFixed(3)).join(", "));
console.log("1P Halley, last and next perihelion:", cometPerihelia("1P", Date.UTC(2026, 10, 11)));
```

## The set

| Kind | Count | Comets |
|---|---|---|
| `periodic` (a closed orbit under 200 years that has come back) | 20 | 1P Halley, 2P Encke, 7P Pons-Winnecke, 8P Tuttle, 9P Tempel 1, 12P Pons-Brooks, 13P Olbers, 17P Holmes, 19P Borrelly, 21P Giacobini-Zinner, 29P Schwassmann-Wachmann 1, 45P Honda-Mrkos-Pajdusakova, 46P Wirtanen, 55P Tempel-Tuttle, 67P Churyumov-Gerasimenko, 73P Schwassmann-Wachmann 3, 81P Wild 2, 96P Machholz 1, 103P Hartley 2, 109P Swift-Tuttle |
| `long-period` (a closed orbit of 200 years or more, or an open one that has not been shown to be interstellar) | 11 | C/1995 O1 Hale-Bopp, C/1996 B2 Hyakutake, C/2020 F3 NEOWISE, C/2006 P1 McNaught, C/2011 W3 Lovejoy, C/2012 S1 ISON, C/2022 E3 ZTF, C/2023 A3 Tsuchinshan-ATLAS, C/1973 E1 Kohoutek, C/1975 V1 West, C/2021 A1 Leonard |
| `interstellar` (an open orbit with eccentricity well over 1) | 3 | 1I 'Oumuamua, 2I Borisov, 3I ATLAS |

`listComets()` returns all of them in that order, and `listComets("periodic")` returns one kind. `findComet(key)` accepts an id (`halley`), a designation (`1P`, `C/1995 O1`) or the English name, in any case. A record has the `name` in `en` and `ja`, the `kind`, the orbital elements, the orbit's quality (`condition`, the database's code from 0, best, to 9, where available), the number of observations and the number of days they span, the nucleus's diameter where known, and `showers`.

The comet `halley` has the same id as Halley's comet in the space view. They are the same comet, computed at two levels of accuracy. `heliocentric("halley", ...)` and the space view use a table fitted to Horizons from 1800 to 2200, which includes the planets' gravity. `/comets` uses the plain two-body orbit from the Small-Body Database, which is exact at its epoch (1968-01-20) and drifts away from it. Within a year of the epoch the two agree to 1e-5 au. If you need Halley's position at a particular date, use `heliocentric`; use `/comets` for the orbital elements, the orbit line and the showers.

## Where a comet is

```ts
import { cometDistance, cometOrbit, cometPosition, cometTrust } from "@johnmorrisdotca/wakusei-planets/comets";

const day = new Date(Date.UTC(2020, 6, 3));
const [x, y, z] = cometPosition("neowise", day);
console.log("NEOWISE at perihelion:", x.toFixed(3), y.toFixed(3), z.toFixed(3), "au; from the Sun", cometDistance("neowise", day).sunAu.toFixed(3), "au");
console.log(cometTrust("neowise", day));
const line = cometOrbit("halley", 200);
console.log(line.length / 3, "points to draw Halley's orbit through, closed");
```

`cometPosition(comet, when)` returns x, y, z from the Sun in astronomical units in the J2000 ecliptic frame, the same axes as `heliocentric`, so comets and planets can share a scene. `comet` is a record or any key `findComet` accepts. The motion is two-body, solving Kepler's problem in universal variables, so one piece of code handles closed orbits, near-parabolic ones (e = 0.99999 or 1.00001), parabolas and open orbits with an eccentricity over 3. `cometDistance` returns `sunAu` and `earthAu`, using the package's own `heliocentric("earth", ...)` for the Earth, without a light-time correction.

`cometOrbit(comet, points, maxAu)` returns `3 * points` numbers (x, y, z in au, in a `Float32Array`) for drawing a line. A closed orbit whose far end is within `maxAu` (40 by default, beyond Neptune) is returned as the whole ellipse, with the first point repeated at the end to close the line. Any other orbit is an arc from `maxAu` inbound, through perihelion, to `maxAu` outbound. The points are closer together near the Sun, where the line curves most. `/comets` does not draw the comet or its tail.

## Accuracy and limits

`COMET_ACCURACY` describes the accuracy in words, and `cometTrust(comet, when)` says how far a time is from the comet's epoch and whether it is within a year of it. The elements describe a single osculating orbit, exact at its epoch. Planets pull on a comet and its jets push it, so the real orbit drifts from the ellipse. A long-period comet's position is accurate only near its epoch. Compared with JPL Horizons, using the same orbit solution, on seven dates within a year of each epoch for twelve comets (`test/data/comets-horizons.json`):

| What | Worst error |
|---|---|
| Eight closed orbits and the open ones of 2I Borisov and McNaught, within a year of the epoch | under 2.5e-3 au (Borrelly, 300 days before its epoch, at 4.8 au) |
| 1I 'Oumuamua, likewise | 5.2e-3 au (2.0 per mille of its distance); the calculation omits its own small acceleration |
| C/2012 S1 ISON, likewise | 1.3e-2 au: it passed 0.012 au from the Sun during that year |
| 1P Halley's perihelion of 1986, 18 years from the epoch | 0.035 au, 6 per cent of its distance (the orbit's own perihelion is on 1986-02-08, a day early) |
| C/1995 O1 Hale-Bopp's perihelion of 1997, 25 years from the epoch | 0.065 au, 7 per cent (the orbit's perihelion is on 1997-03-29, the real one 1997-04-01) |

At the epoch itself the error is under 1e-10 au, so the time scales and maths are correct; the rest comes from the planets and jets. For precision on a particular date, use Horizons.

## Last and next perihelion

`cometPerihelia(comet, when)` returns `last` and `next` (milliseconds since 1970, UTC), a `basis` and `lastObserved`.

**Periodic comets in the set** use JPL's dates, stored in the record (`perihelion`), with `basis: "jpl"`. They come from the osculating elements of the latest JPL Horizons apparition record for the passage nearest 2026-11-11. The next date is found by integrating the orbit with the planets' gravity, so it is not just one period added. 1P Halley: last 1986-02-09, next 2061-07-28. 2P Encke: 2023-10-22 and 2027-02-10. 67P: 2021-11-02 and 2028-04-09. 109P Swift-Tuttle: 1992-12-12 and 2126-07-12 (Horizons records 90000030, 90000091, 90000703 and 90000985).

`lastObserved` reflects JPL's orbit solution, not whether anyone saw the comet: it is true when the solution's last observation is within 150 days of the last passage. Two solutions are older than the latest passage. 21P (2025) and 46P (2024) were observed at those passages, but the stored solution predates them, so `lastObserved` is `false` and the last perihelion is JPL's prediction, a few days off (21P's actual date was 2025-03-29; JPL's is 2025-03-25).

**Other cases:**

- Before the last date or after the next, dates are extrapolated from the osculating period and `basis` is `"estimated"`, good to months for short orbits and a year or more for long ones.
- A comet in the set with a parabolic or open orbit, or a period over 10,000 years (Hyakutake's is about 70,000), has only JPL's one perihelion (`"jpl"`). It is `last` if past and `next` if future, and the other is `null` (adding a 70,000-year period would give a date in the year 99940).
- A comet from `cometFromElements` returns the date it was given (`"elements"`).

## The meteor showers

Where a comet's link to a meteor shower is well established, its record names the shower with the IAU code: 1P Halley the Eta Aquariids (`ETA`) and Orionids (`ORI`), 2P Encke the Taurids (`TAU`), 8P Tuttle the Ursids (`URS`), 21P Giacobini-Zinner the Draconids (`DRA`), 55P Tempel-Tuttle the Leonids (`LEO`) and 109P Swift-Tuttle the Perseids (`PER`). All other comets have `showers: []`; the package does not guess.

## Adding a comet without a release

```ts
import { cometDistance, cometFromElements, cometOrbit } from "@johnmorrisdotca/wakusei-planets/comets";

const comet = cometFromElements({
  designation: "C/2099 A1", name: { en: "Example", ja: "例彗星" },
  e: 0.9998, q: 0.6, i: 133.2, node: 241.5, w: 98.1, perihelion: Date.UTC(2099, 5, 1, 6),
});
console.log(comet.kind, comet.periodYears?.toFixed(0), "years;", cometDistance(comet, Date.UTC(2099, 8, 1)).sunAu.toFixed(2), "au from the Sun");
console.log(cometOrbit(comet, 50).length / 3, "points");
```

`cometFromElements` takes elements in the form the Minor Planet Center and JPL publish: `e`, `q` in au, `i`, `node` and `w` in degrees, and the time of perihelion as `tp` (a Julian date in TDB, as JPL gives it) or `perihelion` (a `Date` or milliseconds). It validates them, wraps angles into 0 to 360 and returns a record that any function accepts instead of an id. It does not modify the set. The kind is derived from the orbit (a closed orbit under 200 years is periodic, anything else long-period); pass `kind: "interstellar"` for an interstellar object. Asteroids and other objects will use the same interface and record shape.

## Invalid input

An unknown id throws a `RangeError` that lists the ids, and an invalid record throws a `TypeError`. A `when` that is not a `Date` or number throws a `TypeError`, and an invalid or non-finite one a `RangeError`. A date far from the epoch is accepted, with the drift described above. An invalid element in `cometFromElements` (negative eccentricity, zero perihelion distance, inclination over 180, or not a number) throws a `RangeError` or `TypeError` naming the field.

## Data sources

The elements come from the NASA/JPL Small-Body Database API (<https://ssd-api.jpl.nasa.gov/sbdb.api>, no key needed), one request per comet, read at full precision on 2026-11-11 by `scripts/make-comet-data.py`, which writes `src/data/comets.ts`. The comparison values come from JPL Horizons (<https://ssd.jpl.nasa.gov/api/horizons.api>). NASA/JPL data is a US government work in the public domain, as [NOTICE.md](../../NOTICE.md) notes. The names, kinds and shower links were written for this package.
