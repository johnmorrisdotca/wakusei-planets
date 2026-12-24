---
title: Every known moon
section: how-to
order: 20
description: "All 468 known moons of the planets and dwarf planets, as listed by JPL on 2026-11-18: names and designations, discoverer and year, mean orbit, size where known, and position on any date, with its measured error. The elements load the 35 kB table on demand."
---

[日本語](ja/moon-catalogue.md)

The package draws 46 moons in full, each with its own look, size, rotation and orbit (fitted to JPL Horizons or computed from a published theory). `/moon-catalogue` lists 468 moons from the 2026-11-18 snapshot, including those 46. For each it gives the name (or the provisional designation if it has no name yet), the planet, the discovery year and discoverer, the mean orbit, the size where it has been measured or can be calculated, and the group. It also computes where each moon is on any date from its mean orbit, and records the measured error of that position. It runs anywhere, without a DOM or three.js, needs no loading step, and the rows (about 35 kB gzipped) are available directly from this entry point. The elements load them when the reader asks for the catalogue.

```ts
import { catalogueMoonPosition, catalogueMoonsOf, findCatalogueMoon, moonCounts, MOON_CATALOGUE_FETCHED } from "@johnmorrisdotca/wakusei-planets/moon-catalogue";

const saturn = moonCounts().saturn!;
console.log(`Saturn has ${saturn.total} known moons, ${saturn.named} with a name (as of ${MOON_CATALOGUE_FETCHED})`);
const himalia = findCatalogueMoon("Himalia")!;
console.log(himalia.label, "found", himalia.discovery.year, "by", himalia.discovery.by, "in the", himalia.group, "group");
const [x, y, z] = catalogueMoonPosition(himalia, new Date("2026-11-11T00:00:00Z"))!;
console.log("about", Math.round(Math.hypot(x, y, z) / 1e6), "million km from Jupiter; placed", himalia.grade, `(worst ${himalia.accuracy!.worstDegrees.toFixed(1)} degrees off)`);
console.log(catalogueMoonsOf("jupiter", "carme").length, "moons in Jupiter's Carme group");
```

## Number of moons

| Planet or dwarf planet | Moons | Named | Placed |
|---|---|---|---|
| Earth | 1 | 1 | 1 |
| Mars | 2 | 2 | 2 |
| Jupiter | 115 | 57 | 115 |
| Saturn | 293 | 63 | 292 |
| Uranus | 29 | 27 | 29 |
| Neptune | 16 | 14 | 16 |
| Pluto | 5 | 5 | 5 |
| Orcus, Haumea, Quaoar, Makemake, Gonggong, Eris | 1, 2, 1, 1, 1, 1 | 6 | 0 |
| **All** | **468** | **175** | **460** |

`moonCounts()` gives these numbers, and `MOON_CATALOGUE_FETCHED` the day they were read. Ceres and Sedna have no known moon.

A moon is "placed" when it has a mean orbit. Eight are not. S/2009 S 1, a moonlet in Saturn's rings, is listed by JPL with no orbit. JPL's Small-Body Satellites service also gives no orbit for the seven moons of the dwarf planets other than Pluto. Four of those seven (Vanth, Hiʻiaka, Namaka and Dysnomia) are among the package's own moons, and the main entry point places them using the papers named in [NOTICE.md](../../NOTICE.md). One more moon, Daphnis, has an orbit but no Horizons position near 2026 to check it against, so it is `unmeasured`.

## Fields

