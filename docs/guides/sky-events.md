---
title: Sky events (experimental)
section: how-to
order: 37
description: Equinoxes and solstices, Moon phases, eclipses (global and local), rise and set over a calendar day, conjunctions and oppositions, peak magnitude, libration, lunar apsides and nodes, and greatest elongation, through astronomy-engine as an optional peer. Experimental in 0.x.
---

`@johnmorrisdotca/wakusei-planets/sky` answers "when": when the seasons begin, when the Moon is new, full or at a quarter, which eclipses happen (and what one looks like from where you stand), when a body rises and sets on a calendar day of your time zone, when a planet is in conjunction or opposition, how bright Venus gets, the Moon's libration, apsides and nodes, and a planet's greatest elongation. It is **experimental during 0.x**: the names, the search windows and the results may change before 1.0 (every export is marked `@experimental`). Where [Where the planets are in the sky](sky-bodies.md) says where a body is at a moment, this entry finds the moment a thing happens.

It is a thin, typed layer over [astronomy-engine](https://github.com/cosinekitty/astronomy), which is an **optional peer dependency**. A page that never imports `/sky` never needs it, and the rest of the package never reaches it (a test holds that, by the import graph of every entry point).

```sh
pnpm add astronomy-engine
```

The range the package accepts is `>=2.1.19 <3`. Without it, importing `/sky` fails at once, with the runtime's own error that names the package (for Node, `Cannot find package 'astronomy-engine'`; for a bundler, `Could not resolve "astronomy-engine"`).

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

## What is here

| Function | Gives | Checked against |
|---|---|---|
| `seasons(year)` | the March equinox, June solstice, September equinox and December solstice of a year, as `Date`s (UTC) | the US Naval Observatory's table: 16 events in 1900, 2000, 2026 and 2050, the worst miss 60 seconds (the table is to the minute) |
| `moonPhases(from, to)`, `nextMoonPhase(from, { phase, within })` | the new, first quarter, full and last quarter Moon in an interval (start included, end excluded), or the next one of a kind, as `Date`s | all 50 phases of 2026 are within 41 seconds of the printed minute in the [US Naval Observatory table](https://aa.usno.navy.mil/calculated/moon/phases?date=2026-01-01&format=t&nump=50) |
| `moonAge(when)` | days since the previous new moon. The noon age the National Astronomical Observatory prints is this number at noon Japan time, rounded to one decimal | the Observatory's almanac for 2026, January's noon ages: 12.1 on the 1st, 29.1 on the 18th, 0.3 on the 19th, 12.3 on the 31st |
| `moonLunation(when)` | the Brown lunation number: which new moon the Moon is in, counting the new moon of 17 January 1923 as 1. The number advances at that instant. Earlier new moons are 0 and negative | the new moon of 6 January 2000 is 953. The new moon of 18 January 2026 is 1275, and one hour before it is 1274. Noon on 16 January 1923 is 0 |
| `moonPhaseName(when, "en" \| "ja")` | an English or Japanese label for each of the eight looks. Japanese uses five familiar names and descriptions for waxing gibbous, waning gibbous and waning crescent | [National Astronomical Observatory of Japan](https://www.nao.ac.jp/faq/a0201.html) for the names and appearance. Each label covers 45° of the Moon–Sun longitude difference |
| `findEclipses(from, to)` | every solar and lunar eclipse in an interval (start included, end not): type, kind, the moment of greatest eclipse, the obscuration of a solar one and the **umbral magnitude** of a lunar one (negative for a penumbral eclipse) | NASA's eclipse predictions for 2021 to 2030: all 22 solar and 22 lunar eclipses of the right kind; greatest eclipse within 9 s (solar) and 13 s (lunar) of NASA's dynamical time less 69 s; the lunar umbral magnitude of all 22 within 0.006 of NASA's column |
| `nextRise`, `nextSet`, `nextTransit(body, from, { observer, within })` | the next rise, set or meridian crossing of the Sun, the Moon or a planet for an observer, a `Date` or `null` | JPL Horizons rise/transit/set for the seven planets at Tokyo on 2 days: all 42 events inside the minute Horizons stamps (the stamp is the first minute after the event); the Sun agrees with `/suncalc` to 10 s |
| `riseSetTimes(body, date, { observer, timeZone })` | the rise, transit and set of the Sun, the Moon or a planet over one calendar day of an IANA time zone (23, 24 or 25 hours on a clock-change day), and `horizon`: `"crosses"`, or `"above"` or `"below"` for a body up or down all day (the poles). `timeZone` is required | the USNO's one-day service, 22 events at New York on both clock-change days of 2026 (1 November, 8 March), Sydney (4 October) and Tromso (the midnight Sun, the polar night, and the Moon above the horizon all day): the worst 28.9 s, the table being to the minute; an event the USNO puts outside the zone's day is `null` here |
| `bestTimeToLook(body, date, { observer, timeZone })` | the best moment of that calendar day to look: when the body is highest while it is above the horizon and the Sun's centre is at least 6 degrees below the horizon (the end of civil twilight). That is the transit when the transit falls in such a stretch, otherwise the end of the stretch nearer the transit. `null` when the body is never up in a dark sky that day. The Sun throws, because this is for a body seen against a dark sky | Jupiter from Vancouver on 15 January 2026: the best time is the transit, and the Sun is about 60 degrees down. From latitude 89 on 21 June there is no dark sky, so the result is `null` |
| `nextSolarTransit(body, from)` | the next time Mercury or Venus passes across the Sun, as seen from the Earth: the start, the closest moment, the finish, and the smallest separation of the centres in arcminutes. Any other body throws. Not the meridian crossing (`nextTransit`) | Mercury on 11 November 2019 and Venus on 6 June 2012: the closest moment is within two minutes of the minute NASA prints (15:19 and 01:29 UTC) |
| `solarTransits(body, from, to)` | the same solar transit readings for every event whose peak falls in the interval | the 2004 and 2012 Venus peaks in [NASA’s transit catalogue](https://eclipse.gsfc.nasa.gov/transit/catalog/VenusCatalog.html), within 60 seconds of the printed minutes |
| `lunarOccultations(target, from, to, { observer })` | disappearance, maximum, reappearance and altitude at one site for a planet or a star given by its J2000 equatorial direction in degrees | Mars from Paris on 8 December 2022, within 12 seconds of [IMCCE's contact midpoints and maximum](https://mars2022.imcce.fr/). Aldebaran from Washington, DC on 5 March 2017, within 60 seconds of [IOTA's published minutes](https://skyandtelescope.org/stargazing-and-observing/aldebaran-occultation-march-4-2017/) |
| `nextAlignment(body, from, { kind, within })` | the next conjunction, opposition or quadrature with the Sun **by ecliptic longitude** (the apparent longitudes of the Almanac and Horizons): `{ time, kind, side, inferior }`. Not the closest approach of two bodies, which `/nearest` finds | JPL Horizons' ecliptic longitudes, five events (Jupiter and Mars oppositions, Venus's superior and inferior conjunctions, Saturn's western quadrature): the worst 4.7 minutes; the Moon's alignments agree with `nextMoonPhase` to 3 minutes |
| `nextPeakMagnitude("venus", from)` | when Venus is brightest, and its magnitude, as `{ time, magnitude }`. **Venus only**: astronomy-engine supports no other body (see below) | JPL Horizons' magnitudes, 14 to 30 September 2026: 1.9 days and 0.029 magnitudes from the vertex of the curve, which is flat (-4.804 over 3 days); the engine's magnitude model is the fainter by 0.03 |
| `localSolarEclipse(from, { observer, within })` | the next solar eclipse an observer can see, with `partialBegin`, `centralBegin`, `peak`, `centralEnd` and `partialEnd` (NASA's C1, C2, maximum, C3 and C4), each a time and the Sun's altitude, and the obscuration | NASA GSFC's central-line table for 12 August 2026, six points over the Atlantic and Spain (NASA's own positions): total at each, the peak within 7.1 s of NASA's minute (the engine runs about 6.5 s early at all six), the central duration within 2.2 s and the Sun's altitude within 0.52 degrees |
| `moonLibration(when)` | the Moon's libration in longitude and latitude, its distance and size, from the centre of the Earth | JPL Horizons, 14 days: within 0.007 degrees in longitude, 0.024 in latitude, and 51 km in distance (the engine's Moon runs short smoothly); optical libration only |
| `lunarApsides(from, to)`, `lunarNodes(from, to)` | every perigee and apogee (with the distance), every crossing of the ecliptic (ascending or descending) in an interval | JPL Horizons, November 2026: the node within 22 seconds; perigee and apogee 6 to 7 minutes from where Horizons' range rate is zero (the minimum is flat; the range itself is within 1 km at perigee and 42 km at apogee) |
| `nextGreatestElongation(body, from)` | the next greatest elongation of Mercury or Venus: the moment, the angle and the side (`"east"` evening, `"west"` morning) | JPL Horizons elongation series, vertex of the parabola: Mercury 18 February 2026 within 4 minutes and 0.0005 degrees, Venus 15 August 2026 within 8 minutes and 0.0008 degrees |

## Notes on the new functions

- **Moon phase times.** Astronomy-engine finds the approximate event. From 1800 through 2199, the package refines it at the apparent ecliptic longitude crossing using the ELP2000-82B Moon and the VSOP87B Sun. These theories run in terrestrial time. Results are JavaScript dates in UTC. Outside this span the search returns the astronomy-engine result.
- **Calendar day.** `riseSetTimes` takes the day of the zone that holds `date`, from local midnight to the next, so `date` may be any moment of it. Where a clock change skips midnight, the day starts at the first moment of that date. `transit` is the upper meridian crossing and is given even for a Sun below the horizon (the USNO lists none then). `"above"` or `"below"` is judged at the middle of the day, the centre of the body against the horizon with refraction, for a day with no rise and no set.
- **Alignments.** A conjunction of Mercury or Venus is either inferior (`inferior: true`, between the Earth and the Sun) or superior; they have no opposition or quadrature, and asking throws. The Sun has none. For the Moon, a conjunction is the new Moon, an opposition the full Moon and a quadrature a quarter. The search walks day by day and settles to 0.1 s, so an event within a quarter of a second before `from` counts as at it; none within `within.days` (850 when not given) is `null`.
- **Peak magnitude, a limit of astronomy-engine.** The engine finds a peak for Venus only, because Mercury's peak is at superior conjunction and the outer planets and the Moon peak at opposition and full, which `nextAlignment` and `nextMoonPhase` give. Any other body throws a `RangeError` that says so. The magnitude of any body at any moment is in `skyBody()`.
- **Local eclipses.** The altitude is the Sun's centre with refraction, as the engine gives it, and is negative when the contact is below the horizon: an eclipse can be partly or wholly unseen. Annular eclipses are found the same way (`kind: "annular"`, the ring phase in `centralBegin` and `centralEnd`) but no reference for one was checked.
- **Eclipse circumstances.** `findEclipses` includes `solarPeak` in geographic degrees for eclipses with a central shadow at greatest eclipse, and `lunarContacts` with penumbral, partial and total windows where applicable. The 2026 August solar peak was within 0.03° of NASA’s coordinates. For the March 2026 lunar eclipse the six contact estimates were within 40 seconds of NASA’s. For solar viewing conditions at your site, use `localSolarEclipse`. For lunar visibility, check lunar rise and set across the returned contact windows. [NASA solar peak](https://eclipse.gsfc.nasa.gov/SEbeselm/SEbeselm2001/SE2026Aug12Tbeselm.html), [NASA lunar contacts](https://eclipse.gsfc.nasa.gov/LEplot/LEplot2001/LE2026Mar03T.pdf).
- **Occultations.** The Moon is a sphere. For a planet the times are for its centre crossing the lunar limb. A star uses the supplied J2000 direction, so account for its proper motion before calling if it matters for the date. Contacts below the horizon have negative altitude. The altitude does not predict daylight, weather or an obstructed view.

- **Lunar eclipse magnitude.** The engine does not report it, so the wrapper works it out from the engine's own shadow geometry (the Earth's radius with 88 km of atmosphere), and the test holds it to NASA's published column. A solar eclipse's magnitude at its greatest point is not given, only the obscuration.

The [space demo’s eclipse panel](https://johnmorrisdotca.github.io/wakusei-planets/space.html#eclipses) lists upcoming eclipses in UTC and animates a schematic on request.

To get the Moon’s mean ascending and descending node longitudes, call `lunarMeanNode(when)`. The result is in degrees in the mean ecliptic of date, from the ELP-based polynomial in Meeus, chapter 47. For an actual crossing, use `lunarNodes`. Pass its event time to `skyBody("moon", time)` to read the apparent ecliptic longitude.

## The Moon on a date

`moonCardData(when, { observer })` gives apparent magnitude, angular diameter in arcseconds, distance in kilometres, phase and age, Brown lunation number, sub-Earth and subsolar points, and the north-up pose. Supply a location for the view from that place, including local altitude and azimuth. Omit it for a geocentric view. The magnitude describes the Moon outside the atmosphere, without eclipse darkening.

The Moon on a date demo draws the NASA lunar map with that pose and lighting, overlays five parallels, and saves the card as SVG, PNG or JPEG. Its constellation comes from hoshi-stars. Consumers can pass the returned `equatorialJ2000` to that same boundary lookup when they use hoshi-stars.

On three dates in 2026, the sub-Earth and subsolar coordinates and the position angle of the pole agree with NASA’s samples within 0.01°. Orientation uses the IAU lunar terms in terrestrial time. [NASA’s 2026 samples](https://svs.gsfc.nasa.gov/5587/) · [JPL NAIF planetary constants](https://naif.jpl.nasa.gov/pub/naif/generic_kernels/pck/pck00011.tpc)

## The conventions

New names follow the API conventions draft (docs/design/api-conventions.md in the repository): angles in degrees without a suffix, lengths with their unit, times as `Date`, and `null` for an event that does not happen in the window. The older `skyBodies` fields carry a `Deg` suffix; the two stay different until 1.0.

## Defaults

The choices this entry makes:

- the `./sky` entry, with astronomy-engine as an optional peer (`peerDependencies` `>=2.1.19 <3`, `peerDependenciesMeta` optional);
- a missing peer is the runtime's own error, from a plain static import. A top-level `await import()` with a worded error would be friendlier, but the package's size measure targets ES2020, which refuses top-level await (and so would any reader's ES2020 bundler);
- result types have no `Deg` suffix, against `SkyBody`'s;
- events are `@experimental` in 0.x;
- Jupiter's moons and constellations are not wrapped: the package's own moons are already tested, and the constellation boundaries belong to hoshi-stars.
