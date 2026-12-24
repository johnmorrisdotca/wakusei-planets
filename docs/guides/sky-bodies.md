---
title: Where the planets are in the sky
section: how-to
order: 34
description: The Sun, Moon and planets at a given time and place, as plain data, with right ascension and declination (of date and J2000), ecliptic longitude and latitude of date, magnitude, size, phase, elongation, azimuth and altitude.
---

`skyBodies(when, observer?)` from `@johnmorrisdotca/wakusei-planets/sky-bodies` reports where the Sun, the Moon, the seven other planets and Pluto are in the sky at a given time: position, brightness, size, how much of the disc is lit and distance from the Sun in the sky, plus, if you give a place, where to look and whether the body is up. It is a pure function: you pass the time in, it reads no clock and needs no DOM or three.js. It uses the package's own positions (the `/suncalc` sky engine for the Sun and Moon, VSOP87B with light time and aberration for the planets, and a table for Pluto), with no second model.

```js
import { skyBodies } from "@johnmorrisdotca/wakusei-planets/sky-bodies";

// Where the Sun, the Moon and the planets are over Tokyo at 21:00 on 21 June 2026 (12:00 UTC): plain data, no browser, no clock read.
const sky = skyBodies(Date.UTC(2026, 5, 21, 12), { latitude: 35.69, longitude: 139.69, heightM: 40 });
const up = sky.filter((body) => body.aboveHorizon).map((body) => body.id);
const moon = sky.find((body) => body.id === "moon");
const mars = sky.find((body) => body.id === "mars");

console.log(`Up: ${up.join(", ")}`);
console.log(`Moon: ${Math.round(moon.illuminatedFraction * 100)} per cent lit, ${moon.horizontal.altitudeDeg.toFixed(1)} degrees up`);
console.log(`Mars: magnitude ${mars.magnitude.toFixed(1)}, ${mars.elongationDeg.toFixed(0)} degrees ${mars.east ? "east" : "west"} of the Sun`);
```

`when` is a `Date` or milliseconds since 1970, UTC. `observer` is `{ latitude, longitude, heightM? }`: degrees north, degrees east and metres. The result lists ten bodies in the order of `SKY_BODY_IDS` (`sun`, `moon`, `mercury`, `venus`, `mars`, `jupiter`, `saturn`, `uranus`, `neptune`, `pluto`), each a plain, JSON-safe object. `skyBody(id, when, observer?)` returns one.

