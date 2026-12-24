---
title: The asteroid belts and the Kuiper belt
section: how-to
order: 17
description: Seven belts of real small bodies (including the main belt, Hildas, Jupiter Trojans, Centaurs and Kuiper belt) in the space view, one draw call each, with a flight into the main belt and the same data for server use.
---

[日本語](ja/belts.md)

`<wakusei-space>` draws the belts by default: a few thousand numbered small bodies from NASA/JPL's Small-Body Database, each on its real orbit for the date shown, in seven belts with seven colours. Zoom out to the whole solar system and the main belt appears as a band between Mars and Jupiter, the Trojans as two swarms on Jupiter's orbit and the Kuiper belt beyond Neptune. `@johnmorrisdotca/wakusei-planets/belts` provides the same data without the view.

| Belt | What it is | Known | Drawn |
|---|---|---|---|
| `main` | between Mars and Jupiter, 2.1 to 3.3 au from the Sun | 1,429,419 | 1,300 |
| `hilda` | locked to Jupiter, 3.9 to 4.1 au out | 7,929 | 220 |
| `trojan` | two swarms on Jupiter's orbit, 5.2 au from the Sun, 60 degrees ahead and behind | 16,472 | 520 |
| `centaur` | icy bodies on orbits that cross the giant planets, 5 to 30 au | 1,087 | 200 |
| `classical` | Kuiper belt objects on nearly circular orbits, 39 to 48 au | 3,000 | 300 |
| `resonant` | in resonance with Neptune, 36.4 to 62.6 au (the plutinos are 3:2) | 2,306 | 500 |
| `scattered` | long, tilted orbits flung outwards by Neptune, with semi-major axes from 30 to 2687 au | 2,266 | 300 |

*Known* is the database's count on 2026-11-10 (1,580,096 asteroids in total, 895,910 of them numbered). *Drawn* is the number of brightest numbered bodies shown from each belt, which is all that a few thousand dots can honestly represent. The Hildas and the three Kuiper belt groups are selected by their orbital elements (a true resonance depends on libration, which the elements alone cannot show). Ceres, Vesta, Pallas, Chiron, Pholus, Pluto and the other dwarf planets are drawn as separate bodies, so they are not repeated in a belt. The Oort cloud has no orbits to draw; on the compressed scale the view shows its inner edge, about 2,000 au out, as a shell of three labelled circles.

## In the view

```html
<wakusei-space scale="true"></wakusei-space>
<script type="module">
  import "@johnmorrisdotca/wakusei-planets/space/element";
  const space = document.querySelector("wakusei-space");
  space.belts = ["main", "trojan"]; // only these two; `[]` (or belts="off") for none
</script>
```

Each belt is one instanced draw call: the graphics card computes every body's position from its elements and the date, so advancing the clock costs no CPU, and a view at rest draws nothing. The elements are a separate chunk (about 70 kB gzipped) that the view fetches the first time it draws the belts, so the page and element do not include it. The belts are the package's own source in the data door (`wakusei-belts`), credited along with the pictures and positions ("NASA/JPL Small-Body Database", public domain). They are still drawn with `data="own"` and are not listed in `space.sources`. The `belts` attribute matches the property: `belts="off"`, or names separated by spaces.

## Flying through a belt

`enterBelt()` flies the camera into a belt. The camera moves to a point in the middle of the belt on a circle around the Sun, tilted six degrees to the ecliptic so that it passes through the belt's thickness. It faces the direction of travel with ecliptic north up, and dragging looks around. The flight uses true scale, because the compressed scale cannot map a camera moving among the bodies. It moves at 0.3 au per simulated day, about thirty times faster than the bodies, so they drift past; at the demo's speed of an hour a second, a lap of the main belt takes about twenty minutes.

```js no-run
const space = document.querySelector("wakusei-space");
space.enterBelt("main"); // or "hilda", "trojan", "centaur", "classical", "resonant", "scattered"
space.addEventListener("wakusei-ride", () => console.log(space.flyingThrough)); // "main", then null after leaveBelt()
space.leaveBelt();
```

A line of text on the view, in the element's `lang`, says how many bodies are known, that neighbours are typically a few million kilometres apart (about ten Moon distances in the main belt; the Moon is 384,400 km from the Earth), that the space is almost entirely empty, and that the dots are only the brightest few, enlarged so you can see them. The point is to show the real spacing: the belt is not a crowded field of rocks.

## Server and script use

The belts entry point is pure, with no page or three.js needed.

```ts
import { beltDensity, beltNote, beltPositions, beltSpacing, loadBeltBodies } from "@johnmorrisdotca/wakusei-planets/belts";

const bodies = await loadBeltBodies(); // every belt, the brightest first in each
const jd = 2461350.5; // a Julian date, TT
const main = bodies.filter((body) => body.belt === "main");
const place = beltPositions(main, jd); // x, y, z in au for each: heliocentric, ecliptic of J2000
console.log(main.length, place.length / 3);

const density = beltDensity(bodies, jd, { from: 1, to: 6, bins: 5 }); // how many in each slice of distance, and to the cubic au
console.log(density.count.join(", "));

const spacing = beltSpacing("main", bodies, jd); // kilometres between neighbours
console.log(Math.round(spacing.known / 1e6), "million km apart if only the known bodies were there");
console.log(beltNote("main", spacing, "en"));
```

`BELTS` has each belt's names, colour, counts and edges (`innerAu` and `outerAu`, semi-major axes, matching the figures above; the Trojans have 5.2 au for both edges, and the scattered belt's 2687 au is the semi-major axis of 2014 FE72, the most distant body included, not a sharp edge). `BELT_TOTALS` holds the database's counts, where `all` counts every asteroid rather than summing the seven belts. `parseBeltRows` reads the data text, `beltsSource()` provides the belts as a data door source for another view, and `beltFlight(belt)` returns the point the flight follows (the `RidePoint` that `space.ride(point, { around: "sun", look: "ahead" })` accepts). Orbits are two-body ellipses from each body's elements at JD 2461200.5 (2026-06-09), without planetary perturbations. They are good to about a degree for a few years either side and worse further from the epoch (the Trojans and Hildas, in resonance with Jupiter, drift first). The data is generated by `scripts/make-belts-data.py` from a few Small-Body Database queries, listed in NOTICE.md.
