---
title: Physics of a body
section: how-to
order: 16
description: Mass and GM, surface gravity, the air at the surface and the surface temperature of the Sun, the planets, Pluto and the Moon, each figure with its source and the day it was read.
---

`/body-physics` provides the data a physics model of a body needs: mass and GM, surface gravity, air density and pressure at the surface, and surface temperature. Each figure records the page it was read from and when, and is `null` where the source has none. It has no browser code, so it runs on a server too.

```ts
import { bodyPhysics } from "@johnmorrisdotca/wakusei-planets/body-physics";

const earth = bodyPhysics("earth");
console.log(earth.mass?.value, earth.gm?.value, earth.surfaceGravity?.value);
console.log(earth.airDensity?.value, earth.pressure?.value, earth.temperature?.value);
console.log(earth.pressure?.quoted, earth.pressure?.source.url, earth.pressure?.source.pageUpdated, earth.pressure?.source.read);

const jupiter = bodyPhysics("jupiter");
console.log(jupiter.surfaceGravity?.value, jupiter.surfaceGravity?.level, jupiter.temperature?.value);

const moon = bodyPhysics("moon");
console.log(moon.airDensity, moon.temperature?.value, moon.temperature?.low, moon.temperature?.high);
```

The output is:

```text
5.9722e+24 398600 9.82
1.217 101400 288
1014 mb https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html 2024-11-15 2026-11-18
25.92 1 bar 165
null null 95 390
```

`bodyPhysics` accepts `"sun"`, `"mercury"` to `"neptune"`, `"pluto"` or `"moon"` and returns a new object on each call. Any other id returns `null`, so a page can omit physics for bodies without data. The fields are:

| Field | Meaning |
|---|---|
| `mass` | the mass, in kilograms |
| `gm` | the gravitational parameter, in km3/s2 |
| `surfaceGravity` | in m/s2: the mean at the surface, the Sun's at its equator, and the gas giants' at the 1 bar level |
| `airDensity` | the air's density at the surface in kg/m3, or at the 1 bar level for the gas giants. `null` for the Sun, Mercury, the Moon and Pluto, whose pages give none |
| `pressure` | the pressure in pascals: at the surface, at the 1 bar level (100,000 Pa) for the gas giants, whose pages give no surface values, and at the top of the Sun's photosphere |
| `temperature` | in kelvin: the mean at the surface, the gas giants' at the 1 bar level, the Sun's effective temperature. `value` is `null` where the page gives only a range (the Moon and Pluto), and `low` and `high` hold it |

Each figure is an object: `value` and `unit`, `source` (`name`, `url`, `pageUpdated` the day the page says it was last updated, and `read` the day it was read for this package), and, where they apply, `quoted` (the page's own wording, `"~0.016 +/- 0.006 kg/m3"`), `bound` (`"below"` for an upper limit, `"about"` for an approximate figure), `uncertainty`, `low` and `high` (a season's or a day's range), `level` (`"1 bar"`) and `note`.

## Sources

All figures come from NASA's planetary fact sheets (NASA Space Science Data Coordinated Archive, NSSDC, https://nssdc.gsfc.nasa.gov/planetary/factsheet/), one page per body, read on 2026-11-18. They are facts entered as a table; none of the pages' text is copied. The sheets give the gas giants' gravity, density and temperature at the 1 bar level and no surface values, so a gas giant's pressure is that level itself, 100,000 Pa. Mercury's pressure is the sheet's upper limit (`bound` is `"below"`), the Moon's is its night-time figure and Pluto's its approximate 13 microbar. Where the sheets differ from other tables (the Earth's mean surface gravity is 9.820 m/s2, not the standard 9.80665), the package uses the sheet's figure.

GM is given to the digits the sheet prints; the mass and escape speed in `/stops` use JPL's more precise GM for the same bodies.

## Not included

NASA has no fact sheets for the dwarf planets or for moons other than ours, so `bodyPhysics` returns `null` for them. Their masses are in other sources that the package does not yet use.
