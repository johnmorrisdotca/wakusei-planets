---
title: Replacing suncalc
section: how-to
order: 14
description: Replace suncalc (2.x, 1.x or a fork) with this package by changing the import. Covers every function, option and result, the three changes that commonly cause trouble, and the measured differences.
---

If you use [suncalc](https://github.com/mourner/suncalc) or one of its forks for Sun and Moon positions, sunrise and sunset, moonrise and moonset or the Moon's phase, you can replace it. `@johnmorrisdotca/wakusei-planets` has every function and option of suncalc 2.1 and suncalc 1.9, with the same names, arguments and result shapes, using more accurate models (the VSOP87B Sun and ELP2000-82B Moon, with delta T and parallax). You only change the import line.

## The one-line change

| You use | Change the import to |
|---|---|
| suncalc 2.x (degrees, azimuth from north) | `@johnmorrisdotca/wakusei-planets/suncalc` |
| suncalc 1.x, or the forks suncalc2, suncalc3 and suncalc-ts (radians, azimuth from south) | `@johnmorrisdotca/wakusei-planets/suncalc/legacy` |

```ts
// before: import * as SunCalc from "suncalc";
import * as SunCalc from "@johnmorrisdotca/wakusei-planets/suncalc";

const noon = new Date(Date.UTC(2026, 5, 21, 12));
const times = SunCalc.getTimes(noon, 51.5, -0.1, 0, 60);
console.log(times.sunrise?.toISOString(), SunCalc.getPosition(noon, 51.5, -0.1).altitude.toFixed(0));
```

Code written as `import SunCalc from "suncalc"` (the suncalc 1.x style) works too: both entry points have a default export with the same functions and `times` array.

```ts
import SunCalc from "@johnmorrisdotca/wakusei-planets/suncalc/legacy";

const { azimuth, altitude } = SunCalc.getPosition(new Date(Date.UTC(2026, 5, 21, 12)), 51.5, -0.1);
console.log(azimuth.toFixed(2), altitude.toFixed(2));
```

On Node 24 and later, `require()` can load this package's ES modules.

```js no-run
const { getTimes } = require("@johnmorrisdotca/wakusei-planets/suncalc");
```

It has no dependencies and no DOM, so it runs on a server, in a worker and in a browser. The `/suncalc` entry is about 10 kB gzipped.

## Function by function

Both entry points use the same names, arguments and result keys as suncalc. They differ only in the conventions described in the next section.

| suncalc | Here | Notes |
|---|---|---|
| `getPosition(date, lat, lng)` | the same | `azimuth`, `altitude` |
| `getTimes(date, lat, lng, height, utcOffset)` | the same | `nadir`, `nightEnd`, `nauticalDawn`, `dawn`, `sunrise`, `sunriseEnd`, `goldenHourEnd`, `solarNoon`, `goldenHour`, `sunsetStart`, `sunset`, `dusk`, `nauticalDusk`, `night`, and `alwaysUp` and `alwaysDown` at the poles. `/suncalc/legacy` has no `utcOffset` (suncalc 1.x had none) |
| `addTime(angle, riseName, setName)` and `times` | the same | `times` rows are `[angle, morningName, eveningName]`, and `getTimes` gives each new name |
| `getMoonPosition(date, lat, lng)` | the same | `azimuth`, `altitude`, `distance` (km), `parallacticAngle` |
| `getMoonIllumination(date?)` | the same | `fraction`, `phase`, `angle`, and `waxing` (`/suncalc` only, as in suncalc 2) |
| `getMoonTimes(date, lat, lng, utcOffset)` | the same | `rise`, `set`, `transit`, `lowerTransit`, `alwaysUp`, `alwaysDown`. `/suncalc/legacy` takes `inUTC` in place of `utcOffset` and gives `rise`, `set` and the flags, as suncalc 1.x did |

A `date` can also be milliseconds since 1970. A latitude outside -90 to 90, or an invalid date, throws a `RangeError` naming the value.

## Three changes that commonly cause trouble

Moving from suncalc 1.x or a fork to `/suncalc` changes the following. `/suncalc/legacy` keeps the old behaviour, so you can migrate in steps.

1. **Angles are degrees**, not radians. Multiply by `180 / Math.PI`.
2. **Azimuth is measured from north**, clockwise (0 north, 90 east, 180 south, 270 west), not from south toward west. From the old value: `(azimuth * 180 / Math.PI + 180) % 360`.
3. **An event that does not happen is `null`** for the Sun and absent for the Moon, and a polar day or night sets `alwaysUp` or `alwaysDown`. In suncalc 1.x it is an invalid `Date` (`NaN`).

The day rule is the same in both entry points and in suncalc: `getTimes(date, lat, lng)` gives the solar day containing `date` (from one solar midnight to the next), so pass a time near local noon. With `utcOffset` in minutes east of UTC (`-480` for Vancouver in winter, `540` for Tokyo), it gives the local calendar day. In `/suncalc/legacy`, `getMoonTimes` searches the 24 hours from midnight, in the machine's zone or in UTC with `inUTC`, as suncalc 1.x did.

```ts
import { getPosition, getTimes } from "@johnmorrisdotca/wakusei-planets/suncalc/legacy";

const date = new Date(Date.UTC(2026, 5, 21, 12));
const old = getPosition(date, 51.5, -0.1);
console.log(((old.azimuth * 180 / Math.PI + 180) % 360).toFixed(0), (old.altitude * 180 / Math.PI).toFixed(0));
console.log(Number.isNaN(getTimes(date, 69.65, 18.96).sunrise.getTime()));
```

## Deliberate differences

- **Below the horizon,** the altitude is geometric, with a refraction that fades to zero at -2 degrees. suncalc 2 adds the horizon's 0.49 degrees at any depth, so for a Sun far below the horizon it reads 0.49 degrees higher. Above the horizon, the two agree to 0.01 degrees for the Sun.
- **The numbers are more accurate,** so times can differ from suncalc's by a few seconds (suncalc 2) or a few minutes (suncalc 1.x, which ignores delta T and uses a mean-element Moon). In both cases, this package is closer to JPL Horizons (see [the Sun and Moon from a place](suncalc.md)).
- **In `/suncalc/legacy`, the Sun's altitude excludes refraction and the Moon's includes it,** and the bright-limb `angle` is negative while the Moon waxes. These are suncalc 1.x's conventions, kept.
- **`alwaysUp` and `alwaysDown`** are both present, one `true` and one `false`, on a day without a sunrise (`getTimes`) or without a Moon rise or set (`getMoonTimes`), as in suncalc 2.

## How it was checked

Every function was run against suncalc 2.1.2 and 1.9.0, installed only as development dependencies of this package (BSD 2-Clause; none of their code is shipped or copied). The test grid has fourteen places (the equator, both hemispheres, both polar circles, 78 degrees north and 77.85 south), eleven days between 1900 and 2100 and three times of day. Names, result keys, flags and which events occur are identical, and the numbers are within these limits, enforced by `test/suncalc-grid.test.ts`:

| What | `/suncalc` against suncalc 2.1.2, worst on the grid | `/suncalc/legacy` against suncalc 1.9.0, worst on the grid |
|---|---|---|
| Sun altitude (above the horizon) | 0.01 degrees | 0.02 radians (1.2 degrees) |
| Sun azimuth | 0.03 degrees | 0.07 radians (4.3 degrees) |
| Moon altitude (above the horizon) | 0.06 degrees | 0.07 radians (3.9 degrees) |
| Moon azimuth | 0.07 degrees | 0.15 radians (8.5 degrees) |
| Moon distance | 0.002 percent | 1.6 percent |
| Illuminated fraction | 0.0001 | 0.017 |
| Sun times, up to 45 degrees of latitude | 38 s | 209 s |
| Sun times, 45 to 60 degrees | 38 s | 571 s |
| Sun times, polar circles and beyond | 38 s | 2132 s |
| Moon times | 23 s | up to 53 minutes, depending on the machine's zone (a mean-element Moon and 2-hour sampling) |

The large legacy differences come from suncalc 1.x's own errors: this package's times are within a second of JPL Horizons, and suncalc 1.x's are not. If your code needs the old numbers to the minute, keep suncalc 1.x. If it needs the old conventions with correct numbers, use `/suncalc/legacy`.

## suncalc3 features not in this package

suncalc3 (a fork of suncalc 1.x) adds functions that neither suncalc nor this package has. They are not implemented; it has not been decided whether to add them.

| suncalc3 | What it does | Here today |
|---|---|---|
| `getSunTime(date, lat, lng, elevationAngle, height, degree, inUTC)` | rise and set of the Sun at one elevation | use `addTime` then `getTimes` (two calls) |
| `getSunTimeByAzimuth(date, lat, lng, azimuth, degree)` | when the Sun reaches an azimuth | not here |
| `getSolarTime(date, utcOffset, lng)` | solar time | not here for the Sun and Moon |
| `getMoonData(date, lat, lng)` | Moon position, illumination and zenith angle in one call | three calls give it |
| `moonTransit(rise, set, lat, lng)` | the Moon's transit | `getMoonTimes` gives `transit` and `lowerTransit` |
| a named phase (`id`, `name`, `emoji`, `css`) and `moonCycles` | one of eight named phases | the number only; suncalc's README shows how to name it |
| `getMoonIllumination().next` | the dates of the next new, first quarter, full and last quarter Moon | not here |
| `zenith`, `declination`, `...Degrees` fields; `pos` and `elevation` on each Sun time | extra fields | degrees are the default in `/suncalc`; the rest not here |
| renamed times (`civilDawn`, `astronomicalDawn`, and so on) and blue hour times | aliases | not here; a blue hour is one `addTime` call |

suncalc-ts adds only types. If you use suncalc3 for these extras, keep using it for them and use this package for the rest.
