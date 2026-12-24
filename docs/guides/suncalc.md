---
title: The Sun and Moon from a place
section: how-to
order: 13
description: Position, sunrise and sunset, and Moon rise, set and phase for a latitude and longitude, with suncalc 2's API and more accurate models.
---

`/suncalc` answers common questions about the sky from a given place: where the Sun and Moon are, when the Sun rises and sets, when it is golden hour or dark, when the Moon rises and sets, and how much of it is lit. Its functions, names, arguments and results match [suncalc](https://github.com/mourner/suncalc) 2, so you only need to change the import. It runs anywhere, without a browser, and imports only the Sun and Moon theories (about 10 kB gzipped).

```ts
import { getMoonIllumination, getMoonPosition, getMoonTimes, getPosition, getTimes } from "@johnmorrisdotca/wakusei-planets/suncalc";

const vancouver = { lat: 49.3, lng: -123.1 };
const noon = new Date(Date.UTC(2026, 10, 7, 20));

const times = getTimes(noon, vancouver.lat, vancouver.lng, 0, -480);
console.log(times.sunrise?.toISOString(), times.sunset?.toISOString());

const sun = getPosition(noon, vancouver.lat, vancouver.lng);
console.log(sun.azimuth.toFixed(0), sun.altitude.toFixed(0));

const moon = getMoonPosition(noon, vancouver.lat, vancouver.lng);
console.log(Math.round(moon.distance), getMoonIllumination(noon).fraction.toFixed(2));
console.log(Object.keys(getMoonTimes(noon, vancouver.lat, vancouver.lng, -480)));
```

## Functions

| Function | Gives |
|---|---|
| `getPosition(date, lat, lng)` | the Sun's `azimuth` (degrees clockwise from north) and apparent `altitude` (degrees, refraction included) |
| `getTimes(date, lat, lng, height?, utcOffset?)` | `nadir`, `nightEnd`, `nauticalDawn`, `dawn`, `sunrise`, `sunriseEnd`, `goldenHourEnd`, `solarNoon`, `goldenHour`, `sunsetStart`, `sunset`, `dusk`, `nauticalDusk` and `night` as `Date`s (`null` for events that do not happen), and `alwaysUp` or `alwaysDown` at the poles |
| `addTime(angle, riseName, setName)` and `times` | your own events, at the times the Sun reaches a given altitude |
| `getEquationOfTime(date)` | the equation of time in minutes: how far a sundial is ahead of a clock keeping mean solar time (positive when the Sun crosses the meridian before mean noon), the same at every place, between about -14.2 in early February and +16.4 in early November |
| `getMoonPosition(date, lat, lng)` | `azimuth`, `altitude`, `distance` (km) and `parallacticAngle` |
| `getMoonIllumination(date?)` | `fraction` lit, `phase` (0 new, 0.25 first quarter, 0.5 full, 0.75 last quarter), `angle` of the bright limb and `waxing` |
| `getMoonTimes(date, lat, lng, utcOffset?)` | `rise`, `set`, `transit` and `lowerTransit`, each absent on a day without it, and `alwaysUp` or `alwaysDown` |

A `date` is a `Date` or milliseconds since 1970. Latitude is in degrees north (-90 to 90) and longitude in degrees east (negative for west). A latitude outside the range, a non-numeric longitude or an invalid date throws a `RangeError` naming the value. `height` is the observer's height above the horizon in metres. It lowers the sunrise and sunset altitudes by the dip of the horizon, so from 1,000 m the Sun is up longer.

## Which day

`getTimes` and `getMoonTimes` return the events of one day, which you can specify in two ways:

- **With `utcOffset`** (minutes east of UTC, for example `-480` for Vancouver in winter or `540` for Tokyo): the local calendar day containing `date`, whatever the time of day. Use this when you know the time zone.
- **Without it**: the solar day containing `date`, from one solar midnight to the next. This closely follows the calendar day, but local midnight is usually a little before solar midnight, so pass a time near local noon.

`nadir` is the solar midnight before the day's `solarNoon`, so for a calendar day it can fall a few minutes before the day begins.

## Accuracy

The Sun's position comes from the Earth's VSOP87B and the Moon's from the ELP2000-82B lunar theory. Both are computed in terrestrial time and corrected for Earth's orientation (precession, nutation and the equation of the equinoxes), solar aberration, lunar light time, and parallax including the place's height on the ellipsoid. Refraction uses Saemundsson's formula for a standard atmosphere.

Rise and set times are compared with JPL Horizons, using the same definition for every package (the Sun's centre 0.833 degrees below the airless horizon; the Moon's upper limb 34 arc-minutes below it), in London, Toronto, Tokyo, Quito, Sydney and Tromsø on seven days from 2000 to 2040 (156 events per package, none missed or wrong):

| Package | Sunrise and sunset, worst | Moonrise and moonset, worst | Typical (median) |
|---|---|---|---|
| this package | 0.4 s | 0.4 s | 0.1 s |
| astronomy-engine 2.1.19 | 0.5 s | 1.4 s | 0.1 to 0.2 s |
| suncalc 2.1.2 | 5.3 s | 7.1 s | 1.3 to 2.3 s |

The test requires this package to be within 1 s of Horizons on every event (`scripts/compare/rise-set.ts` measures all three; `python3 -I scripts/compare/fetch-rise-set.py` fetches the reference data again). Compared with astronomy-engine's own rise and set, which uses the Sun's true size rather than a fixed 16 arc-minutes, the tests allow 12 s for the Sun and 8 s for the Moon.

Two limits apply to all of these packages. Earth's rotation is taken from UTC, which is within 0.9 s of true UT1 (that difference causes the worst case above, London in January 2000). And standard refraction does not account for the day's weather, which shifts sunrise by a few seconds at mid-latitudes, and by minutes near the horizon in cold or low-pressure air. A time to the second is therefore meaningful; a time to a tenth of a second is not.

## Migrating from suncalc 2

Change the import and run your tests. Results agree within the limits above, except in these cases:

- **Below the horizon** the Sun's and Moon's `altitude` is the geometric altitude with a refraction that fades to nothing at -2 degrees. suncalc 2 keeps adding the horizon's 0.49 degrees of refraction at any depth, which is not physical; above the horizon the two agree to 0.006 degrees.
- **The Moon's rise and set** are the upper limb at the horizon through 34 arc-minutes of refraction, from the Moon's real distance, which is what the Naval Observatory tables use.

## Migrating from suncalc 1.x or suncalc2

suncalc 1.x and its forks suncalc2 and suncalc3 use different conventions from suncalc 2. `/suncalc/legacy` keeps them, so only the import line changes:

```ts
// import * as SunCalc from "suncalc";   // 1.x, suncalc2
import * as SunCalc from "@johnmorrisdotca/wakusei-planets/suncalc/legacy";

const noon = new Date(Date.UTC(2026, 5, 21, 12));
const { azimuth, altitude } = SunCalc.getPosition(noon, 51.5, -0.1);
console.log((azimuth * 180 / Math.PI).toFixed(0), (altitude * 180 / Math.PI).toFixed(0));
console.log(Number.isNaN(SunCalc.getTimes(noon, 69.65, 18.96).sunrise!.getTime()));
```

Moving to `/suncalc` (suncalc 2's conventions) later changes three things:

| | `/suncalc/legacy` (suncalc 1.x) | `/suncalc` (suncalc 2) |
|---|---|---|
| Angles | radians | degrees: `radians * 180 / Math.PI` |
| Azimuth | from south toward west (0 south, a quarter turn west) | clockwise from north (0 north, 90 east, 180 south): `(legacy * 180 / Math.PI + 180) % 360` |
| An event that does not happen | an invalid `Date`, so test with `Number.isNaN(d.getTime())` | `null` (absent for the Moon), with `alwaysUp` or `alwaysDown` at the poles |

The same Sun position, read both ways:

```ts
import { getPosition as legacyPosition } from "@johnmorrisdotca/wakusei-planets/suncalc/legacy";
import { getPosition } from "@johnmorrisdotca/wakusei-planets/suncalc";

const noon = new Date(Date.UTC(2026, 5, 21, 12));
const old = legacyPosition(noon, 51.5, -0.1);
const now = getPosition(noon, 51.5, -0.1);
console.log(((old.azimuth * 180 / Math.PI + 180) % 360).toFixed(1), now.azimuth.toFixed(1));
console.log((old.altitude * 180 / Math.PI).toFixed(1), now.altitude.toFixed(1));
```

The two lines agree. Altitudes differ only low in the sky, by the refraction that suncalc 1 omits for the Sun (about half a degree at the horizon).

### The day rule

- **`getTimes(date, lat, lng, height?)`** has no `utcOffset`: like suncalc 1, it gives the solar day nearest `date`, from one solar midnight to the next. Pass a time near local noon to get the local day's events.
- **`getMoonTimes(date, lat, lng, inUTC?)`** searches the 24 hours from midnight at the start of `date`'s day, in the machine's time zone or, with `inUTC`, in UTC. A Moon that rises late may set the next day, so that day has a `rise` and no `set`.
- In `/suncalc`, both take `utcOffset` (minutes east of UTC) instead and use that local calendar day, regardless of the machine's zone.

### Other behaviour kept from suncalc 1

The Sun's altitude excludes refraction and the Moon's includes it; the bright-limb `angle` is negative while the Moon waxes; `getMoonTimes` has no `transit`; and `getTimes` takes `height` but no `utcOffset`. The numbers come from the same engine as `/suncalc`, so they are more accurate than suncalc 1's, which ignores delta T and uses a mean-element Moon; suncalc 1 is off by 0.3 to 0.6 degrees for the Sun in 1950.

## Not yet available

suncalc3 adds functions and options that this package does not have, including the time the Sun reaches a chosen azimuth, solar time and the dates of the next phases (suncalc-ts adds none). Eclipses, planet rise and set and equinoxes are planned on the same engine and are not yet in `/suncalc`; [`/sky`](sky-events.md) already has them.
