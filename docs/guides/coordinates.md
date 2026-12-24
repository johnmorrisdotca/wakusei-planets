---
title: Coordinate conversions
section: how-to
order: 12
description: Pure coordinate rotations in degrees, with named frames and AU components.
---

Import `/coordinates` in Node or a browser. It imports only clock and reference frame maths: no rendering, body data, textures or browser globals, and no new dependencies. A test bundles the whole sub-path, imports included, and enforces a **4 KiB budget, minified and gzipped**.

```ts
import { sphericalToCartesian, cartesianToSpherical, eclipticToEquatorial } from "@johnmorrisdotca/wakusei-planets/coordinates";

const context = { origin: "geocentric", frame: "eclipticJ2000", epoch: "J2000", corrections: "geometric" } as const;
const vector = sphericalToCartesian({ ...context, longitude: 113.215630, latitude: 6.684170, distanceAu: 1 });
console.log(vector.xAu, vector.yAu, vector.zAu);
console.log(cartesianToSpherical(vector));
console.log(eclipticToEquatorial({ ...context, eclipticLongitude: 113.215630, eclipticLatitude: 6.684170 }));
```

## Conventions and units

All angles, including right ascension, are in **degrees**. Longitude and right ascension are returned in [0, 360), and latitude and declination in [-90, 90]. Components are `xAu`, `yAu`, `zAu`, and the radius is `distanceAu`. Cartesian axes are right-handed: x points to longitude zero, y to longitude 90° and z to the north pole. The radius must be positive; a zero vector has no direction and throws. At a spherical pole, the returned longitude is zero by convention.

Every input and output carries `origin`, `frame`, `epoch`, and `corrections`. Origins are `heliocentric`, `geocentric`, or `topocentric`. Rotations preserve the origin and accept only `corrections: "geometric"`. They do not calculate a body position or add light-time, aberration, parallax or refraction.

| Frame | Epoch | Meaning |
| --- | --- | --- |
| `eclipticJ2000` | `"J2000"` | Mean ecliptic and equinox of JD 2451545.0 TT |
| `equatorialJ2000` | `"J2000"` | Mean equator and equinox of JD 2451545.0 TT |
| `eclipticOfDate` | Unix UTC milliseconds | Mean ecliptic and equinox at that instant |
| `equatorialOfDate` | Unix UTC milliseconds | Mean equator and equinox at that instant |
| `horizontal` (output only) | Unix UTC milliseconds | Observer's local horizon at that instant |

`eclipticToEquatorial` and `equatorialToEcliptic` rotate by the matching mean obliquity. They **do not precess a J2000 direction to another epoch**. Use the same origin and epoch when combining results. They return directions without a distance, since rotation does not change distance.

## An observer's horizon

```ts
import { equatorialToHorizontal } from "@johnmorrisdotca/wakusei-planets/coordinates";

const when = new Date("2026-11-07T12:00:00Z");
console.log(equatorialToHorizontal({
  origin: "topocentric", frame: "equatorialOfDate", epoch: when.getTime(),
  corrections: "geometric", rightAscension: 120, declination: 20,
}, when, { observer: { latitude: 49.3, longitude: -123.1, heightM: 0 } }));
```

`equatorialToHorizontal(direction, when, { observer })` requires **mean equatorial-of-date** coordinates with an epoch equal to `when`. A J2000 direction is rejected. `when` accepts a `Date` or Unix milliseconds; a supplied Date is never mutated. No machine time zone is used.

Observer latitude is in degrees north, [-90, 90], and longitude in degrees east, [-180, 180] (negative for west). `heightM` is in metres above the WGS 84 ellipsoid and defaults to zero; it is validated but does not affect this direction-only rotation. There is no horizon dip or atmosphere model. Azimuth is clockwise from north (east is 90°) and altitude is [-90, 90]. At the zenith or nadir, where azimuth is undefined, it is zero by convention. At a geographic pole, longitude selects the reference meridian.

A geocentric input stays labelled geocentric: the result is its direction relative to the observer's horizon, **without topocentric parallax**. For a nearby body, pass a topocentric direction to get its geometric observed altitude.

## Models, limits and errors

The formulas are implemented independently from Jean Meeus, *Astronomical Algorithms*, second edition, chapters 12, 13 and 22: spherical rotations, IAU 1980 mean obliquity (22.2) and Greenwich mean sidereal time (12.4). Nutation is not included. `/time` converts UTC to TT for obliquity, and sidereal time treats UTC as UT1. This is a geometric conversion utility, not an apparent-place or precision pointing model.

Known-answer tests cover Meeus examples 13.a, 13.b and 22.a, and the horizontal test notes the difference between mean and apparent sidereal time. Obliquity is tested from 1800 to 2050; outside that range the same polynomial is extrapolated with no accuracy guarantee. Time-dependent calculations need a representable JavaScript Date. Invalid or non-finite values, wrong frames or epochs, out-of-range latitude or observer longitude, a zero radius and vector overflow throw `RangeError` rather than returning `NaN`. Longitude and right ascension inputs are wrapped.

The feature checklist in [IoannisNasios/solarsystem's README](https://github.com/IoannisNasios/solarsystem/blob/master/README.md) informed the scope only. No implementation code was consulted or copied.