| Field | Meaning |
|---|---|
| `id`, `label`, `name`, `designation`, `number` | the id ("himalia", "s-2003-j-18"), the display label (the name, or else the designation), the IAU name, the provisional designation and the IAU number in Roman numerals |
| `ja` | the Japanese name in katakana, for the 46 moons drawn in full and 110 more from `scripts/moon-catalogue-ja.json`, each with the published Japanese list it was taken from (the moon table of the National Museum of Nature and Science, mainly from the Rika Nenpyo, and Japanese Wikipedia). It is `null` for the 19 named moons with no katakana name in any Japanese list yet, and for all designations; a Japanese page shows their English name or designation |
| `host`, `code` | the planet or dwarf planet, and the JPL (NAIF) id that Horizons uses for the moon (501 for Io) |
| `discovery` | `year`, `by` (the discoverers or spacecraft team, as JPL writes them) and `reference` (where it was announced: an IAU Circular, a Minor Planet Electronic Circular, a CBET, or "IAU WGPSN" for moons with long-standing names) |
| `orbit` | the mean orbit: `a`, `e`, `w`, `m`, `i`, `node`, `periodDays` (fitted to Horizons), the periods in years of the periapsis and node (`apsisYears`, `nodeYears`), the reference plane (`frame`, with its `pole`), the epoch (2026-01-01) and the JPL ephemeris it came from |
| `retrograde`, `group` | whether it orbits against its planet's rotation, and its dynamical group (below) |
| `radiusKm`, `radiusSigmaKm`, `radiusFrom`, `albedo`, `magnitude`, `magnitudeFrom` | the size and its source (below), the albedo where JPL gives it, and the magnitude (V(1,0) from JPL's sheet, or the V(1,0) column of the Almanac) with which of the two it is: `sheet` or `usno` |
| `accuracy`, `grade` | how far `catalogueMoonPosition` was from JPL Horizons, and the resulting grade (below) |
| `full` | `true` for the 46 moons drawn in full; the main entry point's `moonVector` and `system` give much better positions for these |

A value the sources do not give is `null`, never guessed.

## Groups

A moon's `group` is the package's own classification by mean orbit, using the rules below. The group names are the usual ones, after the largest member. A moon is irregular when JPL gives its mean orbit relative to the ecliptic (the Sun's pull affects it more than its planet's bulge does; the Moon is the one exception) or when it is more than 100 planet radii out. The others are regular.

| Group | Rule | Moons |
|---|---|---|
| `major` | regular, 150 km of radius or more | 20 |
| `inner` | regular, smaller, inside its planet's innermost major moon | 33 |
| `regular` | the other regular moons (Phobos, Deimos, Hyperion, Saturn's small moons that share an orbit, Pluto's small moons) | 14 |
| `themisto` | Jupiter, prograde, under 9 million km | 1 |
| `himalia` | Jupiter, prograde, 10 to 13 million km, under 35 degrees | 11 |
| `carpo` | Jupiter, prograde, 45 degrees or more | 2 |
| `valetudo` | Jupiter, the other prograde one | 1 |
| `ananke` | Jupiter, retrograde, under 160 degrees, under 22 million km | 29 |
| `carme` | Jupiter, retrograde, 160 degrees or more | 41 |
| `pasiphae` | Jupiter, retrograde, under 160 degrees, 22 million km or more | 22 |
| `inuit` | Saturn, prograde, 42 degrees or more | 39 |
| `gallic` | Saturn, prograde, under 42 degrees | 19 |
| `norse` | Saturn, retrograde | 210 |
| `prograde` | Uranus and Neptune, prograde | 5 |
| `retrograde` | Uranus and Neptune, retrograde | 13 |
| `none` | no mean orbit | 8 |

Distances are semi-major axes, and angles are inclinations to the ecliptic. The boundaries between groups are the gaps between clusters of orbits in this table, so a moon near a boundary could belong to either side.

## By family

`moonFamilies(host)` lists a planet's moons by family, the nearest family first and the moons in each by distance from the planet. A family is a regrouping of the `group` values for each planet, used only for sorting lists, and every moon of a planet is in exactly one.

| Planet | Families and their number of moons |
|---|---|
| Jupiter | `galilean` 4, `inner` 4 (Amalthea, Thebe, Metis, Adrastea), `himalia` 11, `ananke` 29, `carme` 41, `pasiphae` 22, `other` 4 (the irregular moons that belong to none of the four groups: Themisto, Carpo, Valetudo and S/2018 J 4) |
| Saturn | `inner` 25 (its major and inner moons), `inuit` 39, `gallic` 19, `norse` 210 |
| Uranus, Neptune | `inner` (19 and 8) and `irregular` (10 and 8) |
| Earth, Mars, Pluto and the dwarf planets | one family, `moons` |

Each family has:

- `names` in English and Japanese, and `count`.
- `named` (moons with a name), `sized` (with a size) and `estimated` (with an estimated size).
- `largestKm` and `smallestKm` radii, with `largestIsEstimate` and `smallestIsEstimate`.
- `direction`: `prograde`, `retrograde`, `mixed`, or `null` for a planet with no placed moons.
- `color`, the orbit colour in group mode.
- `moons`, each with its `radiusKm` and an `estimate` flag.

A size is an estimate when `radiusFrom` is `derived` (see Sizes), and `estimated` counts those. A moon without a size has `radiusKm: null`, never a guess.

```ts
import { moonFamilies, moonOrbitKey } from "@johnmorrisdotca/wakusei-planets/moon-catalogue";

for (const family of moonFamilies("jupiter")) {
  console.log(family.names.en, family.count, "moons,", family.estimated, "of their sizes estimated");
}
// which way the colours of the orbits go: the key is data, with the number of moons each colour holds
console.log(moonOrbitKey("direction").map((entry) => `${entry.names.en}: ${entry.count}`));
```

`moonOrbitKey("group")` and `moonOrbitKey("direction")` return the colour key for the orbits in the space view (`moon-colors`): a list of `{ id, names, color, count }` entries, with `names` in English and Japanese. Pass the planets whose moons are shown (`moonOrbitKey("group", ["saturn"])`) to count only theirs. `moonOrbitColor(moon, by)` returns the colour of one moon's orbit, and `catalogueMoonOrbit(moon, when)` the orbit itself, a closed line of points around the planet in kilometres, in the same axes as `catalogueMoonPosition`.

## Positions and their accuracy

`catalogueMoonPosition(moon, when)` returns x, y, z in kilometres from the planet's centre, in the J2000 ecliptic frame (the axes of `moonVector`), computed from the moon's mean orbit. The orbit's shape, plane and the rotation rates of its periapsis and node are from JPL's "Planetary Satellite Mean Elements". The moon's position along the orbit and its speed are set from JPL Horizons: its position on 2026-01-01 sets the first, and its positions 1, 31 and 90 days later the second. Used as published, JPL's mean elements put the moons of Saturn, Uranus, Neptune and Pluto tens of degrees from Horizons even at their own epoch (the package found the same for its own 29 moons, and fitted them to Horizons). A mean orbit ignores the Sun's month-to-month pull and the moons' pulls on each other, so the position drifts. Every moon was compared with Horizons on three dates not used to set the orbit (2025-07-02, 2026-07-02 and 2027-07-02), and `accuracy` records the worst distance and the worst angle as seen from the planet:

| `grade` | Worst angle near 2026 | Moons | Regular | Irregular |
|---|---|---|---|---|
| `close` | under 1 degree | 37 | 36 | 1 |
| `rough` | under 10 degrees | 140 | 17 | 123 |
| `loose` | 10 degrees or more: right orbit, wrong place on it | 282 | 13 | 269 |
| `unmeasured` | no Horizons position to measure against | 1 | 1 | 0 |
| `none` | no orbit | 8 | | |

Regular moons are accurate: the median worst angle is 0.5 degrees for the major moons and 0.6 for the inner ones. Irregular moons are not, because the Sun's pull shifts each one along its orbit by tens of degrees within months, which a mean orbit cannot follow. The median worst angle is 10 degrees for Saturn's Norse group, 12 for Jupiter's Himalia group, 25 to 27 for Saturn's Inuit and Gallic groups, 35 for Jupiter's Ananke group and over 50 for its Carme and Pasiphae groups.

Every grade here is less accurate than the positions of the 46 moons drawn in full, which the main entry point gives within arc-seconds to a few arc-minutes (see [Accuracy](accuracy.md)). Decades away (1990, 2000 and 2040) the drift is much larger (`accuracy.farDegrees`). Use the catalogue's positions to show roughly where a small moon is around its planet, not to point a telescope.

## Better positions for irregular moons near 2026-12-01

For the irregular moons of the giant planets there is a much more accurate position near the present. Each has its JPL Horizons osculating orbit (the two-body orbit that matches its position and velocity on one day) for 2026-12-01, stored as `osculating` (`MOON_OSCULATING_EPOCH_JD`, 2461375.5). `catalogueMoonPosition` uses it within `MOON_OSCULATING_DAYS` (150 days) of that day, and the mean orbit otherwise.

It was compared with Horizons for all 393 moons on 16 dates not used to set the orbit, from 15 to 210 days on either side. Within 150 days, over all moons and dates, the median error is 0.06 degrees, 95% are within 0.9 degrees, and the worst, a few of Jupiter's moons at the edge of the period, is 7 degrees. The worst for Saturn's moons is 1.1 degrees, and for those of Uranus and Neptune 0.1. A mean orbit is off by tens of degrees. `accuracy` and `grade` still describe the mean orbit, measured on dates outside this period.

The data is in `src/data/moon-osculating.ts`, stored as whole numbers (about 7 kB gzipped, the amount the `/moon-catalogue` chunk grew by). `scripts/make-moon-osculating.py` generates it with one Horizons request per moon, covering the epoch and the test dates together, and caches the responses outside the repository. To refresh it, run the script with a new `--epoch`.

## Sizes

`radiusFrom` says where a radius comes from:

| `radiusFrom` | Moons | Source |
|---|---|---|
| `measured` | 46 | JPL's "Planetary Satellite Physical Parameters" (uncertainty in `radiusSigmaKm`) |
| `sheet` | 19 | the radius on the moon's Horizons data sheet |
| `derived` | 50 | calculated from brightness: 26 whose sheet gives only a V(1,0) magnitude, and 24 irregular moons with a V(1,0) from the U.S. Naval Observatory's satellite table for The Astronomical Almanac |

`magnitudeFrom` is `sheet` or `usno`. For `usno`, the source file is `MOON_MAGNITUDE_PAGES[host]`, read on `MOON_MAGNITUDES_READ` (2026-11-23), and only that one value is used. The values are kept in `scripts/moon-catalogue-magnitudes.json`, made by `scripts/make-moon-magnitudes.py` with one request; the build script reads them, so `--refresh` keeps them. Where the Almanac leaves a cell blank, it stays blank: Horizons gives no V(1,0) for those moons, and the Minor Planet Center's service blocks programs in its robots.txt.

A derived radius is half of D = 10^(3.1236 − 0.5 log10(albedo) − 0.2 V), the formula used by NASA/JPL's asteroid size estimator, with the sheet's albedo where it has one and `ASSUMED_ALBEDO` (0.04, the sheet's albedo for Himalia) otherwise. The other 353 moons have no size: the seven moons of the dwarf planets other than Pluto, the regular and inner moons with no size listed by JPL, and the irregular moons with no V(1,0) in the Almanac.

## In the space view

`moons` on `<wakusei-space>` chooses which planets show every catalogued moon. `major`, the default, draws only the moons drawn in full. `all` adds every other moon of the planet as a small clickable dot with its orbit. It can be set for one planet or for all, and a planet's own setting takes priority:

```html
<wakusei-space moons="major" moons-of="jupiter=all saturn=all" moon-colors="direction"></wakusei-space>
```

```ts no-run
import type { WakuseiSpace } from "@johnmorrisdotca/wakusei-planets/space/element";

const space = document.querySelector<WakuseiSpace>("wakusei-space")!;
space.moons = "all";                 // every planet at once (the default for planets with no choice of their own)
space.setMoons("all", "saturn");     // Saturn alone
space.setMoons("major");             // every planet at once, and every planet's own choice is cleared
space.moonsFor("saturn");            // "all"
space.moonHosts;                     // the planets showing every moon now, in the view's order
space.moonColors = "direction";      // the orbits' colours: "group" (the default) or "direction"
```

A dot is at the position `catalogueMoonPosition` gives, drawn closer in the compressed scale by the same mapping as the other moons. Its orbit is a closed line coloured by the moon's family (`moon-colors="group"`, each family's `color`) or by its direction (`direction`: blue for orbits in the direction of the planet's rotation, red for orbits against it). `moonOrbitKey(by, hosts)` returns the colour key as data, so you can draw your own legend. The dots are one draw call and the orbits another. They are built once for a given scale, colouring and month, and afterwards only move with their planet, so a redraw at the same scale rebuilds nothing and nothing is drawn at rest. The catalogue is a separate chunk, which the view downloads the first time a planet is set to `all` or a filter is applied. `stats.allMoons` reports whether any planet is set to `all`, whether the catalogue has loaded, how many dots and orbits the last draw included and which planets show them. If you give the element your own subset of three.js (`setThreeLoader`), it must include `Points`, `PointsMaterial`, `LineSegments` and `LineBasicMaterial`.

A dot can be pressed within 9 CSS pixels, but named bodies take priority. The first press selects the moon and fires `wakusei-body-select`, `wakusei-body-click` and `wakusei-moon-click` with `{ id, name, kind: "catalogue-moon", host }`. A second press on the same moon centres its planet. Hovering over one fires `wakusei-body-hover` with the same detail. `all-moons` and `space.allMoons` still work and mean `moons="all"` for every planet. The demo lists the matching moons of the planet in view, with their sizes and the orbit colour key; open a moon's card for its designation, discovery, orbit, radius, accuracy and sources.

The dots show each moon's orbit and roughly where the moon is on it. Regular moons are within about half a degree, but many small outer moons drift tens of degrees within a year (see the table of grades above), so a dot is not an exact position.

## Filtering the catalogue

The planet and space elements take the same `moonFilter` object and attributes. Conditions are combined. An empty object, or no attributes, includes every moon in the selected mode.

| Attribute | JavaScript field | Values |
|---|---|---|
| `moon-status` | `status` | `named` has an IAU name, `numbered` has a number and no name, `provisional` has neither |
| `moon-size-class` | `size` | `major` means the moon is drawn in full, `measured` is a smaller moon with a measured radius, `estimated` is a smaller moon with a radius estimated from its brightness |
| `moon-group` | `group` | One of `MOON_GROUPS`, such as `himalia` or `norse` |
| `moon-direction` | `direction` | `prograde` or `retrograde` |
| `moon-discovered` | `discovered` | One year or an inclusive range such as `2000..2026`. Either endpoint can be left open. In JavaScript use `{ from: 2000, to: 2026 }`. |

A moon with only a data-sheet radius, or none, appears only when no size class is selected. A discovery range excludes moons with no discovery year. In the compressed scale, `moon-size` still sets the size multiplier.

```ts
import { catalogueMoonsOf, filterMoonCatalogue } from "@johnmorrisdotca/wakusei-planets/moon-catalogue";

console.log(filterMoonCatalogue({ direction: "retrograde", discovered: { from: 2000 } }, catalogueMoonsOf("jupiter")).length);
```

In the demos, open **More filters** to set the discovery range or to play the discoveries from 1610 to 2026. Playback adds moons in the order of their discovery years and highlights the newest ones. The view's date still follows its own clock. The catalogue includes moons with no orbit; they can appear in the list and have a card.

## Keeping the catalogue current

New moons are announced every year, and orbits are refined. `python3 -I scripts/make-moon-catalogue.py --cache DIR --refresh` reads JPL's pages again. Horizons responses for known moons stay cached, so only new moons need requests. Before writing, the script prints what has changed compared with the table in the repository: added or removed moons, designations that have been given names, and changed orbits, sizes, discoveries or groups. `--dry` prints the changes without writing. After a refresh, update the counts fixed in `test/moon-catalogue.test.ts` and the numbers in this guide. The script sends one request at a time, with a pause between them, as JPL's terms require, and nothing calls JPL at run time.

## Where the numbers come from

All the data is from NASA/JPL (Solar System Dynamics; a US government work, credit NASA/JPL-Caltech), read on 2026-11-18 by `scripts/make-moon-catalogue.py`:

- mean orbits from "Planetary Satellite Mean Elements" (with each moon's position and rate from Horizons);
- names, designations, years, discoverers and announcements from "Planetary Satellite Discovery Circumstances";
- measured radii from "Planetary Satellite Physical Parameters";
- the moons of the dwarf planets other than Pluto from the Small-Body Satellites API;
- each moon's data sheet, and the positions it was checked against, from JPL Horizons.

[NOTICE.md](../../NOTICE.md) has the links and terms.
