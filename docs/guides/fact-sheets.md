---
title: Fact sheets
section: how-to
order: 15
description: Fact sheets for the Sun, the planets and Pluto and eight solar-system definitions, as plain data in English and Japanese.
---

`/fact-sheets` gives the information a page about a planet usually shows, as data you can print, search or put in a card: size, distance from the Sun, length of the year and day, number of known moons, NASA's page and a short description in English and Japanese. It has no browser code, so it runs on a server.

```ts
import { factSheet } from "@johnmorrisdotca/wakusei-planets/fact-sheets";

const mars = factSheet("mars");
console.log(mars.name.en, mars.name.ja);
console.log(Math.round(mars.radius.km), Math.round(mars.distanceFromSun.miles / 1e6), mars.yearDays, mars.rotationHours.toFixed(1));
console.log(mars.knownMoons, mars.moonsReadOn, mars.nasaPage);
console.log(mars.description.en);
```

`factSheet` accepts `"sun"`, `"mercury"` to `"neptune"` or `"pluto"` and returns a new object on each call. Any other id throws a `RangeError` naming it. The fields are:

| Field | Meaning |
|---|---|
| `radius` | the equatorial radius, in `km` and `miles` |
| `distanceFromSun` | the mean distance, in `au`, `km` and `miles` (zero for the Sun) |
| `yearDays` | the sidereal year in Earth days (`null` for the Sun) |
| `rotationHours`, `retrograde` | the sidereal rotation period, and whether the body rotates backwards (Venus, Uranus, Pluto). This is not the length of a solar day |
| `knownMoons`, `moonsReadOn` | the number of known moons and the date it was read (the number grows as moons are discovered). It is the count from `/moon-catalogue` |
| `nasaPage` | NASA's own page about the body |
| `gravityMs2` | the mean surface gravity in m/s², the same figure as `/body-physics` (for Jupiter, Saturn, Uranus and Neptune, the mean at the 1 bar level; for the Sun, the equatorial surface gravity). NASA's fact sheets, read 2026-11-18 |
| `picture` | the body's painted picture: `body` (its id) and `look` (`painted`), as `<wakusei-body>` takes them. The credit for the map is `picturesCredit([id], lang)`. The demo's fact-sheet page (`facts.html`) shows each sheet beside its picture |
| `description` | a short description written for this package, `en` and `ja` |

## Orbits of the dwarf planets and the minor bodies

`minorFact(id)` (ids in `MINOR_FACT_IDS`) gives the orbit a card can print for a dwarf planet other than Pluto, or a minor body the package draws: Ceres, Orcus, Haumea, Quaoar, Makemake, Gonggong, Eris, Sedna, Bennu, Eros, Vesta, Pallas, Chiron, Pholus, Halley and Arrokoth. `aAu` is the semi-major axis and `perihelionAu` the closest distance to the Sun, both in astronomical units, and `periodDays` the sidereal period. These are the osculating elements the package already stores (`NOTICE.md`), not a new fit. Pluto stays in `factSheet`, which gives its year, and its position comes from a fitted table rather than one ellipse. `discoveryOf` in `/discovery` says who found each body, and when.

```ts
import { minorFact } from "@johnmorrisdotca/wakusei-planets/fact-sheets";
import { discoveryOf } from "@johnmorrisdotca/wakusei-planets/discovery";

const vesta = minorFact("vesta");
console.log(vesta.name.en, vesta.aAu, vesta.periodDays);
console.log(discoveryOf("vesta")!.date?.value, discoveryOf("vesta")!.by?.value.join(", "));
```

## Your weight and age on other worlds

`weightOn(id, kilograms)` gives what a scale calibrated on Earth would read there. The Sun, the eight planets, Pluto and the Moon use NASA's gravity values. Other drawn moons use a spherical estimate from the sourced `GM` and radius in `journeyStop`. A moon without a gravity estimate, such as Styx, throws a `RangeError`.

