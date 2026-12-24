---
title: Famous spacecraft
section: how-to
order: 17
description: "Nineteen craft, including Pioneer 10, Solar Orbiter and Starman in the Tesla Roadster: facts, mission events, and each craft's position on any date, fitted to JPL Horizons. Each craft has its own data table."
---

`/spacecraft` tells you where each of nineteen craft is on a given date and what happened on its voyage. The craft are:

- Voyager 1 and 2, New Horizons, Pioneer 10 and 11, Cassini, Galileo, Juno, Parker Solar Probe and the James Webb Space Telescope.
- Eight more in deep space: BepiColombo, Psyche, Europa Clipper, Lucy, JUICE, Hayabusa2, OSIRIS-APEX and Solar Orbiter.
- Starman in the Tesla Roadster (`roadster`). Its path is the one `/roadster` has: `loadSpacecraft("roadster")` loads that 20 kB table, and `findSpacecraft("tesla")` or `findSpacecraft("スターマン")` finds it.

Each path is a table fitted to JPL Horizons across Horizons' whole record of the craft, from about an hour after launch to the end of the mission (for craft still flying, to the end of Horizons' predicted path). The code runs anywhere, without a DOM or three.js, and each craft's table loads only when you ask for it. The [spacecraft page](https://johnmorrisdotca.github.io/wakusei-planets/craft.html) draws a craft's path and its position on a date, with facts and mission events. The date advances as soon as the page opens, and times are shown in your local time.

```ts
import { loadSpacecraft, SPACECRAFT, spacecraftLightTime, spacecraftPosition, spacecraftSpeed, spacecraftSunDistance } from "@johnmorrisdotca/wakusei-planets/spacecraft";

await loadSpacecraft("voyager1");
const day = Date.UTC(2026, 10, 8);
console.log(SPACECRAFT.voyager1.name.en, "is", (spacecraftSunDistance("voyager1", day) / 149597870.7).toFixed(1), "au from the Sun");
console.log("a radio signal takes", (spacecraftLightTime("voyager1", day) / 3600).toFixed(1), "hours to reach it, and it moves at", spacecraftSpeed("voyager1", day).toFixed(1), "km/s");
console.log("x, y, z in au:", spacecraftPosition("voyager1", day).map((km) => (km / 149597870.7).toFixed(1)).join(", "));
```

The spacecraft demo starts at the current time if the selected craft has a path for it. At the default speed, the whole tabulated path plays in 63 seconds, fast enough to see a deep-space craft move. Pausing keeps the time and playback settings in the link. A dated link without a speed, or the reduced-motion setting, starts paused.

## The first ten craft

| Id | Craft | Horizons' record | Table, gzipped |
|---|---|---|---|
| `voyager1` | Voyager 1 | 1977-09-05 to 2099-12-31 | 3.2 kB |
| `voyager2` | Voyager 2 | 1977-08-20 to 2099-12-31 | 4.7 kB |
| `newhorizons` | New Horizons | 2006-01-19 to 2049-12-31 | 2.0 kB |
| `pioneer10` | Pioneer 10 | 1972-03-03 to 2049-12-31 | 2.6 kB |
| `pioneer11` | Pioneer 11 | 1973-04-06 to 2049-12-31 | 3.7 kB |
| `cassini` | Cassini | 1997-10-15 to 2017-09-15 | 127 kB |
| `galileo` | Galileo | 1989-10-19 to 2003-09-30 | 25 kB |
| `juno` | Juno | 2011-08-05 to 2028-09-02 | 77 kB |
| `parker` | Parker Solar Probe | 2018-08-12 to 2029-12-31 | 27 kB |
| `webb` | James Webb Space Telescope | 2021-12-25 to 2031-11-01 | 3.3 kB |

`SPACECRAFT.<id>.record` holds the first and last moments that Horizons itself gives for each craft (milliseconds since 1970, UTC). A date outside that range throws a `RangeError` naming the date and the record. The record starts about an hour after launch. For a craft still flying (and for Pioneer 10 and 11, which have lost contact), it ends with Horizons' predicted path, so positions after today are predictions.

A craft that orbits a planet needs far more data than one that flies past. Cassini orbited Saturn nearly 300 times, and each close pass needs its own short segments in the fit. The tables are separate files, and `loadSpacecraft()` with no arguments loads them all (about 460 kB gzipped). A page that draws only Voyager 1 asks for `"voyager1"` and loads 3 kB.

## Eight more craft, from deep space

Eight more craft were added on 2026-11-11, each with its own table made the same way: BepiColombo, Psyche, Europa Clipper, Lucy, JUICE, Hayabusa2, OSIRIS-APEX (the OSIRIS-REx craft after it returned its sample) and Solar Orbiter. Each includes its launch, agency (ESA, JAXA or NASA), status, mission page and planet and asteroid flybys. Like `roadsterStats` for the car, `spacecraftStats(id, when)` gives a craft's distance from the Sun and the Earth in kilometres and astronomical units with the light time, its speed relative to each, and the days since launch.

