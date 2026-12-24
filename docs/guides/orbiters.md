---
title: The orbiters of the Moon and Mars
section: how-to
order: 18
description: "Where thirteen spacecraft orbiting the Moon and Mars are at a given time, from mean elements fitted to JPL Horizons, with their numbers and facts, and a clear statement of which paths are tracked, modelled or missing."
---

`/orbiters` covers the working spacecraft around the Moon and Mars: Lunar Reconnaissance Orbiter, Chandrayaan-2, Danuri, ARTEMIS P1 and P2 and CAPSTONE at the Moon; and Mars Reconnaissance Orbiter, 2001 Mars Odyssey, MAVEN, Mars Express, ExoMars Trace Gas Orbiter, Hope and Tianwen-1 at Mars. For each, it gives the position at a given time, orbital numbers and facts. Deep-space craft (Voyager, New Horizons, Webb and others) are in [Spacecraft](spacecraft.md); the Earth's satellites are covered by chikyu-earth.

```ts
import { ORBITER_IDS, orbiterFacts, orbiterNumbers, orbiterPosition, orbiterStatus } from "@johnmorrisdotca/wakusei-planets/orbiters";

const now = Date.UTC(2026, 10, 11, 12);
for (const id of ORBITER_IDS) {
  const facts = orbiterFacts(id);
  const numbers = orbiterNumbers(id, now);
  console.log(facts.name.en, facts.centre, orbiterStatus(id, now), numbers ? `${numbers.altitudeKm.toFixed(0)} km up at ${numbers.speedKmS.toFixed(2)} km/s` : "no path");
}
const [x, y, z] = orbiterPosition("lro", now);
console.log("LRO is", Math.hypot(x, y, z).toFixed(0), "km from the Moon's centre");
```

## Where the paths come from

Each path is a Kepler ellipse around the body, in the body's equatorial frame (its IAU pole), with the node and periapsis drifting at fitted rates. That is nine numbers per craft, fitted by `scripts/make-orbiter-data.py` to JPL Horizons' track over the last days before the read date (7 days for the low orbits, 10 for Mars Express and Hope, 14 for ARTEMIS). The script is run by hand by the maintainer, about monthly or after a manoeuvre, never on a timer, and the page never calls a server. In the body's frame, a low orbit keeps a constant inclination while its node rotates steadily around the pole. In the ecliptic frame both would vary (TGO's inclination by tens of degrees a month) and no ellipse would fit, so the inclination in the elements is relative to the body's equator, as the agencies give it. Positions are returned in kilometres from the body's centre, in ecliptic J2000 coordinates, on the same axes as `/roadster`; `eclipticToScene` from `/space` converts them to the space view's.

On time scales: a `Date` is UTC, while Horizons' vectors and the fitted epoch (`epochJd`) are TDB. The package adds 69.184 s (37 s of TAI - UTC plus 32.184 s of TT - TAI; TDB - TT is under 2 ms) before using an epoch. Without this, every craft would lag its true position by about 69 s of motion: 110 km for LRO, 235 km for MRO.

`orbiterElements(id)` returns the elements along with:

- the window they were fitted over (`validFrom` to `fitUntil`);
- the last day the ellipse is extrapolated to (`validUntil`);
- the day Horizons was read (`retrieved`, the age of the elements);
- how far Horizons' tracking data reached (`trackedUntil`);
- the error against Horizons over the fit window (`fitErrorKm`) and over the days after it (`predictedErrorKm`), each as median and worst.

Both errors are measured by the script, in kilometres:

| Craft | Tracked: median, worst | Predicted: median, worst |
|---|---|---|
| LRO | 11, 26 | 92, 206 |
| Chandrayaan-2 | 12, 38 | 112, 244 |
| Danuri | 7, 35 | 74, 225 |
| MRO | 10, 27 | 11, 32 |
| Odyssey | 9, 15 | 19, 49 |
| Mars Express | 7, 19 | 8, 28 |
| TGO | 8, 16 | 9, 28 |
| Hope | 4, 12 | 14, 28 |