`worldAge(id, born, on)` divides the number of Earth days lived by the world's sidereal orbital period. For moons, this is the period around their planet (27.3217 days for the Moon). `nextBirthday` gives the next whole year, including the current instant if it is a birthday. The Sun has no orbital year, so it returns `null`. The [children’s demo](https://johnmorrisdotca.github.io/wakusei-planets/kids.html#world-title) compares both readings.

```ts
import { weightOn, worldAge } from "@johnmorrisdotca/wakusei-planets/fact-sheets";

console.log(weightOn("mars", 40) < 40);
const age = worldAge("mars", Date.UTC(2016, 0, 1), Date.UTC(2026, 0, 1));
console.log(age !== null && age.years < 6);
```

## Solar system terms

`solarSystemDefinition(term)` returns a term's name and definition in English and Japanese, with the names and links of its sources. `SOLAR_SYSTEM_TERMS` lists the eight keys in reading order.

```ts
import { SOLAR_SYSTEM_TERMS, solarSystemDefinition } from "@johnmorrisdotca/wakusei-planets/fact-sheets";

for (const term of SOLAR_SYSTEM_TERMS) {
  const { name, description, sources } = solarSystemDefinition(term);
  console.log(name.en, description.en);
  for (const source of sources) console.log(source.name, source.url);
}
```

A planet and a dwarf planet both orbit the Sun directly and are rounded by their own gravity. A planet has also gained gravitational control of the neighbourhood around its orbit. [IAU General Assembly Resolution 5A (2006)](https://www.iau.org/IAU/Iau/News/PR2006/iau-2006-general-assembly-resolution-votes.aspx)

A moon has another body as its main source of gravity. Even an asteroid can have a moon of its own. Many asteroids go around the Sun between Mars and Jupiter. Solar heating can give a comet a cloud of gas and dust and bring out its tails. [NASA Science on moons](https://science.nasa.gov/solar-system/moons/), [asteroids](https://science.nasa.gov/solar-system/asteroids/) and [comets](https://science.nasa.gov/solar-system/comets/)

A piece of rock in interplanetary space may be a **meteoroid**. If it enters an atmosphere at high speed, the light and other effects are a **meteor**. A solid piece that survives the meteor phase is a **meteorite**. Some reach the ground. About 30 micrometres to 1 metre is the IAU's usual size range for a meteoroid. The word can cover any size of object in meteor observations. [IAU Commission F1 meteor terms (2017)](https://www.iau.org/common/Uploaded%20files/Definitions%20of%20terms%20in%20meteor%20astronomy_F1.pdf), [NASA Science on meteors and meteorites](https://science.nasa.gov/solar-system/meteors-meteorites/)

On Venus, a turn measured against the stars takes about 243 Earth days. Its year lasts about 225 Earth days, and successive solar noons are about 117 Earth days apart. [NASA Venus Facts](https://science.nasa.gov/venus/venus-facts/), [NASA GISS on the Venus solar day](https://science.nasa.gov/earth/climate-change/nasa-climate-modeling-suggests-venus-may-have-been-habitable/)

## Data sources

Radius and rotation are the IAU working group's values, and distance comes from JPL's approximate elements (both already in the package; see `NOTICE.md`). The year comes from NASA's planetary fact sheets, and surface gravity is the same value as in `/body-physics` (NASA's fact sheets, read 2026-11-18; the Moon's 27.3217-day revolution is from its own sheet). Moon counts come from JPL's planetary satellite page. The links point to NASA pages without copying from them. The descriptions were written for this package; no text from NASA, the IAU, an encyclopedia or another package is copied.

## Migrating from npm-solar-system

If you used npm-solar-system's `getMars()` and similar functions, this module has the same facts and more. It is ES modules only, and since `require()` of an ES module works on Node 24 and later, `const { factSheet } = require("@johnmorrisdotca/wakusei-planets/fact-sheets")` works too. A list of meteor showers and a demo page are not available yet.
