---
title: Starman and the Tesla Roadster
section: how-to
order: 18
description: "Where the Tesla Roadster launched on the first Falcon Heavy is on any date from 2018 to the start of 2036, with its distances, speeds, orbit and notable events, from a 20 kB table of JPL Horizons state vectors."
---

`/roadster` tells you where the Tesla Roadster, with Starman at the wheel, is on a given date, along with its orbital numbers. SpaceX launched the car on the first Falcon Heavy on 6 February 2018, into orbit around the Sun. The path is a table of JPL Horizons state vectors (position and velocity, target `-143205`), interpolated with cubic Hermite splines. It runs anywhere, without a DOM, three.js or a loading step, and the table (about 20 kB gzipped) belongs to this entry point only, so a page that does not import `/roadster` does not download it. The same car is `roadster` in `/spacecraft` (`findSpacecraft("tesla")` or `findSpacecraft("スターマン")`), where the 20 kB table loads only with `loadSpacecraft("roadster")` and `spacecraftPosition("roadster", date)` matches `roadsterPosition(date)`.

```ts
import { ROADSTER, roadsterPosition, roadsterStats } from "@johnmorrisdotca/wakusei-planets/roadster";

const day = new Date("2026-11-11T12:00:00Z");
const stats = roadsterStats(day);
console.log(ROADSTER.name.en, "is", stats.sun.au.toFixed(2), "au from the Sun and", Math.round(stats.earth.km / 1e6), "million km from the Earth");
console.log("it moves at", stats.speed.sun.toFixed(1), "km/s, has made", stats.orbitsCompleted, "orbits and is", stats.daysSinceLaunch.toFixed(0), "days old");
console.log("x, y, z in km:", roadsterPosition(day).map((km) => Math.round(km)).join(", "));
```

## Time span and accuracy