A mean ellipse cannot follow ARTEMIS P1 and P2, which the Earth pulls around (errors of about 3,000 km on a 10,000 km orbit), so they are marked `modelled`. These figures are from the file read on 2026-11-12; the script rewrites them.

## Tracked, predicted, modelled, none

`orbiterStatus(id, when)` says how much to trust a position at a given time, so that a page can show it next to the craft:

| Status | Meaning |
|---|---|
| `tracked` | within the window the ellipse was fitted over, up to `fitUntil`: the error against Horizons there is `fitErrorKm` |
| `predicted` | after that window, for the same number of days again: the same ellipse extrapolated, with the error, measured the same way, in `predictedErrorKm` (two to five times larger for the low orbits) |
| `modelled` | a mean orbit only: outside both periods, a craft whose ellipse error exceeds the limit, or one whose tracking has ended (MAVEN, lost in December 2025 and ended by NASA in 2026, keeps its last orbit) |
| `none` | no path: CAPSTONE's near-rectilinear halo orbit is not an ellipse and its mission is complete; Tianwen-1's only public record is a track of its cruise made by volunteers, which ends at arrival |

`tracked` means the ellipse follows Horizons' track over the fit window. That track is the agency's measurement or, for the last days before the read date, its prediction (`trackedUntil` says where the tracking data ended). Never present a guess as live data. A `modelled` craft is drawn dim, as is a `predicted` one whose worst error after the fit (`predictedErrorKm.max`) is over 2 per cent of the body's mean radius, about 35 km at the Moon and 68 km at Mars (`orbiterDim(id, when)`, `ORBITER_DIM_SHARE`). Each is labelled with its status and error (`orbiterNumbers(id, when).errorKm`: the worst error for that status, or `null` when modelled). A craft with status `none` has facts but no marker.

## Numbers and facts

`orbiterNumbers(id, when)` gives the altitude above the body's mean surface, the speed, period and inclination to the body's equator. `orbiterPath(id, when, points)` gives points for drawing one orbit, and `orbiterSpeed` gives just the speed. `orbiterFacts(id)` (and `ORBITER_FACTS`) holds the names in English and Japanese, a short name for a button or label (`LRO`, `TGO`), the operator, the launch (date, rocket, site), the listed instruments, a one-line description written for this package and the mission state (`flying` or `ended`, with a note). Every fact comes from the craft's JPL Horizons object page, read on the date given in `NOTICE.md`; facts the page does not give are omitted.

## Ground track and next pass

```ts
import { orbiterElements, orbiterGround, orbiterGroundTrack, orbiterNextPass } from "@johnmorrisdotca/wakusei-planets/orbiters";

const now = Date.UTC(2026, 10, 12);
const below = orbiterGround("mro", now)!;
console.log("MRO is over", below.lat.toFixed(1), below.lon.toFixed(1));
const trip = orbiterElements("mro")!.periodDays * 86_400_000;
console.log(orbiterGroundTrack("mro", now, now + trip, 120).length, "points of one trip's ground track");
// Jezero crater, where Perseverance landed (a place from /places fits)
const pass = orbiterNextPass("mro", { lat: 18.4446, lon: 77.4508 }, now)!;
console.log("next over Jezero at", new Date(pass.highest).toISOString(), pass.elevationDeg.toFixed(0), "degrees up,", pass.status);
```