| Field | What it is |
| --- | --- |
| `id`, `name.en`, `name.ja`, `kind` | The body, its names and `star`, `moon`, `planet` or `dwarf`. |
| `accurate` | `true` when the figures meet the accuracy below. Pluto outside the years its table is fitted for (1800 to 2199) is still returned, with `accurate: false`: its position then comes from an approximate orbit and can be wrong by degrees. |
| `equatorialDate` | The apparent position at that moment: right ascension and declination in degrees, true equator and equinox of date, including aberration and nutation. |
| `eclipticDate` | The same apparent direction, as ecliptic longitude and latitude of date, in degrees. |
| `equatorialJ2000` | The same direction without aberration, in J2000 equatorial coordinates, in degrees, for charts drawn in J2000. |
| `distanceAu`, `distanceKm` | The distance from the Earth's centre. |
| `magnitude` | The apparent visual magnitude (Saturn's with its rings). |
| `angularDiameterArcsec` | The disc's angular diameter in arcseconds. |
| `phaseAngleDeg`, `illuminatedFraction` | The Sun-body-Earth angle (0 full, 180 new) and the share of the disc that is lit, 0 to 1. |
| `elongationDeg`, `east` | Angular distance from the Sun in degrees, and whether the body is east of it (the evening side), meaning its right ascension is less than half a turn ahead of the Sun's. Omitted for the Sun. |
| `moon` | The Moon only: `phase` (0 new to 1, one cycle), `waxing` and `brightLimbAngleDeg`. |
| `horizontal`, `aboveHorizon` | Only with an observer: `azimuthDeg` from north through east, `altitudeDeg` (geometric, including parallax), `apparentAltitudeDeg` (with standard refraction), `hourAngleDeg`, `parallacticAngleDeg`, and whether the apparent altitude is above 0. At the zenith and nadir (within 0.0001 degrees) and at the Earth's poles, azimuth and parallactic angle are undefined, so they are always 0 rather than whatever rounding would give. The altitude accounts for the Moon's parallax at the observer's location, so it can differ from the geocentric altitude by up to about a degree. |

Angles are in degrees, distances in astronomical units (and kilometres), sizes in arcseconds, and the unit or the frame is in each field's name.

## Accuracy

Compared with JPL Horizons (observer tables read online on three dates only, 2024-03-20, 2026-06-21 and 2030-12-01, so checked for 2024 to 2030, and for Tokyo and Ottawa), the Sun, planets and Pluto are within 0.1 arcminute in right ascension and declination, both of date and J2000; the Moon is within 0.02 arcminute of date and 0.015 J2000. Angular diameters are within 0.1 per cent, illuminated fraction within 0.02 percentage points, elongation within 0.02 degrees, and azimuth and altitude within 0.1 arcminute including the Moon's parallax. Magnitudes are within 0.02 for the Sun, Mercury, Venus, Jupiter and Saturn, 0.03 for Uranus and Neptune, 0.06 for the Moon, 0.1 for Mars (surface markings are not modelled) and 0.5 for Pluto, which uses a fixed absolute magnitude. Planet magnitudes use the Astronomical Almanac's formulas as given by Mallama and Hilton (2018) (only the formulas are used; see `NOTICE.md`). Time is UTC treated as UT1 (up to 0.9 s, or 0.004 degrees of Earth's rotation), and standard refraction assumes air at 10 degrees C and 1010 hPa.

## Direct and retrograde motion

`planetMotion` returns a planet’s geocentric apparent ecliptic longitude of date, its signed rate in degrees per day and a retrograde flag. `planetStations` finds the changes of direction (stations) for Mercury through Neptune, excluding Earth, over a UTC interval that includes its start. A station's kind is the direction immediately after it.

Rates are computed from differences of the same light-time-corrected, aberrated positions as `skyBody`. For the 2022–23 Mars retrograde loop, both stations were within five minutes of those interpolated from JPL's observer series. [JPL Horizons, observer quantity 31](https://ssd.jpl.nasa.gov/horizons/manual.html)

## Accepted years

The time must be between 1750-01-01 and 2250-01-01 UTC (`SKY_RANGE`), the years the package's checks cover for VSOP87B and the other series (as the accuracy guide says, the series "is good for the years 1750 to 2250 and slowly gets worse beyond"). A time outside this range throws a `RangeError` naming the range, so you never get an out-of-range result presented as good. The figures above were measured for 2024 to 2030; the rest of 1750 to 2250 is covered by the series' own checks, not these comparisons.

## Use with a star chart

A page that draws a star chart can pass this list to the chart as plain data; the chart keeps its own input type.

## Plan an observation

Combine this with [`/sky`](sky-events.md) for a planet’s rise, transit, set and best viewing time on one local calendar day. The event searches require the optional astronomy-engine peer dependency.

```ts
import { bestTimeToLook, riseSetTimes } from "@johnmorrisdotca/wakusei-planets/sky";
import { skyBody } from "@johnmorrisdotca/wakusei-planets/sky-bodies";

const observer = { latitude: 49.28, longitude: -123.12 };
const options = { observer, timeZone: "America/Vancouver" };
const evening = Date.UTC(2026, 0, 16, 5); // 21:00 on 15 January in Vancouver
const times = riseSetTimes("jupiter", evening, options);
const best = bestTimeToLook("jupiter", evening, options);
console.log(times, best);
console.log(skyBody("jupiter", best ?? evening, observer).horizontal?.azimuthDeg);
```
