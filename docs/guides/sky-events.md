---
title: Sky events (experimental)
section: how-to
order: 37
description: Equinoxes and solstices, Moon phases, eclipses (global and local), rise and set times for a calendar day, conjunctions and oppositions, peak magnitude, libration, lunar apsides and nodes, and greatest elongation, using astronomy-engine as an optional peer dependency. Experimental in 0.x.
---

`@johnmorrisdotca/wakusei-planets/sky` finds when things happen: the start of the seasons; new, full and quarter Moons; eclipses (and what one looks like from your location); rise and set times on a calendar day in your time zone; conjunctions and oppositions; how bright Venus gets; the Moon's libration, apsides (perigee and apogee) and nodes; and a planet's greatest elongation (its widest angle from the Sun). It is **experimental during 0.x**: names, search windows and results may change before 1.0 (every export is marked `@experimental`). [Where the planets are in the sky](sky-bodies.md) gives where a body is at a given moment; this entry point finds the moment something happens.

It is a thin, typed wrapper around [astronomy-engine](https://github.com/cosinekitty/astronomy), an **optional peer dependency**. A page that never imports `/sky` does not need it, and no other part of the package imports it (a test checks the import graph of every entry point).

```sh
pnpm add astronomy-engine
```

The accepted versions are `>=2.1.19 <3`. Without it, importing `/sky` fails immediately with the runtime's own error naming the package (Node: `Cannot find package 'astronomy-engine'`; a bundler: `Could not resolve "astronomy-engine"`).

```js
import { nextAlignment, riseSetTimes, seasons } from "@johnmorrisdotca/wakusei-planets/sky";

// The equinoxes and solstices of 2026, in UTC: plain Dates, no browser, no clock read. Needs the optional peer: pnpm add astronomy-engine
const year = seasons(2026);

console.log(`Spring equinox ${year.marchEquinox.toISOString().slice(0, 16)}Z`);
console.log(`Summer solstice ${year.juneSolstice.toISOString().slice(0, 16)}Z`);
console.log(`Autumn equinox ${year.septemberEquinox.toISOString().slice(0, 16)}Z`);
console.log(`Winter solstice ${year.decemberSolstice.toISOString().slice(0, 16)}Z`);

// Sunrise and sunset over a calendar day of a time zone (the zone is required): New York on 1 November 2026, the day the clocks go back.
const newYork = { observer: { latitude: 40.7128, longitude: -74.006 }, timeZone: "America/New_York" };
const day = riseSetTimes("sun", Date.UTC(2026, 10, 1, 12), newYork);
const clock = (date) => date.toLocaleTimeString("en-GB", { timeZone: newYork.timeZone, hour: "2-digit", minute: "2-digit" });
console.log(`Sunrise ${clock(day.rise)}, sunset ${clock(day.set)}`);

// Jupiter's opposition: its ecliptic longitude 180 degrees from the Sun's (not the closest approach of two bodies, which /nearest finds).
const opposition = nextAlignment("jupiter", Date.UTC(2026, 0, 1), { kind: "opposition" });
console.log(`Jupiter opposition ${opposition.time.toISOString().slice(0, 16)}Z`);
```

## Functions

| Function | Returns | Checked against |
|---|---|---|
| `seasons(year)` | the March equinox, June solstice, September equinox and December solstice of a year, as `Date`s (UTC) | the US Naval Observatory's table: 16 events in 1900, 2000, 2026 and 2050, the worst miss 60 seconds (the table is to the minute) |
| `moonPhases(from, to)`, `nextMoonPhase(from, { phase, within })` | the new, first quarter, full and last quarter Moon in an interval (start included, end excluded), or the next one of a kind, as `Date`s | all 50 phases of 2026 are within 41 seconds of the printed minute in the [US Naval Observatory table](https://aa.usno.navy.mil/calculated/moon/phases?date=2026-01-01&format=t&nump=50) |
| `moonAge(when)` | days since the previous new moon. The midday age published by the National Astronomical Observatory of Japan is this value at noon Japan time, rounded to one decimal | the Observatory's almanac for 2026, January's noon ages: 12.1 on the 1st, 29.1 on the 18th, 0.3 on the 19th, 12.3 on the 31st |
| `moonLunation(when)` | the Brown lunation number, which counts new moons with the one of 17 January 1923 as 1. It increases at the instant of new moon. Earlier new moons are 0 and negative | the new moon of 6 January 2000 is 953. The new moon of 18 January 2026 is 1275, and one hour before it is 1274. Noon on 16 January 1923 is 0 |
| `moonPhaseName(when, "en" \| "ja")` | an English or Japanese name for each of eight phases. Japanese uses five common names, and descriptions for waxing gibbous, waning gibbous and waning crescent | [National Astronomical Observatory of Japan](https://www.nao.ac.jp/faq/a0201.html) for the names and appearance. Each name covers 45° of the Moon–Sun longitude difference |
| `findEclipses(from, to)` | every solar and lunar eclipse in an interval (start included, end not): type, kind, the moment of greatest eclipse, the obscuration of a solar one and the **umbral magnitude** of a lunar one (negative for a penumbral eclipse) | NASA's eclipse predictions for 2021 to 2030: all 22 solar and 22 lunar eclipses of the right kind; greatest eclipse within 9 s (solar) and 13 s (lunar) of NASA's dynamical time less 69 s; the lunar umbral magnitude of all 22 within 0.006 of NASA's column |
| `nextRise`, `nextSet`, `nextTransit(body, from, { observer, within })` | the next rise, set or meridian crossing of the Sun, the Moon or a planet for an observer, a `Date` or `null` | JPL Horizons rise/transit/set for the seven planets at Tokyo on 2 days: all 42 events inside the minute Horizons stamps (the stamp is the first minute after the event); the Sun agrees with `/suncalc` to 10 s |
| `riseSetTimes(body, date, { observer, timeZone })` | the rise, transit and set of the Sun, the Moon or a planet over one calendar day of an IANA time zone (23, 24 or 25 hours on a clock-change day), and `horizon`: `"crosses"`, or `"above"` or `"below"` for a body up or down all day (the poles). `timeZone` is required | the USNO's one-day service, 22 events at New York on both clock-change days of 2026 (1 November, 8 March), Sydney (4 October) and Tromso (the midnight Sun, the polar night, and the Moon above the horizon all day): the worst 28.9 s, the table being to the minute; an event the USNO puts outside the zone's day is `null` here |
| `bestTimeToLook(body, date, { observer, timeZone })` | the best moment of that calendar day to look: when the body is highest while it is above the horizon and the Sun's centre is at least 6 degrees below the horizon (the end of civil twilight). That is the transit when the transit falls in a period when both are true, otherwise the end of the stretch nearer the transit. `null` when the body is never up in a dark sky that day. Passing the Sun throws an error, because this function is for bodies seen against a dark sky | Jupiter from Vancouver on 15 January 2026: the best time is the transit, and the Sun is about 60 degrees down. From latitude 89 on 21 June there is no dark sky, so the result is `null` |
| `nextSolarTransit(body, from)` | the next time Mercury or Venus passes across the Sun, as seen from the Earth: the start, the closest moment, the finish, and the smallest separation of the centres in arcminutes. Any other body throws. Not the meridian crossing (`nextTransit`) | Mercury on 11 November 2019 and Venus on 6 June 2012: the closest moment is within two minutes of the minute NASA prints (15:19 and 01:29 UTC) |
| `solarTransits(body, from, to)` | the same solar transit readings for every event whose peak falls in the interval | the 2004 and 2012 Venus peaks in [NASA’s transit catalogue](https://eclipse.gsfc.nasa.gov/transit/catalog/VenusCatalog.html), within 60 seconds of the printed minutes |
| `lunarOccultations(target, from, to, { observer })` | disappearance, maximum, reappearance and altitude at one site for a planet or a star given by its J2000 equatorial direction in degrees | Mars from Paris on 8 December 2022, within 12 seconds of [IMCCE's contact midpoints and maximum](https://mars2022.imcce.fr/). Aldebaran from Washington, DC on 5 March 2017, within 60 seconds of [IOTA's published minutes](https://skyandtelescope.org/stargazing-and-observing/aldebaran-occultation-march-4-2017/) |
| `nextAlignment(body, from, { kind, within })` | the next conjunction, opposition or quadrature with the Sun **by ecliptic longitude** (the apparent longitudes of the Almanac and Horizons): `{ time, kind, side, inferior }`. Not the closest approach of two bodies, which `/nearest` finds | JPL Horizons' ecliptic longitudes, five events (Jupiter and Mars oppositions, Venus's superior and inferior conjunctions, Saturn's western quadrature): the worst 4.7 minutes; the Moon's alignments agree with `nextMoonPhase` to 3 minutes |
| `nextPeakMagnitude("venus", from)` | when Venus is brightest, and its magnitude, as `{ time, magnitude }`. **Venus only**: astronomy-engine supports no other body (see below) | JPL Horizons' magnitudes, 14 to 30 September 2026: 1.9 days and 0.029 magnitudes from the vertex of the curve, which is flat (-4.804 over 3 days); the engine's magnitude model is the fainter by 0.03 |
| `localSolarEclipse(from, { observer, within })` | the next solar eclipse an observer can see, with `partialBegin`, `centralBegin`, `peak`, `centralEnd` and `partialEnd` (NASA's C1, C2, maximum, C3 and C4), each a time and the Sun's altitude, and the obscuration | NASA GSFC's central-line table for 12 August 2026, six points over the Atlantic and Spain (NASA's own positions): total at each, the peak within 7.1 s of NASA's minute (the engine runs about 6.5 s early at all six), the central duration within 2.2 s and the Sun's altitude within 0.52 degrees |
| `moonLibration(when)` | the Moon's libration in longitude and latitude, its distance and size, from the centre of the Earth | JPL Horizons, 14 days: within 0.007 degrees in longitude, 0.024 in latitude, and 51 km in distance (the engine's distance to the Moon is consistently a little short); optical libration only |
| `lunarApsides(from, to)`, `lunarNodes(from, to)` | every perigee and apogee (with the distance), every crossing of the ecliptic (ascending or descending) in an interval | JPL Horizons, November 2026: the node within 22 seconds; perigee and apogee 6 to 7 minutes from where Horizons' range rate is zero (the minimum is flat; the range itself is within 1 km at perigee and 42 km at apogee) |
| `nextGreatestElongation(body, from)` | the next greatest elongation of Mercury or Venus: the moment, the angle and the side (`"east"` evening, `"west"` morning) | JPL Horizons elongation series, vertex of the parabola: Mercury 18 February 2026 within 4 minutes and 0.0005 degrees, Venus 15 August 2026 within 8 minutes and 0.0008 degrees |

## Notes

- **Moon phase times.** astronomy-engine finds the approximate time. From 1800 to 2199, the package then refines it to the exact apparent ecliptic longitude using the ELP2000-82B Moon and VSOP87B Sun, which work in terrestrial time. Results are JavaScript dates in UTC. Outside those years you get astronomy-engine's result.
- **Calendar days.** `riseSetTimes` uses the calendar day in the time zone that contains `date`, from local midnight to the next, so `date` can be any moment of that day. If a clock change skips midnight, the day starts at its first moment. `transit` is the upper meridian crossing and is given even when the Sun is below the horizon (the USNO lists none in that case). On a day with no rise or set, `"above"` or `"below"` is decided at midday, using the centre of the body against the horizon, with refraction.
- **Alignments.** A conjunction of Mercury or Venus is either inferior (`inferior: true`, between the Earth and the Sun) or superior. These two have no opposition or quadrature, and asking for one throws, as does asking for any alignment of the Sun. For the Moon, conjunction is new Moon, opposition is full Moon and quadrature is a quarter. The search steps day by day and then refines to 0.1 s, so an event less than a quarter of a second before `from` counts as at `from`. If there is none within `within.days` (850 by default), the result is `null`.
- **Peak magnitude is limited to Venus,** because astronomy-engine only finds it for Venus. Mercury peaks at superior conjunction and the outer planets and Moon at opposition and full, which `nextAlignment` and `nextMoonPhase` give. Any other body throws a `RangeError` saying so. `skyBody()` gives the magnitude of any body at any time.
- **Local eclipses.** The altitude is that of the Sun's centre, with refraction, as astronomy-engine reports it. It is negative when a contact is below the horizon, so an eclipse can be partly or completely invisible. Annular eclipses are found in the same way (`kind: "annular"`, with the ring phase in `centralBegin` and `centralEnd`), but none was checked against a reference.
- **Eclipse details.** For eclipses with a central shadow at greatest eclipse, `findEclipses` includes `solarPeak` in geographic degrees; where applicable it also includes `lunarContacts` with the penumbral, partial and total periods. The August 2026 solar peak was within 0.03° of NASA’s coordinates, and the six contact times for the March 2026 lunar eclipse within 40 seconds of NASA’s. For what a solar eclipse looks like from your location, use `localSolarEclipse`. For whether a lunar eclipse is visible, check the Moon's rise and set against the contact periods. [NASA solar peak](https://eclipse.gsfc.nasa.gov/SEbeselm/SEbeselm2001/SE2026Aug12Tbeselm.html), [NASA lunar contacts](https://eclipse.gsfc.nasa.gov/LEplot/LEplot2001/LE2026Mar03T.pdf).
- **Occultations.** The Moon is treated as a sphere. For a planet, the times are when its centre crosses the lunar limb. For a star, the J2000 direction you supply is used, so correct for proper motion first if it matters on that date. Contacts below the horizon have a negative altitude. The altitude says nothing about daylight, weather or obstructions.

- **Lunar eclipse magnitude.** astronomy-engine does not report it, so the package calculates it from astronomy-engine's shadow geometry (the Earth's radius plus 88 km of atmosphere), and the test checks it against NASA's published values. For a solar eclipse only the obscuration is given, not the magnitude at greatest eclipse.

The [space demo’s eclipse panel](https://johnmorrisdotca.github.io/wakusei-planets/space.html#eclipses) lists upcoming eclipses in UTC and animates a schematic on request.

To get the Moon’s mean ascending and descending node longitudes, call `lunarMeanNode(when)`. The result is in degrees in the mean ecliptic of date, from the ELP-based polynomial in Meeus, chapter 47. For an actual crossing, use `lunarNodes`. Pass its event time to `skyBody("moon", time)` to read the apparent ecliptic longitude.

## The Moon on a date

`moonCardData(when, { observer })` returns the apparent magnitude, angular diameter in arcseconds, distance in kilometres, phase and age, Brown lunation number, sub-Earth and subsolar points and the north-up orientation. Pass a location for the view from there, including local altitude and azimuth; without one the view is geocentric. The magnitude is the Moon's outside the atmosphere, ignoring eclipse darkening.

The Moon on a date demo draws NASA's lunar map with that orientation and lighting, overlays five parallels and saves the card as SVG, PNG or JPEG. The constellation comes from hoshi-stars. If you use hoshi-stars, you can pass the returned `equatorialJ2000` to the same constellation lookup.

On three dates in 2026, the sub-Earth and subsolar coordinates and the position angle of the pole agree with NASA’s samples within 0.01°. Orientation uses the IAU lunar terms in terrestrial time. [NASA’s 2026 samples](https://svs.gsfc.nasa.gov/5587/) · [JPL NAIF planetary constants](https://naif.jpl.nasa.gov/pub/naif/generic_kernels/pck/pck00011.tpc)

## Conventions

New names follow the draft API conventions (`docs/design/api-conventions.md` in the repository): angles in degrees without a suffix, lengths with their unit, times as `Date` and `null` for an event that does not happen within the window. The older `skyBodies` fields have a `Deg` suffix, and the two styles will stay different until 1.0.

## Design choices

This entry point:

- is `./sky`, with astronomy-engine as an optional peer (`peerDependencies` `>=2.1.19 <3`, marked optional in `peerDependenciesMeta`);
- uses a plain static import, so a missing peer gives the runtime's own error. A top-level `await import()` with a custom message would be friendlier, but the package's size check targets ES2020, which does not allow top-level await (nor would a user's ES2020 bundler);
- returns types without the `Deg` suffix, unlike `SkyBody`;
- marks its events `@experimental` during 0.x;
- does not wrap astronomy-engine's Jupiter moons or constellations: the package's own moons are already tested, and constellation boundaries belong in hoshi-stars.
