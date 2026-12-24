---
title: What is nearby, and when bodies come close
section: how-to
order: 18
description: The bodies closest to a given body on a date, by angle in the sky or distance in space, and the times of closest approach, checked against JPL Horizons to within seconds.
---

`/nearest` answers three questions about the Sun, the planets, the dwarf planets, the minor bodies (Vesta, Pallas, Chiron, Pholus and Halley's comet) and the moons: *what is near this body on a date?*, *when do these two come closest?* and *how far apart are these two, and how far apart do they get?* Use it for a game ("which planet is the Moon next to tonight?"), a calendar of conjunctions or a label on a chart. It uses the package's own positions and runs anywhere, without a browser.

```ts
import { closestApproach, conjunctions, distance, distanceRange, nearest, within } from "@johnmorrisdotca/wakusei-planets/nearest";

const date = Date.UTC(2026, 11, 27, 16);
console.log(nearest("moon", { kind: "planet", count: 2, date }).map((row) => `${row.id} ${row.angle.toFixed(2)} degrees`).join(", "));
console.log(within("jupiter", 1.5, { date }).map((row) => row.id).join(", "));
console.log(nearest("earth", { by: "space", kind: "planet", count: 1, date })[0]?.distanceAu.toFixed(2), "au");

const great = closestApproach("jupiter", "saturn", { from: Date.UTC(2020, 11, 1), to: Date.UTC(2021, 0, 1) });
console.log(great.time.toISOString(), great.angle?.toFixed(2), "degrees");
console.log(distance("earth", "mars", date).distanceAu.toFixed(2), "au now apart");
console.log(distanceRange("earth", "mars", { from: Date.UTC(1900, 0, 1), to: Date.UTC(2100, 0, 1) }).max.distanceAu.toFixed(2), "au at most");
console.log(conjunctions({ from: Date.UTC(2023, 0, 1), to: Date.UTC(2024, 0, 1), bodies: ["venus", "jupiter"], within: 2 }).length, "close approaches");
```

## The six functions

| Function | Gives |
|---|---|
| `nearest(target, options)` | the bodies closest to `target` on a date, closest first |
| `within(target, radius, options)` | every body within a radius, closest first |
| `closestApproach(a, b, { from, to })` | when two bodies come closest in a period, and how close |
| `conjunctions({ from, to, within, bodies })` | every close approach between every pair of bodies in a period, earliest first |
| `distance(a, b, date)` | the straight-line distance between two bodies on a date, in km and au |
| `distanceRange(a, b, { from, to })` | the minimum and maximum distance between two bodies over a period, each with its time |

Bodies are given by name, such as `"mars"`, `"moon"` or `"io"`, the same names as in the rest of the package. The search covers the Sun, the planets, dwarf planets, minor bodies and moons (a minor body's `kind` is `asteroid`, `centaur` or `comet`). Stars are not targets here; they are in [`/stars`](stars.md).

## The options

The options have the same meaning in every function, and the same names that the related packages use.

| Option | Meaning |
|---|---|
| `by` | `"sky"` (the default): the angle between the two bodies in the sky of the observer. `"space"`: the distance between their centres |
| `date` | a `Date` or milliseconds since 1970 (UTC); default now |
| `count` | how many to return: 5 by default, or all within `within` if that is given |
| `within` | only bodies this close: in degrees for `by: "sky"`, kilometres for `by: "space"` |
| `kind` | only this kind (`"planet"`, `"dwarf-planet"`, `"asteroid"`, `"centaur"`, `"comet"`, `"moon"` or `"star"`, which is the Sun), or a list of kinds |
| `bodies` | search only these bodies |
| `observer` | where the sky is seen from: the Earth's centre by default; `{ latitude, longitude, heightM }` for a place on the Earth; or a body's name (`"mars"`) for the sky of that body |

`/stars` can filter stars by `magnitude`. This package has no brightness data for bodies, so there is no `magnitude` option here.

## In the sky

`by: "sky"` gives the angle between the directions to the two bodies, from 0 to 180 degrees, as the observer sees them. It is computed with the arc tangent of the cross and dot products, so it is just as accurate near 0 (conjunction) and 180 (opposition) as at 90. The directions are astrometric, like JPL Horizons' RA and DEC: each body is where it was when its light left it (just over a second ago for the Moon, hours for Neptune), seen from the observer's present position. Aberration and light bending are not applied, because they shift two nearby bodies almost equally.

The Moon is so close that your location changes the answer by up to a degree, so give a location when the Moon is involved. On 27 December 2026 Ganymede is 2.3 degrees from the Moon as seen from Vancouver and 1.4 as seen from the Earth's centre.

```ts
import { nearest } from "@johnmorrisdotca/wakusei-planets/nearest";

const date = Date.UTC(2026, 11, 27, 16);
const centre = nearest("moon", { bodies: ["ganymede"], date })[0];
const vancouver = nearest("moon", { bodies: ["ganymede"], date, observer: { latitude: 49.28, longitude: -123.12 } })[0];
console.log(centre?.angle.toFixed(2), vancouver?.angle.toFixed(2));
console.log(nearest("earth", { observer: "mars", count: 1, date })[0]?.id, "is next to the Earth in the sky of Mars");
```

A body never appears in its own sky: the target is left out, as is the body you observe from (the Earth, for an observer on it). Asking for the observer's own body as a target in the sky throws a `RangeError`.

## In space

`by: "space"` gives the straight-line distance between the two centres on the date, in kilometres (`distanceKm`) and astronomical units (`distanceAu`). It is the geometry at one instant, with no light time. The observer is ignored.

## Closest approach and conjunctions

`closestApproach` and `conjunctions` follow the separation over time. They first scan the period in coarse steps, one fortieth of the faster body's orbital period and never more than two days (Io orbits in 1.8 days, so a search with Io steps about every hour; Mars with Jupiter steps every two days). Where the separation falls and then rises, a golden-section search narrows down the minimum to about a second (it stops when the interval is under half a second).

`closestApproach(a, b, { from, to })` returns the smallest separation in the period. If the separation only falls or only rises over the whole period, the smaller end is returned with `atEdge: true`. `conjunctions` returns every minimum for every pair of `bodies` that is within `within` (by default 5 degrees for the sky, and no limit for space), earliest first. The default bodies are the Sun and Mercury to Neptune, minus the body you observe from. The separation is between centres, so when one body passes in front of another (a transit or occultation) the minimum is a fraction of a degree, not zero.

```ts
import { conjunctions } from "@johnmorrisdotca/wakusei-planets/nearest";

const found = conjunctions({ from: Date.UTC(2026, 0, 1), to: Date.UTC(2027, 0, 1), within: 1 });
for (const one of found.slice(0, 5)) console.log(one.a, one.b, one.time.toISOString().slice(0, 16), one.angle?.toFixed(2));
```

## Distance, and how far apart two bodies get

`distance(a, b, date)` is a shortcut for `by: "space"` between any two bodies. It returns `{ a, b, time, distanceKm, distanceAu, uncertaintyKm }`; the date is a `Date` or milliseconds, and defaults to now. `distanceRange(a, b, { from, to })` scans the period like `closestApproach` and returns `{ a, b, min, max }`, each `{ time, distanceKm, distanceAu, uncertaintyKm, atEdge }`. The same golden-section search finds each turning point to within about a second (the maximum is found as the minimum of the negated distance). If the distance only falls or only rises over the period, the extreme is at an end and has `atEdge: true`.

```ts
import { distance, distanceRange } from "@johnmorrisdotca/wakusei-planets/nearest";

const { min, max } = distanceRange("earth", "mars", { from: Date.UTC(1900, 0, 1), to: Date.UTC(2100, 0, 1) });
console.log(min.time.toISOString().slice(0, 10), min.distanceAu.toFixed(3), "au;", max.time.toISOString().slice(0, 10), max.distanceAu.toFixed(3), "au");
console.log(Math.round(distance("jupiter", "io", Date.UTC(2026, 10, 8)).distanceKm), "km from Jupiter to Io");
```

### The planets, from 1900 to 2100

The table gives the minimum and maximum distance between each pair of planets over the 200 years, in astronomical units, with the year of each (`node scripts/distance-table.ts` prints it). A star after a year means the extreme is at the end of the period, not a turning point within it. The Earth and Mars come within 0.373 au on 27 August 2003 and are 2.676 au apart in 2066.

| Pair | Least (au) | Year | Greatest (au) | Year |
|---|---|---|---|---|
| Mercury and Venus | 0.261 | 2085 | 1.187 | 2059 |
| Mercury and Earth | 0.549 | 2061 | 1.452 | 2034 |
| Mercury and Mars | 0.966 | 1918 | 2.080 | 1908 |
| Mercury and Jupiter | 4.595 | 2010 | 5.810 | 2075 |
| Mercury and Saturn | 8.705 | 1915 | 10.379 | 1900 |
| Mercury and Uranus | 17.897 | 2051 | 20.486 | 2010 |
| Mercury and Neptune | 29.483 | 2041 | 30.656 | 1958 |
| Venus and Earth | 0.264 | 2093 | 1.736 | 1960 |
| Venus and Mars | 0.654 | 2052 | 2.394 | 2002 |
| Venus and Jupiter | 4.223 | 2070 | 6.182 | 2005 |
| Venus and Saturn | 8.295 | 1914 | 10.788 | 1900 |
| Venus and Uranus | 17.564 | 2050 | 20.818 | 2092 |
| Venus and Neptune | 29.083 | 2042 | 31.055 | 1959 |
| Earth and Mars | 0.373 | 2003 | 2.676 | 2066 |
| Earth and Jupiter | 3.949 | 1951 | 6.456 | 1945 |
| Earth and Saturn | 8.030 | 1914 | 11.051 | 1900 |
| Earth and Uranus | 17.290 | 2051 | 21.093 | 2093 |
| Earth and Neptune | 28.814 | 2041 | 31.324 | 1958 |
| Mars and Jupiter | 3.516 | 2000 | 6.887 | 1994 |
| Mars and Saturn | 7.418 | 1915 | 11.663 | 2019 |
| Mars and Uranus | 16.621 | 2049 | 21.759 | 2093 |
| Mars and Neptune | 28.304 | 1900 | 31.838 | 1983 |
| Jupiter and Saturn | 4.033 | 1921 | 15.241 | 1990 |
| Jupiter and Uranus | 12.849 | 2052 | 25.454 | 1920 |
| Jupiter and Neptune | 24.745 | 1907 | 35.393 | 1990 |
| Saturn and Uranus | 9.234 | 1988 | 29.633 | 2100* |
| Saturn and Neptune | 20.178 | 1989 | 40.007 | 2079 |
| Uranus and Neptune | 10.570 | 1994 | 49.879 | 2084 |

Each distance is accurate to about the uncertainty given in the result: a few thousand kilometres for the inner planets and tens of thousands for Jupiter and beyond. `test/nearest.test.ts` checks the minimum and maximum distances in 1900 to 2100 for three pairs (the Earth and Mars, Venus and the Earth, Jupiter and Saturn) against JPL Horizons. It takes Horizons' table of geometric vectors between the planets' centres (ten days of six-hour steps on either side of each turning point; `scripts/fetch-horizons-distance.py` records the queries in `test/data/horizons-distance.json`) and fits a parabola to find the extreme:

| Pair | Horizons | Here | Distance | Time |
|---|---|---|---|---|
| Earth and Mars, least | 2003-08-27 09:41, 0.37272 au | 09:51, 0.37271 au | 1,410 km | 10 min |
| Earth and Mars, greatest | 2066-08-25 00:36, 2.67633 au | 00:28, 2.67631 au | 2,145 km | 8 min |
| Venus and the Earth, least | 2093-12-17 10:40, 0.26433 au | 10:40, 0.26432 au | 1,020 km | 1 s |
| Venus and the Earth, greatest | 1960-06-21 23:15, 1.73598 au | 23:27, 1.73599 au | 1,095 km | 12 min |
| Jupiter and Saturn, least | 1921-07-26 20:13, 4.03311 au | 21:21, 4.03309 au | 3,950 km | 69 min |
| Jupiter and Saturn, greatest | 1990-10-01 07:59, 15.24084 au | 09:44, 15.24086 au | 2,025 km | 105 min |

In every case the distance is within the claimed uncertainty (between a tenth and a third of it). The times differ by minutes to an hour or two. At a turning point the distance is nearly flat, changing by only a few kilometres an hour, so a tiny difference in position moves the turning point noticeably earlier or later.

## Results

A sky result is `{ id, kind, angle, uncertaintyArcseconds }` and a space result is `{ id, kind, distanceKm, distanceAu, uncertaintyKm }`. A close approach is `{ a, b, time, atEdge, uncertaintySeconds }` with either the angle and `uncertaintyArcseconds` or the distances and `uncertaintyKm`. `time` is a `Date`.

The uncertainty is an estimate of what to expect from the models, not a guaranteed bound. It is each body's limit in the [accuracy tests](accuracy.md) (a planet's direction from the Sun, a moon's from its planet), converted to kilometres at the body's distance and combined. Errors that two bodies share cancel out. A moon and its planet share the planet's error, so Jupiter and Io are accurate to a fraction of an arc-second even though Jupiter's own position is only good to 3.6 arc-seconds. Likewise, the Earth's own error cancels between two bodies that are close together in its sky. `uncertaintySeconds` is the angle uncertainty divided by the speed at which the two move past each other, so a slow pair (Jupiter and Saturn, at 0.01 arc-seconds a second) has an uncertainty of minutes, while the Moon and a planet have seconds. Without `tables`, the moons of Jupiter and Saturn use the fitted orbits, and their uncertainty reflects that.

## Comparison with JPL Horizons

`test/nearest.test.ts` compares every event with Horizons' own tables, downloaded once (`scripts/fetch-horizons-approach.py` records each query in `test/data/horizons-approach.json`; the test needs no network). Horizons' RA and DEC are astrometric, from the Earth's centre, at one-minute steps (five for Venus and Jupiter). Its minimum is taken as the vertex of a parabola fitted to the squared separation around the smallest tabulated value. Measured on 8 November 2026:

| Event | Horizons | Here | Time | Angle |
|---|---|---|---|---|
| Jupiter and Saturn, the great conjunction | 2020-12-21 18:21:06, 0.10176° | 18:25:36, 0.10184° | 270 s | 0.27″ |
| Venus and Jupiter | 2023-03-02 05:05:18, 0.48915° | 05:05:41, 0.48900° | 23 s | 0.54″ |
| The Moon and Mercury, December 2026 | 12-07 19:49:59, 5.70071° | 19:50:00, 5.70086° | 1 s | 0.55″ |
| The Moon and Venus | 12-05 05:04:49, 6.59375° | 05:04:48, 6.59392° | 1 s | 0.61″ |
| The Moon and Mars | 12-28 13:29:22, 4.73649° | 13:29:29, 4.73689° | 7 s | 1.45″ |
| The Moon and Jupiter | 12-27 16:26:11, 1.38067° | 16:26:11, 1.38056° | 0.2 s | 0.40″ |
| The Moon and Saturn | 12-18 04:37:58, 6.17202° | 04:37:50, 6.17212° | 7 s | 0.33″ |
| The Moon and Uranus | 12-22 02:49:30, 5.16230° | 02:49:24, 5.16253° | 7 s | 0.80″ |
| The Moon and Neptune | 12-17 16:59:52, 4.62811° | 16:59:51, 4.62788° | 1 s | 0.85″ |

The angle is within 1.5 arc-seconds in every case, which matches the planets' own accuracy. The time is within a few seconds for the Moon, which crosses the sky at half a degree an hour, and within 270 s for the great conjunction: Jupiter and Saturn approach each other at only 0.01 arc-seconds a second, so 0.27 arc-seconds corresponds to 270 seconds. The test holds each event to a limit slightly above these figures and checks that the claimed uncertainty covers the difference. An observer's location is checked too: for the Moon and Venus seen from Vancouver, over a table of 25 half-hours, the result is within 0.9 arc-seconds of Horizons' topocentric table (using the Earth's centre would be 0.85 degrees off). Distances are checked against Horizons vectors on 60 dates from 1800 to 2200: the distance from the Earth to each planet is within its claimed uncertainty on every date, at worst two thirds of it.

The search is checked against a brute-force scan at one-minute steps (the minimum agrees within a minute and a hundred-thousandth of a degree), and the `conjunctions` list against a six-hourly scan of each pair, which finds the same events.

## Performance

`node scripts/bench-nearest.ts` times each search and reports the median of five runs on one machine (Node 24, an Apple laptop):

| Search | Time |
|---|---|
| `nearest`, one body against all 46 others, one date | 1 ms |
| `closestApproach`, Venus and Jupiter, one year | 2 ms |
| `conjunctions`, the Sun and the planets (28 pairs), one year | 18 ms |
| `conjunctions`, the Moon, Venus, Mars and Jupiter, one year | 46 ms |
| `conjunctions`, Jupiter and its four moons, one year | 1.1 s |

Each body's position is computed once per step, however many pairs it is in, so the cost grows with the number of bodies, not its square. What matters is the step size: because of Io, a year's search of the Galilean moons takes about a hundred times as long as a year of the planets. Pass a `within` that suits your question, a short `bodies` list and, for moons, a period of a few years at most.

## Limits

- Accuracy is that of the package: planets to a few arc-seconds and moons to a degree or two on their orbits (see [accuracy](accuracy.md)), so the angle between two moons is no more accurate than that.
- The scan can miss two minima of one pair that are closer together than its step, which no pair of these bodies has. A pair with a retrograde loop (such as Mars and Jupiter) is stepped at two days or less.
- Distances ignore light time, and sky angles ignore aberration and light bending.
- Positions outside 1800 to 2200 are less accurate, and a dwarf planet outside its table's years uses the osculating elements of one epoch. The uncertainty reflects this (degrees rather than arc-seconds).
- A target must be a body in this package. For the nearest stars to a planet, or the constellation a planet is in, use `/stars` and the packages with constellation data.