The table runs from 2018-02-07 02:58:50 UTC (about six hours after launch, where Horizons' record starts) to 2036-01-01 02:58:50 UTC. `ROADSTER.record` holds both ends in milliseconds since 1970. As with the spacecraft, a date outside this range throws a `RangeError` naming the date and the range. `ROADSTER_ACCURACY` gives the figures: the range, the 10 days between rows and the worst interpolation error.

| Where | Rows | Worst error against Horizons' own record |
|---|---|---|
| The first day (the Earth's pull still bends the path) | 2 hours apart | 755 km |
| Day 1 to day 10 | a day apart | 62 km |
| Day 10 to the end | 10 days apart | 645 km |

The 10-day step is the largest, of those tried from 5 days upwards, that keeps the worst error under 80 per cent of 1,000 km. It was checked against every day of the range, every hour of the first 13 days and every hour around the Mars passes of October 2020 and April 2035. On 15 dates that fall between rows (from `test/data/roadster-horizons.json`), the position was within 629 km of Horizons and the velocity within 2 metres a second. Over the whole record, the velocity (the slope of the interpolation) is within 2.3 metres a second of Horizons' after the first day, and within 115 metres a second during it.

That is only the interpolation error, which is small compared with the other one: **the path itself is a prediction.** Horizons' solution (s11) is a fit to 374 telescope observations from February and March 2018, with the push of sunlight on the car estimated from them as a single number. The car has not been tracked since. The real car drifts from the predicted path, more the further you are from 2018. A close approach in 2035 is a prediction, not a certainty.

## Functions

| Function | Gives |
|---|---|
| `ROADSTER` | the names in English and Japanese (`name`, `car`), the launch, Horizons' number, the span |
| `roadsterPosition(when)` and `roadsterPositionAu(when)` | x, y, z from the Sun in kilometres, or in astronomical units (the unit `heliocentric` gives the planets in), in the J2000 ecliptic frame |
| `roadsterVelocity(when)` and `roadsterSpeed(when)` | the velocity relative to the Sun in km/s, and its length |
| `roadsterStats(when)` | distance from the Sun, the Earth and Mars in km, miles and au with the light time; speed relative to each; days since launch; orbits made; the period now; the closest approaches before and after |
| `roadsterElements(when)` | the osculating orbit: semi-major axis, eccentricity, inclination, node, argument of perihelion, anomalies, period, perihelion and aphelion distances |
| `roadsterApproaches("earth" or "mars")` | every closest approach under one astronomical unit inside the span, with date and distance |
| `roadsterEvents()` | the launch, the approaches, each perihelion and each aphelion, in date order, named in English and Japanese |
| `roadsterSeries(from, to, stepMs)` | the distances from the Sun, the Earth and Mars and the speed at equal steps, for a chart |

The Earth and Mars positions come from the package (`heliocentric`), and no distance is corrected for light travel time. On the 15 test dates, the distances from the Earth and Mars were within 2,000 km of Horizons' vectors from those bodies, and the relative speeds within 1 metre a second. The orbit's period and shape are derived from the state vector and the Sun's gravitational parameter, and match Horizons' osculating elements to 0.03 days in period and 0.02 degrees in the angles.

The number of orbits is the angle swept around the Sun since launch divided by a full turn, with the first six hours (before the table starts) counted at the first row's rate (under a thousandth of an orbit). The osculating period is about 557 days and varies slightly from day to day as the planets pull on the car.

## Notable events

```ts
import { roadsterApproaches, roadsterEvents } from "@johnmorrisdotca/wakusei-planets/roadster";

for (const event of roadsterEvents().slice(0, 8)) {
  const km = event.distanceKm === undefined ? "" : ` ${(event.distanceKm / 149597870.7).toFixed(3)} au`;
  console.log(new Date(event.date).toISOString().slice(0, 10), event.name.en + km);
}
const mars = roadsterApproaches("mars").find((a) => new Date(a.date).getUTCFullYear() === 2020)!;
console.log("Mars, 2020:", new Date(mars.date).toISOString(), (mars.distanceKm / 149597870.7).toFixed(4), "au");
```

The close approach to Mars on 7 October 2020 is at 06:28 UTC, 0.0495 au, matching Horizons: its table of the object's encounters gives 2020 Oct 07.268 and 0.049505 au. An approach is a minimum in the centre-to-centre distance that is under one astronomical unit; the launch and the last days of the range are not counted. Perihelion and aphelion are where the distance from the Sun is smallest and largest. The closest pass of all, on 22 April 2035, also matches Horizons: the package gives 08:31 UTC at 0.01600 au, and Horizons' table 2035 Apr 22.355 and 0.015980 au (the dates agree within 3 minutes). That is 17 years after the observations the path was fitted to, so it is a prediction.

Each event has `kind`, `date`, `name` (`en` and `ja`) and, for an approach, a perihelion or an aphelion, `distanceKm`. A page can list them and jump to `date`.

## A chart

```ts
import { roadsterSeries } from "@johnmorrisdotca/wakusei-planets/roadster";

const week = 7 * 86_400_000;
const { times, earthKm, marsKm, sunKm, speed } = roadsterSeries(Date.UTC(2018, 2, 1), Date.UTC(2026, 10, 11), week);
console.log(times.length, "weeks; nearest to the Earth", Math.round(Math.min(...earthKm) / 1e6), "million km, to Mars", Math.round(Math.min(...marsKm) / 1e6), "million km");
console.log("fastest", Math.max(...speed).toFixed(1), "km/s, furthest from the Sun", (Math.max(...sunKm) / 149597870.7).toFixed(3), "au");
```

A series holds at most 100,000 moments; a larger one throws a `RangeError` that asks for a larger step.

## Data sources

The path comes from JPL Horizons (target `-143205`, Sun-centred, ecliptic J2000), fetched on 2026-11-11 by `scripts/make-roadster-data.py`, which also measures the error and writes `src/data/roadster.ts`. NASA data is a US government work in the public domain, as [NOTICE.md](../../NOTICE.md) notes. The launch time and names come from Horizons' notes on the object.

## In the space view

`<wakusei-space roadster>` (or `space.roadster = true`) draws the car in the solar system view: a small marker at its tabulated position for the date shown, mapped like the planets in both scales, on its orbit line (about one orbit of the Sun, from the table), labelled in the page's language (`Starman`, `スターマン`). It is off by default, and the table is fetched only the first time the car is shown. Outside the record (before launch or after 2035) nothing is drawn. As always, the view redraws only when something changes. `stats.roadster` reports whether the car was drawn, its position (in Earth radii from the Earth's centre) and its size on screen. Clicking its name fires `wakusei-body-click` with `{ id: "roadster" }`, but the view does not move, since it cannot focus on the car.
