---
title: Asteroids and distant small bodies
section: how-to
order: 19
description: "About a hundred asteroids, centaurs and trans-Neptunian objects from JPL's Small-Body Database: orbits, sizes, visiting spacecraft and positions on any date, from a 17 kB table that only /asteroids includes."
---

`/asteroids` has 101 small bodies: the largest main-belt asteroids, those spacecraft have visited (Itokawa, Ryugu and more), well-known near-Earth asteroids (Apophis, 2024 YR4, Phaethon), Jupiter trojans (the Lucy mission's targets, Hektor, Achilles), centaurs and trans-Neptunian objects. Each record has the orbit (osculating elements at one epoch, from JPL's Small-Body Database, read on 2026-11-11), and, where the source gives them, size, spin, brightness and colour class, plus missions and year of discovery. It runs anywhere, with no DOM, three.js or loading step. The table (about 17.4 kB gzipped) belongs to this entry point only, so a page that does not import `/asteroids` does not download it.

```ts
import { asteroidDistances, asteroidPositionAu, findAsteroid } from "@johnmorrisdotca/wakusei-planets/asteroids";

const itokawa = findAsteroid("Itokawa")!;
const day = new Date("2026-11-11T12:00:00Z");
const d = asteroidDistances(itokawa, day);
console.log(itokawa.name.en, itokawa.name.ja, "is a", itokawa.group, "asteroid, found in", itokawa.discoveryYear, "and visited by", itokawa.missions[0]!.name);
console.log("it is", d.sunAu.toFixed(2), "au from the Sun and", d.earthAu.toFixed(2), "au from the Earth;", d.lightMinutes.toFixed(1), "light minutes");
console.log("x, y, z in au:", asteroidPositionAu(itokawa, day).map((au) => au.toFixed(3)).join(", "));
```

## What is in the set

| Kind | Bodies | Examples |
|---|---|---|
| `main-belt` | 38 | Hygiea, Interamnia, Psyche, Gaspra, Ida, Lutetia, Šteins |
| `near-earth` | 27 | Itokawa, Ryugu, Apophis, 2024 YR4, Phaethon, Didymos, Kamo`oalewa |
| `trojan` | 16 | Hektor, Achilles, Patroclus, Eurybates, Polymele, Leucus, Orus |
| `centaur` | 7 | Chariklo, Nessus, Asbolus |
| `trans-neptunian` | 13 | Salacia, Varuna, Ixion, Varda, Albion, Leleākūhonua |

Near-Earth asteroids also have a `group`: Atira (1 body), Aten (4), Apollo (19) or Amor (3). Bodies the package already covers are not repeated. Ceres, Pallas, Vesta, Eros, Bennu, Arrokoth, Chiron, Pholus, Halley, Pluto and the dwarf planets Orcus, Haumea, Quaoar, Makemake, Gonggong, Eris and Sedna have their own, more detailed tables, so the largest asteroid here is Hygiea, the fourth largest. `hazardous` is JPL's flag for potentially hazardous asteroids. `H`, `diameterKm`, `albedo`, `rotationHours`, `spectral` and the discovery year are omitted where the source does not give them.

## Functions

| Function | Gives |
|---|---|
| `ASTEROIDS` and `asteroidList()` | every record |
| `asteroidsOfKind(kind, group?)` | the bodies of one kind, or of one near-Earth group |
| `findAsteroid(query)` | a record by id, number, designation, English or Japanese name (case, accents and spaces do not matter) |
| `asteroidPositionAu(body, when)` and `asteroidPosition(body, when)` | x, y, z from the Sun in astronomical units (the unit of `heliocentric`) or kilometres, in the J2000 ecliptic frame |
| `asteroidDistances(body, when)` | distance from the Sun and the Earth in au, km and lunar distances, and the light time |
| `asteroidOrbitPoints(body, count)` | points around the whole orbit, for drawing a line |
| `asteroidPeriodDays(body)` | the period in days |
| `asteroidFromElements(name, elements)` | a record for your own body, with its kind determined from the orbit |
| `asteroidAsSmallBody(body)` | the same orbit as the data door's `SmallBody`, to draw it with the points of `<wakusei-space>` |

```ts
import { asteroidFromElements, asteroidOrbitPoints, asteroidsOfKind } from "@johnmorrisdotca/wakusei-planets/asteroids";

for (const a of asteroidsOfKind("near-earth", "Aten")) console.log(a.name.en, a.hazardous ? "(potentially hazardous)" : "");
const mine = asteroidFromElements("2026 XX", { epochJd: 2461200.5, a: 1.8, e: 0.4, i: 12, node: 80, peri: 120, ma: 10 });
console.log(mine.kind, mine.group, asteroidOrbitPoints(mine, 90).length, "points on its orbit");
```

## In the space view

With the `asteroids` option, `<wakusei-space>` draws the 101 bodies as points and names those near the camera. `space.goTo("itokawa")` then moves the camera to a body, and `space.ride("apophis")` rides along with one, at true scale. With the option off, or with an unknown id, these throw a `RangeError` that says why. [The space view](space-view.md) has the details, including measured cost.

## Accuracy

Motion is two-body: Kepler's equation solved from the elements with the package's own solver, with no planetary perturbations. At the epoch (2026-06-09) positions agree with JPL Horizons to under 0.0000001 au, and the error grows away from it. On 16 bodies of every kind, at five times from a year before to a year after each epoch, the worst error against Horizons (which includes the planets) was 0.001 au (150,000 km) within half a year and 0.004 au (600,000 km) within a year. Main-belt asteroids were the worst, and the others stayed under a quarter of that. `ASTEROID_ACCURACY` has the figures. Beyond a year, or near a planet, treat positions as approximate: a close approach in 2029 cannot be computed from 2026 elements (Apophis' Earth flyby is in `/approaches`).

Each set of elements is osculating at one epoch, 2026-06-09 for all of them. 2018 AG37's own solution has a different epoch, so its elements are Horizons' osculating elements for that date. `ASTEROIDS_FETCHED` is the date the records were read; orbits improve as bodies are observed further.

## Data sources

Orbits and physical figures come from the Small-Body Database Query API and discovery dates from its lookup API, fetched on 2026-11-11 by `scripts/make-asteroids-data.py`, which also measures the error against Horizons and writes `src/data/asteroids.ts`. NASA data is a US government work in the public domain, as [NOTICE.md](../../NOTICE.md) notes. The missions and their years are plain facts; visits still to come are marked `planned`.
