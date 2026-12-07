# Time and calendars

Draft for MODULES-538. The current API is in the [time guide](../guides/time.md).

```ts no-run
const utc = Date.UTC(2026, 0, 1);
convertTimeScale(utc, "utc", "tt"); // utc + 69184, in TT milliseconds
```

At the API boundary, a Date or Unix millisecond is UTC. The exact Julian representation uses a noon-based day number and milliseconds within the day. Use IERS leap seconds for TAI and TT, the periodic offset for TDB and the caller’s DUT1 for Earth rotation. Compare exact offsets to IERS tables and time conversions to Horizons. Report which eras extrapolate ΔT and which use the last known leap-second offset; the calendar test includes every missing October 1582 day.
