---
title: Time
section: how-to
order: 14
description: Julian dates, calendars, time scales, sidereal time and Mars time, in a few kilobytes with no dependencies.
---

`/time` covers everything sky calculations need from a clock: Julian dates (with the [julian](https://www.npmjs.com/package/julian) package's functions under the same names), the Gregorian and Julian calendars, time scales (UTC, UT1, TAI, GPS, TT, TDB) with leap seconds, sidereal time and Mars time. It runs anywhere, has no imports outside itself and is about 3 kB gzipped.

A time is a `Date` or milliseconds since 1970 in UTC, counted the JavaScript way (without leap seconds). A `Date` you pass is never modified, and an invalid one throws a `RangeError` naming it.

```ts
import { convertTimeScale, fromCalendar, greenwichMeanSiderealTime, marsSolDate, toCalendar, toJulianDate } from "@johnmorrisdotca/wakusei-planets/time";

const sputnik = Date.UTC(1957, 9, 4, 19, 26, 24);
console.log(toJulianDate(sputnik).toFixed(2));                       // 2436116.31
console.log(toCalendar(sputnik).day, new Date(fromCalendar({ year: 333, month: 1, day: 27 }, "julian")).toISOString());
console.log((convertTimeScale(Date.UTC(2026, 10, 7), "utc", "tt") - Date.UTC(2026, 10, 7)) / 1000);   // 69.184
console.log((greenwichMeanSiderealTime(Date.UTC(1987, 3, 10)) / 15).toFixed(4), marsSolDate(Date.UTC(2021, 1, 18, 20, 55)).toFixed(1));
```

## Julian dates

| Function | Gives |
|---|---|
| `toJulianDate(when)` and `fromJulianDate(jd)` | the Julian date as a number, and back |
| `julian(when)` and `toDate(jd)` | the Julian date as a string with six decimals, and back to a `Date` (the `julian` package's own) |
| `toJulianDay(when)`, `toMillisecondsInJulianDay(when)`, `fromJulianDayAndMilliseconds(day, ms)` | the whole Julian day (it starts at noon) and the milliseconds into it, and the way back with no digit lost |
| `modifiedJulianDate(when)` | the Julian date less 2,400,000.5 |
| `julianCenturies(when, scale?)`, `julianMillennia(when, scale?)` | centuries and millennia from J2000.0, in terrestrial time unless `scale` is `"utc"` |
| `J2000_JD`, `J2000_MS`, `B1950_JD`, `UNIX_EPOCH_JULIAN_DATE` | the epochs |

A Julian date stored as a single number near 2.46 million is only precise to about a tenth of a millisecond. When that matters, use the pair from `toJulianDay` and `toMillisecondsInJulianDay`: `fromJulianDayAndMilliseconds` returns exactly the same millisecond for any time.

### Migrating from julian

Import the same names from `/time`. `julian(date)`, `toDate`, `toJulianDay`, `toMillisecondsInJulianDay` and `fromJulianDayAndMilliseconds` match julian for every time from noon on 31 December 1969, and also accept milliseconds. Before then, julian truncates toward zero and returns a day one too high with a negative millisecond count. `/time` uses the floor, so milliseconds are always from 0 up to one day and `fromJulianDayAndMilliseconds(toJulianDay(t), toMillisecondsInJulianDay(t))` equals `t` for every time, as julian's README promises. `julian()` returns the same string for all of them. `toDate` rounds fractions of a millisecond to the nearest, whereas julian lets `Date` truncate them.

## Calendars

`toCalendar(when, calendar?)` and `fromCalendar(civil, calendar?)` convert between a time and a year, month, day, hour, minute, second and millisecond in UTC. The calendar is `"auto"` (the default: Julian up to 4 October 1582, Gregorian from 15 October), or `"gregorian"` or `"julian"` for all years. Years are astronomical: 1 BCE is 0 and 2 BCE is -1. Dates cover the whole range of a JavaScript `Date`, from year -271821 to 275760.

```ts
import { dayOfWeek, dayOfYear, daysInMonth, fromCalendar, isLeapYear, toCalendar } from "@johnmorrisdotca/wakusei-planets/time";

console.log(toCalendar(fromCalendar({ year: 1582, month: 10, day: 4 }) + 86_400_000));   // 15 October 1582: the ten days between do not exist
console.log(dayOfWeek(Date.UTC(1954, 5, 30)), dayOfYear(Date.UTC(1988, 3, 22)), daysInMonth(1582, 10), isLeapYear(1900), isLeapYear(1900, "julian"));
```

A nonexistent date (31 April, 29 February in a common year, or 5 to 14 October 1582 in `auto`) throws a `RangeError` with the date in the message. `dayOfWeek` returns 0 for Sunday.

## Time scales

| Scale | What it is | From UTC |
|---|---|---|
| `utc` | the clock; JavaScript does not count leap seconds | 0 |
| `ut1` | Earth rotation time, within 0.9 s of UTC | `dut1` (from the IERS; 0 if omitted) |
| `tai` | atomic time | the leap seconds: 10 s in 1972, 37 s since 2017 |
| `gps` | GPS time | TAI less 19 s (18 s since 2017) |
| `tt` | terrestrial time, what the planets' theories run in | TAI plus 32.184 s: 69.184 s since 2017 |
| `tdb` | barycentric dynamical time | TT plus a term of at most 1.7 ms |

`convertTimeScale(when, from, to, { dut1 })` converts between any two scales. The result is read on the target scale's own clock, so the difference is simply added or subtracted. `deltaT(when, dut1?)` is TT minus UT1 in seconds; `taiMinusUtc` and `ttMinusUtc` are the offsets, and `tdbMinusTt` is the small term.

Leap seconds come from IERS Bulletin C and are exact from 1972. Before 1972, the offset is delta T from the Espenak and Meeus polynomials (NASA). After the last leap second in 2017, it stays at 69.184 s, as JPL Horizons assumes, because future leap seconds are unknown (the Earth is slowing, and a delta T forecast would be several seconds higher by 2050). UT1 equals UTC unless you pass `dut1`, which the IERS publishes weekly.

## Sidereal time

`greenwichMeanSiderealTime(when, dut1?)`, `greenwichApparentSiderealTime(when, dut1?)` and `localSiderealTime(when, longitude, { apparent?, dut1? })` return sidereal time in degrees from 0 to 360 (divide by 15 for hours). Apparent time adds the equation of the equinoxes, `equationOfTheEquinoxes(when)`, up to about a second of time. Results agree with Meeus's worked examples to a hundredth of a second (mean time) and with astronomy-engine to a thousandth of a degree.

## Mars time

`marsSolDate(when)`, `coordinatedMarsTime(when)` (hours from 0 to 24 on Mars's prime meridian) and `marsLocalMeanSolarTime(when, longitude)` follow Allison and McEwen (2000). A sol is 88,775.244 seconds. Curiosity touched down at about 15:00 local mean solar time at Gale, which the tests check.

## Not included

Future leap seconds, delta T forecasts beyond 2017 and unit conversions from attoseconds to gigayears are not included. UT1 needs IERS data, which changes weekly and is not shipped.
