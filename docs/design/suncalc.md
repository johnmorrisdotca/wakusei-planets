# Sun and Moon calculations

Draft for MODULES-535 and MODULES-537. The [Sun and Moon guide](../guides/suncalc.md) documents both entry points.

```ts no-run
const time = Date.UTC(2026, 5, 21, 12);
getPosition(time, 35.69, 139.69); // { azimuth, altitude, ... }
```

Keep the regular entry in degrees and north-based azimuth. The legacy entry preserves SunCalc’s radians and south-based azimuth. Evaluate the ephemerides in TT and the sidereal rotation in UT1. Apply the stated refraction model only to the documented apparent altitude. Tests must catch minutes of arc mixed with degrees and TT used for Earth rotation. Compare like-for-like geometric and refracted positions with Horizons and sun and moon events with USNO. Put each proposed compatibility addition through its own measured comparison.