`orbiterGround(id, when)` is the point directly below the craft (planetocentric latitude and east longitude), based on the body's IAU pole and prime meridian; the Moon's small librations (wobbles of a degree or two) are ignored. `orbiterGroundTrack(id, from, to, points)` is the line of those points. Because the body rotates beneath the orbit, each orbit crosses the equator further west (about 27 degrees per orbit for MRO). `orbiterNextPass(id, place, when, { minElevationDeg, withinDays })` finds the first time from `when` that the craft rises above `minElevationDeg` (10 by default) as seen from a place on the body's mean sphere. It returns the rise, the highest point with its elevation, and the set, searching up to `withinDays` ahead (30 by default: a polar orbit around the slowly rotating Moon returns over a place about every two weeks). If the craft is already up at `when`, that pass is returned. A low orbiter stays up for two or three minutes; Hope, far out, for hours. A pass well beyond the data's dates is computed on a `modelled` path, and its `status` says so.

## Refreshing

```sh
pnpm orbiters:refresh
```

That runs `python3 -I scripts/make-orbiter-data.py --brief --cache ~/.cache/wakusei-planets/horizons-orbiters` and prints one line per craft: its status, its worst error over the fit and after it, and the dates they cover (without `--brief` the script also prints its working). The fits stay good for a week or two after they are read, so the maintainer runs the script by hand about once a month and releases a patch. No workflow runs it, and a page never calls a server for the data. It makes four requests per craft (the object page, the fit window, the days after it, and four test points at UTC calendar dates), two seconds apart, one at a time, with a generic User-Agent. The cache is outside the repository, so a second run fetches nothing again. The script prints each fit's error and reports which craft Horizons no longer tracks. It rewrites `src/data/orbiters.ts` and the test points in `test/data/orbiters-horizons.json`, and `pnpm test` checks every craft against them.

## In the space view

`<wakusei-space orbiters>` (or `space.orbiters = true`) draws each craft that has a path as a small dot at its tabulated position for the date shown, scaled with its body in both scales, on its orbit line and labelled with its name in the page's language. They appear once the Moon or Mars is at least 24 CSS pixels in radius on screen (any smaller and the dots would sit on top of the body's own). A path that `orbiterDim` calls dim (`modelled`, or `predicted` with a large error) is drawn dim, and a craft with status `none` is not drawn. The layer is off by default, and its code loads the first time it is shown. `stats.orbiters` reports what was drawn: the number of craft, each one's status, which are dim, and the number of orbit lines and ground track points.

- `orbiter="mro"` (or `space.orbiter`) selects one craft and draws its line brighter.
- `orbiter-lines="all|chosen|none"` (or `space.orbiterLines`) draws every craft's orbit line (the default), only the selected one's, or none. This is separate from `orbits`, which controls the planets' and moons' lines.
- `orbiter-track` (or `space.orbiterTrack = true`) draws the selected craft's ground track on its body, from one orbit before the time shown to one orbit after.
- To ride along with a craft, use `space.ride(orbiterRidePoint("lro"), { around: "moon" })`, which puts the camera at the craft looking at the Moon ([Riding along](ride-along.md)).

The demo's Orbiters switch opens a row of craft grouped by body (using the short names, `orbiterFacts(id).short`), the line and track switches, a ride along with the selected craft, and a card with its facts, numbers, the source and end date of its path, and its next pass over the Apollo 11 or Perseverance landing site. All of these are saved in the URL.

`space.paint = { id: "lro", length: "1d", swath: "track" }` paints that craft's ground track on the body it orbits. `length` is `1d` (the default), `1w` or `1m`, in the view's clock time. `swath` is `track` (the point under the craft) or `coverage` (the ground from which the craft is at least 10° above the horizon). `space.clearPaint()` removes it, and choosing another craft clears the old trail. Paint older than `length` fades out. The line is interpolated between frames, so it stays continuous with a fast clock and paints backwards when the clock runs backwards. While time moves, one picture is uploaded per frame; nothing is uploaded at rest. With paint off, nothing is uploaded either, and the picture and its sphere are released from the graphics card. Samples are taken at most a third of an orbit apart, so the line follows the orbit at any clock speed. The date line splitting and swath radius functions are in `@johnmorrisdotca/wakusei-planets/ground-track`, which needs no DOM or three.js.