| Id | Craft | Horizons' record | Table, gzipped |
|---|---|---|---|
| `bepicolombo` | BepiColombo | 2018-10-20 to 2027-04-11 | 107 kB |
| `psyche` | Psyche | 2023-10-13 to 2029-02-24 | 3.2 kB |
| `europaclipper` | Europa Clipper | 2024-10-14 to 2034-09-03 | 37 kB |
| `lucy` | Lucy | 2021-10-16 to 2033-03-13 | 4.4 kB |
| `juice` | JUICE | 2023-04-14 to 2031-07-21 | 4.4 kB |
| `hayabusa2` | Hayabusa2 | 2014-12-03 to 2027-01-28 | 7.0 kB |
| `osirisapex` | OSIRIS-APEX | 2016-09-08 to 2030-03-22 | 7.7 kB |
| `solarorbiter` | Solar Orbiter | 2020-02-10 to 2030-11-20 | 11 kB |

Each table stays within 1,000 km of Horizons' samples near a planet and within a millionth of the distance from the Sun elsewhere, measured the same way as for the first ten. The worst error is 850 km on held-back samples and 830 km on new samples at random times. BepiColombo needs 918 short segments because of its engine's thrust arcs and six passes of Mercury.

A flyby's date is the day of closest approach on Horizons' path, tested against Horizons, and may differ from an agency's announced date by a day or more. When checked on 2026-11-11, JUICE's second Earth flyby (ESA: 28 September 2026, 11:45 UTC) and Lucy at Eurybates (NASA: 11 August 2027) matched the path. Lucy at Patroclus did not: the path says 27 February 2033 and NASA's page says 3 March 2033, Eastern Time. The package always gives the path's date. For Hayabusa2's flyby of the asteroid Torifune, the package gives JAXA's time, 18:30 JST on 5 July 2026 (09:30 UTC), which the path matches to within a minute. Everything after today is Horizons' prediction.

Two unconfirmed cautions about Horizons' record:

- The paths of Hayabusa2 (December 2020) and OSIRIS-APEX (September 2023) pass within 7,000 km of the Earth's centre on the dates their sample capsules landed. Hayabusa2's closest point is at 17:33 UTC on 5 December 2020, and JAXA estimated that the capsule landed between 02:47 and 02:57 JST on 6 December, about 17:50 UTC. Near those dates, the record may follow the capsule rather than the craft.
- Psyche's path jumps by 1,968,170 km on 2027-03-01, where two solutions meet. As with the other craft, the jump is listed in `joins`.

## Functions

| Function | Gives |
|---|---|
| `SPACECRAFT` and `SPACECRAFT_IDS` | the facts of each craft: name in English and Japanese, launch date and site and vehicle, agency, end of mission, status, NASA's mission page, Horizons' number, the record and the voyage's events |
| `loadSpacecraft(...ids)` | loads the tables (all nineteen if you pass none); call it once and await it |
| `findSpacecraft(text)` | the craft whose id, name or alternative name contains the text, ignoring differences in case, character width, spaces and punctuation |
| `spacecraftPosition(id, when)` | x, y, z in kilometres from the Sun, in the J2000 ecliptic frame (the axes of `heliocentric`, which is in astronomical units) |
| `spacecraftVelocity(id, when)` and `spacecraftSpeed(id, when)` | the velocity in km/s relative to the Sun, and its length |
| `spacecraftSunDistance(id, when)` and `spacecraftEarthDistance(id, when)` | the distance in kilometres from the Sun's centre and from the Earth's centre |
| `spacecraftLightTime(id, when)` | seconds a radio signal takes from the Earth to the craft |
| `spacecraftStats(id, when)` | distance from the Sun and the Earth (km, au, light time), speed relative to each, days since launch |
| `spacecraftErrorKm(id)` | the worst error of the loaded path against Horizons, measured when the table was made |

`when` is a `Date` or milliseconds since 1970 (UTC), as elsewhere in this package. Using a table that is not loaded throws an `Error` telling you to call `loadSpacecraft`. An unknown craft or an invalid date throws a `RangeError`.

## The voyage

Each craft's `events` list gives its launch, flybys, orbit insertions, arrivals and end of mission in order, with names in English and Japanese. It can also include perihelia, aphelia and deployments; Huygens' release from Cassini has the kind `"deployment"`. For a flyby, `body` names a planet or Pluto where applicable, and `distanceKm` gives the closest reported distance above the cloud tops or surface where available. Moon and asteroid flybys name the target in `name`. `precision` is `"minute"` when the time is known and `"day"` when only the date is.

```ts
import { loadSpacecraft, SPACECRAFT, spacecraftEarthDistance, spacecraftSunDistance } from "@johnmorrisdotca/wakusei-planets/spacecraft";

await loadSpacecraft("voyager2");
for (const event of SPACECRAFT.voyager2.events) {
  const when = Math.max(event.date, SPACECRAFT.voyager2.record.start);
  const sun = spacecraftSunDistance("voyager2", when) / 149597870.7;
  const earth = spacecraftEarthDistance("voyager2", when) / 149597870.7;
  console.log(new Date(event.date).toISOString().slice(0, 10), event.name.en.padEnd(14), sun.toFixed(1), "au from the Sun,", earth.toFixed(1), "au from the Earth");
}
```

The spacecraft chart and the flat solar system end each line just before a join in Horizons' record and start a new one at the join. The chart starts with the Sun and the planetary encounters in view. Faint rings show the planets' orbits, and an arrow marks an outbound path that continues off the chart. Choose **Whole path** to see the entire record. To draw a path from launch to a given date, step through the dates from `record.start` and call `spacecraftPosition`, breaking the line at each of the craft's `joins`.

## Accuracy

Each table was fitted so that every sample in Horizons' record stays within a limit. Near a planet or flyby target, and while orbiting Saturn or Jupiter, the limit is 1,000 km. Elsewhere it is a millionth of the distance from the Sun, about 0.2 arc-seconds seen from the Sun (25,000 km for Voyager 1 today), but never less than 1,000 km. Segments are as long as the limit allows, from seconds near a planet to years during cruise. Speed is fitted to within 1 per cent of the speed in the samples. Errors on samples held back from the fit, and on 240 new samples at random times outside the fitting grid:

| Craft | Worst held back | Worst on fresh samples |
|---|---|---|
| Voyager 1 | 42,000 km (in 2100, at 370 au) | 24,000 km |
| Voyager 2 | 35,000 km (in 2100) | 26,000 km |
| New Horizons | 8,800 km (in 2050) | 6,800 km |
| Pioneer 10 | 13,000 km (in 2050) | 8,500 km |
| Pioneer 11 | 11,000 km (in 2050) | 7,100 km |
| Cassini | 931 km | 802 km |
| Galileo | 844 km | 602 km |
| Juno | 840 km | 758 km |
| Parker Solar Probe | 848 km | 567 km |
| James Webb Space Telescope | 840 km | 670 km |

The tests check each craft against its limit at Horizons sample dates that were not used in the fit (`test/data/spacecraft-horizons.json`), keep every table within its size budget, and compare each flyby with the fitted path's closest approach: the date within 10 minutes (18 hours where NASA gives only a date) and the distance within a few per cent. Speed on those samples is within 2 per cent of Horizons' value. The worst speed error on the new random samples was 3 per cent (Pioneer 10, 12 km/s).

Where two orbit solutions meet, Horizons' record itself jumps. `SPACECRAFT.<id>.joins` lists each jump and its size: Voyager 1 jumps 65,000 km on 1981-01-01, Voyager 2 14,000 km on 1989-08-29, Pioneer 10 four times (up to 126,000 km in 1983), Pioneer 11 six times (up to 459,000 km in 1976), Cassini 6,000 km in 2002 and Parker 80,000 km on 2025-06-25. The tables keep these jumps, so break any line drawn through a join. The jumps are in Horizons' data, not errors in the fit.

## Where the facts come from

Positions come from JPL Horizons. The mission records listed in [NOTICE.md](../../NOTICE.md) also cover the Voyager heliopause crossings, Parker's first 29 perihelia through September 2026, the Huygens release and landing, Cassini at Masursky, and Juno's close flybys of Ganymede, Europa and Io. Perihelion distances are measured from the Sun's surface. A time is given where a source reports one. Where the mission page and the path disagree about these flybys, the package uses the path's date.

- Europa Clipper at Earth: NASA reports closest approach on 2026-12-03 at 20:14 UTC, 3,228 km above Earth's surface. [NASA's flyby report](https://science.nasa.gov/blogs/europa-clipper/2026/12/03/nasas-europa-clipper-successfully-completes-earth-gravity-assist/)
- Voyager 2 at Saturn: NASA's page gives the closest approach as 01:21 UT on 1981-08-26, and the path's closest approach is at 03:24 UTC. Only the date is kept.
- Cassini: the page's timeline dates the first Venus flyby 25 April 1998 and the Earth flyby 17 August 1999; the path's closest approaches are 26 April 13:44 UTC and 18 August 03:28 UTC, and those dates are kept. The page times the Saturn orbit insertion 9:12 p.m. UTC on 1 July 2004; the path's closest approach is at 02:38 UTC on 1 July, and only the date is kept.
- New Horizons flew about 12,500 km above Pluto's surface, according to the Deep Space Network's flyby record and JPL Horizons. At Arrokoth the mission page gives 3,500 km and Horizons gives 5,500 km, a difference within Horizons' uncertainty in the small body's position.
- Juno's orbit insertion: NASA's record gives 03:53 UT, the time the burn was confirmed at the Earth; the path's closest approach is at 02:47 UTC on 5 July 2016. Only the date is kept.
