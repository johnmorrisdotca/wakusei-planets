---
title: Places on the Moon, Mars and 31 more bodies
section: how-to
order: 20
description: "Landing, rover, crash, impact and atmospheric-entry sites and named surface features on 33 bodies, each with a position, date, operator and source. One table per body, up to 37 kB gzipped, with well-known places marked famous. Also the sub-solar point, the terminator and local solar time on any body."
---

`/places` holds data about places on the surfaces of bodies. There is one list per body: `/places/moon`, `/places/mars` and 31 more (`/places/venus`, `/places/titan`, `/places/pluto`, `/places/67p` and so on). Each list has the sites where a spacecraft reached the surface (landed, drove, crashed or was deliberately crashed) or was lost in an atmosphere, and named features (maria, mountains, valleys, large craters). Each place has a latitude, a longitude, names in English and Japanese and a source, and well-known places are marked `famous`, so you can offer them as suggestions.

`/places` itself has the record type, lookup functions, great-circle distances and the sub-solar point, terminator and local solar time at any moment. It runs anywhere, without a DOM or three.js, and you only download the bodies you show: each table has its own entry point, and `loadPlaces("moon")` loads one on demand.

These lists only include the larger places (for example, Moon craters 80 km across and up, and 25 of each feature type on Venus). To search every name in the IAU Gazetteer, including the lettered craters on the Moon, see [Search every point of interest on every body](place-search.md).

```ts
import { PLACES_MOON } from "@johnmorrisdotca/wakusei-planets/places/moon";
import { findPlace, isDaylight, localSolarTime, nearestPlace, placeDistanceKm } from "@johnmorrisdotca/wakusei-planets/places";

const eagle = findPlace(PLACES_MOON, "Apollo 11 lunar module")!;
const taurus = findPlace(PLACES_MOON, "Apollo 17 lunar module")!;
console.log(eagle.name.en, eagle.name.ja, eagle.lat.toFixed(3), eagle.lon.toFixed(3), eagle.date, eagle.operator, eagle.source.id);
console.log(Math.round(placeDistanceKm("moon", eagle, taurus)), "km from Apollo 17");
const now = Date.UTC(2026, 10, 11, 12);
console.log("Tranquility Base:", localSolarTime("moon", eagle.lon, now).toFixed(1), "o'clock by the Sun,", isDaylight("moon", eagle.lat, eagle.lon, now) ? "daylight" : "night");
console.log("nearest visited place to 20 N, 30.7 E:", nearestPlace(PLACES_MOON, 20, 30.7, "crewed", "landing", "rover")?.place.name.en);
```

## What is in the lists

| Kind | What it is | Moon | Mars |
|---|---|---|---|
| `crewed` | a landing with people aboard (the six Apollo lunar modules) | 6 | 0 |
| `landing` | a lander that worked after touchdown | 22 | 12 |
| `rover` | a rover that drove there, at the point where it reached the surface, not along its route (Rashid and SORA-Q, destroyed when Hakuto-R Mission 1 crashed, are included) | 15 | 7 |
| `impact` | a craft sent to hit the surface on purpose | 14 | 0 |
| `crash` | a craft that hit it and was lost (also an upper stage, an ascent stage sent down after use, an orbiter at the end of its life) | 35 | 6 |
| `entry` | a probe or orbiter lost in an atmosphere (Venus, Jupiter, Saturn: see below) | 0 | 0 |
| `planned` | a landing announced and not yet flown | 8 | 1 |
| `feature` | a named feature of the surface, from the IAU's list | 768 | 914 |

A site record has these fields:

- `mission`: the catalogue's name for the object.
- `operator`: the catalogue's code for the agency or company, and its `country`.
- `date`: UTC, to the minute where the source gives a time, and otherwise to the day or month.
- `outcome`: `crewed`, `soft`, `hard` or `impact`.
- Where available, the landing site's own name (`site`, such as `Statio Tranquillitatis` or `Octavia E. Butler Landing`), a `note` from the catalogue and the time it stopped working (`until`).

A feature has its IAU type with a plain English and Japanese word for it, its size in kilometres and the date the name was approved.

The Moon sites are the six crewed landings, the Soviet, American, Chinese, Indian, Japanese, Israeli and commercial landers, the rovers, and the impact sites of Ranger, Luna, Lunar Orbiter, the Saturn upper stages, LCROSS, GRAIL and others. Mars has the landers and rovers from Mars 2 to Zhurong, and the craft lost on arrival (Mars Polar Lander, the two Deep Space 2 probes, Beagle 2 and Schiaparelli). The features are the maria and every type of Gazetteer surface feature except albedo features, plus craters 80 km across and up and a few small famous ones (Aristarchus, Kepler, Jezero).

## The other 31 bodies

Each has its own table, with the same record format. `scripts/make-places-more-data.py` makes the tables from the Gazetteer files of 2026-11-11 and the sources named in each site's `source`:

| Body | Sites | Named features kept | Selection | Famous | gzipped kB |
|---|---|---|---|---|---|
| Mercury | 1 | 401 of 621 | largest, from 69 km | 11 | 26 |
| Venus | 18 | 386 of 1,985 | 25 largest of each type | 13 | 21 |
| Io |  | 261 |  | 8 | 14 |
| Europa |  | 129 |  | 9 | 7 |
| Ganymede |  | 196 |  | 9 | 10 |
| Callisto |  | 154 |  | 4 | 7 |
| Titan | 1 | 304 |  | 15 | 17 |
| Enceladus |  | 87 |  | 7 | 6 |
| Mimas |  | 42 |  | 1 | 3 |
| Tethys |  | 53 |  | 2 | 3 |
| Dione |  | 95 (in 98 entries) |  | 3 | 6 |
| Rhea |  | 144 |  | 4 | 9 |
| Iapetus |  | 70 |  | 5 | 4 |
| Miranda |  | 18 |  | 4 | 1 |
| Ariel |  | 26 |  | 3 | 2 |
| Umbriel |  | 13 |  | 3 | 1 |
| Titania |  | 18 |  | 3 | 1 |
| Oberon |  | 10 |  | 4 | under 1 |
| Triton |  | 63 |  | 7 | 4 |
| Pluto |  | 73 |  | 7 | 8 |
| Charon |  | 15 |  | 3 | 3 |
| Ceres |  | 149 |  | 8 | 10 |
| Vesta |  | 106 |  | 5 | 7 |
| Eros | 1 |  |  | 1 | under 1 |
| Ryugu | 4 |  |  | 2 | under 1 |
| Bennu | 1 |  |  | 1 | under 1 |
| Dimorphos | 1 |  |  | 1 | under 1 |
| Tempel 1 | 1 |  |  | 1 | under 1 |
| 67P | 1 |  |  | 1 | under 1 |
| Jupiter | 2 |  |  | 1 | under 1 |
| Saturn | 1 |  |  | 1 | under 1 |

**Sites.** The other bodies have these:

- **Venus:** the Soviet landers Venera 7 to 14 and the two Vega landers (Venera 8, 9, 10, 13 and 14 and Vega 1 and 2 at the positions Basilevsky and Weitz updated from Magellan's radar images; Venera 7, 11 and 12 from GCAT); the four Pioneer Venus probes (large, north, day and night, at the impact positions on the PDS's Pioneer Venus page; only the day probe kept transmitting, for about an hour) and the carrier; and the `entry` sites of Venera 4, 5 and 6, whose descent craft were crushed in the atmosphere.
- **Mercury:** MESSENGER's impact.
- **Titan:** Huygens.
- **Eros:** NEAR Shoemaker's touchdown.
- **Ryugu:** Hayabusa2's two touchdowns, the crater made by its impactor, and MASCOT.
- **Bennu:** OSIRIS-REx's sample collection at Nightingale.
- **Dimorphos:** DART's impact.
- **Comet Tempel 1:** the Deep Impact impactor.
- **Comet 67P:** Philae's final resting place at Abydos.
- **Jupiter and Saturn:** the Galileo probe and the Galileo orbiter sent in after it, and Cassini's final plunge. These three are `entry` sites, since there is no surface.

A `date` is in UTC, to the minute where a source gives the time. The Moon and Mars lists already had theirs.

**Features** come from the IAU Gazetteer of Planetary Nomenclature: the type, a plain English and Japanese word for it, the size in kilometres (diameter, or length for a linear feature; **0 where the Gazetteer gives none**, as for most features on Triton), the date the name was approved and, for these bodies only, `origin`: where the name comes from according to the Gazetteer (in English; the Moon and Mars tables do not have this field).

**Which features are kept.** A body with up to 400 features keeps all of them (the largest are Titan with 304 and Io with 261). Mercury has 621 and keeps the 400 largest (69 km and up). Venus has 1,985 and keeps the 25 largest of each of its 21 types, 386 in all, because its sizes are widths for some types and lengths for others, so a single size cut would drop all the craters and coronae. Famous features are always included. The Moon and Mars lists are unchanged. The few features with a usual katakana name have a Japanese name (about 60 across these bodies; these names have not been reviewed yet); the others keep the IAU's Latin or other name, as on the Moon and Mars.

**Famous** (`famous: true`) marks places a page can suggest first, no more than 30 per body.

- **The Moon (30):** the six Apollo lunar modules, Luna 2 and 9, Surveyor 1, Lunokhod 1, Chang'e 4 and 5, Chandrayaan-3, SLIM, Odysseus, Tycho, Copernicus, Aristarchus, Kepler, Shackleton, Clavius, Plato, Tsiolkovskiy and the large maria.
- **Mars (28):** the landers and rovers from Mars 3 to Zhurong, Olympus Mons, Valles Marineris, Gale, Jezero, Hellas, the Tharsis volcanoes and the great plains.
- **Elsewhere, for example:** Caloris Planitia and MESSENGER's impact on Mercury; Maxwell Montes, Maat Mons and Venera 9 on Venus; Loki Patera and Pele on Io; Conamara Chaos on Europa; Kraken Mare and Huygens on Titan; Sputnik Planitia on Pluto; Occator and Ahuna Mons on Ceres.

**Names.** Every place has an English name. Its Japanese name is the usual one where there is one: the maria, lakes, bays and marshes of the Moon, its ocean and main mountain ranges, and the well-known craters and Mars features (126 on the Moon and 38 on Mars, such as 静かの海, 嵐の大洋, アルプス谷, ティコ, オリンポス山, マリネリス峡谷 and ヘラス平原). Every other feature uses its IAU Latin name in Japanese too (地形の名前は、よく知られたもの以外は IAU のラテン語名のままです). `findPlace` matches English, Japanese and Latin names ("Mare Tranquillitatis" and "静かの海").

**Planned landings** (`kind: "planned"`): 8 on the Moon and 1 on Mars, typed by hand from each agency's or operator's own pages (never news sites), read on 2026-11-11 and again on 2026-11-18, when nothing had changed: Astrobotic's Griffin Mission One (Nobile), Intuitive Machines' IM-3 (Reiner Gamma) and IM-4 (Mons Mouton), Blue Origin's Blue Moon MK1 Endurance (the ridge by Shackleton), NASA's VIPER (Mons Mouton), Firefly's Blue Ghost Missions 2, 3 and 4 (Nassau, the Gruithuisen Domes, Haworth) and ESA's Rosalind Franklin rover (Oxia Planum). No page gives a landing point, so each is placed at the IAU Gazetteer's centre of the site it names and marked `approximate`.

The `planned` record has `date` (as the page gives it, a year), `dateOf` (`launch` for most, because a NASA event page gives the launch date; `landing` for VIPER and Rosalind Franklin), `status` (`slipped` where the agency's own pages have since moved it later: Griffin, IM-3, Blue Ghost 2) and `read`. The record's `source.url` is the page. A mission whose page names no site with a Gazetteer name is left out: Chang'e 7, Chandrayaan-4, LUPEX and Artemis IV name only a region, and Chang'e 8's Leibnitz-Beta Plateau is not an IAU name. `node scripts/check-planned.ts` (`pnpm places:planned`) lists entries whose date has passed and those last read more than 40 days ago, for a monthly check.

## Marks on the body

`places` on `<wakusei-body>` or `<wakusei-space>` adds small, faint markers for places on the body, in the shaded looks (on `<wakusei-space>`, on the body you are looking at). The layers can be turned on separately: `landing` (crewed landings, landers and rovers), `crash` (crash, impact and atmospheric-entry sites), `planned` and `feature`. `places` with no value, or `all`, turns on every layer.

```html
<wakusei-body body="moon" look="painted" places="landing crash"></wakusei-body>
<wakusei-space places="landing planned"></wakusei-space>
<script type="module">
  import { setPlacesLoader } from "@johnmorrisdotca/wakusei-planets/element";
  import { loadPlaces } from "@johnmorrisdotca/wakusei-planets/places";

  setPlacesLoader(loadPlaces);
  const moon = document.querySelector("wakusei-body");
  moon.addEventListener("wakusei-place", (event) => console.log(event.detail.body, event.detail.place.name.en, event.detail.place.date));
  await moon.goToPlace("Apollo 11 lunar module");
  await document.querySelector("wakusei-space").goToPlace("Perseverance", { body: "mars" });
</script>
```

- **Your page loads the lists.** The elements include no tables, so a page that shows no places downloads none. Call `setPlacesLoader(loadPlaces)` (from `/element` or `/space/element`; either sets it for both) so the elements can fetch each body's list as a separate chunk when first needed, or pass your own function that returns a list. Nothing is marked until you call it.
- **The markers turn with the body** and are hidden on the far side and near the edge of the disc. Bodies with a radius under 40 CSS pixels on screen get none. A named feature is marked once it is 14 pixels across on screen (`famous` ones at any size), so zooming in shows more. Markers are at least 12 pixels apart (visited sites take priority, then famous places, then larger features), with at most one per 4 pixels of the body's radius (at least 8 and at most 60 in all), so a small body is not crowded.
- **Hover over, focus or tap a marker** to see its name and a short description (`crewed landing, 1969`; `planned landing, launch 2027`; `crater, 93 km`) in the element's `lang`. The markers are buttons, so they work from the keyboard, and screen readers announce the name and description. While they are on, the element has the role `group` instead of `img`.
- **Clicking a marker, or pressing Enter,** fires `wakusei-place` (bubbling, composed) with `detail: { body, place, x, y }`: the full record and the marker's position.
- **Names on the surface.** When the body you are looking at is large enough, the names of its most important features are written on it, without asking (`surface-names`, on unless set to `off`). Famous places come first, then larger features (`placeRank`). The Moon at a fitted zoom shows Mare Imbrium and Tycho, and zooming in adds smaller craters. Mars shows Olympus Mons, Valles Marineris, Hellas and the Tharsis volcanoes on the side facing the camera. Names fade at the limb and stay 48 pixels apart so they never crowd (which is why they can be on by default). Pressing one fires the same `wakusei-place` event. `surface-names` with no value turns them on, and a number sets the maximum. Names do not cause extra 3D draws.
- **`goToPlace(name or id)`** turns `<wakusei-body>` until the place is in the middle of the disc. `goToPlace(name, { body })` moves `<wakusei-space>` to the body and puts the camera directly above the place. Both animate at a pace you can follow, or move at once for readers who prefer reduced motion or with `smooth: false`. A body that rotates by itself keeps rotating from there (`turn="0"` keeps the place centred).
- **Styling.** The markers are parts of the element (`::part(place)`, `::part(place-tip)`), coloured by `--wakusei-place-landing`, `--wakusei-place-crash`, `--wakusei-place-planned` and `--wakusei-place-feature`. Names use `--wakusei-place-font`, or else the page's sans-serif font.
- **No extra drawing.** The markers are positioned over the picture after each draw the view makes anyway; pointing at them or showing a name draws nothing. The `placesShown` property lists the current markers (each place's id, layer and position), for tests or for a page that draws its own.

`/places` also has the pure function `placeMarks(list, layers, view, radiusKm)`, which chooses the markers for a body in a view you draw yourself (give it the body's axes, the eye and a projection). `surfacePoint` returns a place's position on the body's ellipsoid, and `turnToPlace` is the rotation `<wakusei-body>` uses.

## Coordinates and accuracy

A place's `lat` is planetocentric latitude (north positive) and its `lon` is east longitude from -180 to 180. Moon longitudes are in the mean-Earth/polar-axis frame and Mars longitudes in the IAU frame (the Gazetteer gives Mars longitudes from 0 to 360 east, which are converted).

**Every Mars latitude is planetocentric.** The Gazetteer features already are. For each lander, one source is used: either its latitude is planetocentric, or a planetographic one is converted with tan(planetocentric) = 0.98826 x tan(planetographic) (from the IAU 2000 radii, 3396.19 and 3376.2 km; the difference is 0.2 degrees at latitude 20 and more further north). `source.latitude` says which applies:

- `planetocentric`: NSSDCA's Viking pages, and the Mars Orbital Data Explorer's radio-tracking positions for Spirit, Opportunity and Mars Pathfinder.
- `converted`: Phoenix, printed as 68.22 N and taken as planetographic (67.99 N here).
- `not stated`: GCAT's entries and NASA GISS's InSight figure, whose pages do not say.

Five Mars sites moved from GCAT's positions: Viking 1 by 24 km, Mars Pathfinder and Sojourner by 22 km (GCAT has Pathfinder's planetographic 19.33 N), Phoenix by 14 km and InSight by 3 km.

**Moon sites** use NASA's positions, from its "Table of Anthropogenic Impacts and Spacecraft on the Moon", which takes them from LRO images. Where the table has a craft that GCAT also lists, the record uses the table's position (`source.id` is `nssdca`), and keeps GCAT's in `gcatPosition` if they differ by more than 0.05 degrees. This replaced eighteen of GCAT's lunar positions. Three of those were plain errors that would have put a marker on the wrong side of the equator or prime meridian: Surveyor 1 (GCAT has 2.47 degrees north, NASA 2.47 south), IM-2 Athena (29.2 degrees west against 29.2 east) and the Apollo 16 subsatellite (listed at 0, 0). The three rovers carried by IM-2 (GRACE, MAPP and Yaoki), which were never deployed and share the same wrong point in the catalogue, move with Athena: if GCAT puts a rover at its lander's point, NASA's table moves the lander and the table has no entry for the rover, the rover takes the lander's position.

Some craft have only a rough position, in the table or in the catalogue. These records have `approximate: true`, which also marks positions given to a degree or less, so the real location may be tens of kilometres away (Luna 2, Luna 7, Luna 8, Hiten, Lunar Prospector and the Chandrayaan-1 impact probe; on Mars, Mars 2, Mars 6, Deep Space 2 and Polar Lander, all given to a degree or less). Luna 9 is also marked: its position is from the first Soviet report, and NASA's table says the lander is not at that spot (it differs from GCAT's by 0.75 degrees, 23 km). The other Mars sites are GCAT's.

**Other bodies.** Every feature is at the Gazetteer's centre point. Its shapefiles are "in east longitude, planetocentric latitude" (from the Gazetteer's own page) and are stored as east longitude from -180 to 180 (the 0 to 360 values for Venus, Mercury and the moons are converted). Vesta's longitudes use the Gazetteer's own system for that asteroid. A site's `source.latitude` is `not stated` where its source does not say (every site on these bodies except NEAR's, which the PDS file calls planetocentric). The entry points on the gas giants are as NASA prints them (Galileo's probe 6.5 N, 4.4 W; Cassini 9.4 N, 53 W; neither page names the coordinate system).

Where a source has a better position than GCAT, it is used, and GCAT's is kept in `gcatPosition` if they differ by more than 0.05 degrees: Venera 9 and 10 differ by 1.0 and 0.8 degrees, Vega 2 by 3.5, the Pioneer Venus bus by 6, Cassini by 7.5 and the Pioneer Venus north probe by 69, because GCAT appears to have its latitude and longitude swapped (4.4 N, 60.1 E against the PDS's 59.3 N, 4.8 E). MESSENGER, Huygens and DART agree with GCAT.

**Less certain:**

- Venera 4 to 7, 11 and 12, Bennu's Nightingale and the Galileo orbiter at Jupiter use GCAT's rounded figures (`approximate`). The orbiter's longitude is the catalogue's.
- NEAR's touchdown on Eros is typed from NASA's PDS file (37.2 S, 278.4 W, which is 81.6 E). The file blocked automated reading, so it has not been checked against the page.
- Philae's Abydos position is quoted by one paper from an earlier one, in the comet-fixed frame.
- Tempel 1's impact point is in the 2013 shape-model frame (it was 26 S, 15 E in the older one).

The Itokawa sites (Hayabusa's two touchdowns and Minerva), Philae's first touchdown at Agilkia, Rosetta's final descent, the Minerva-II rovers and the ends of Magellan, Pioneer Venus Orbiter and Venus Express are left out, because no position could be checked. A test fixes each of these positions as typed, with the source named in the record.

A test checks twenty-one positions against sources other than the ones the tables use: NASA's Apollo 11, Apollo 17 and Viking 1 pages; the IAU Gazetteer's named landing sites (Statio Tranquillitatis, Guang Han Gong and the stations of Chang'e 4, 5 and 6 and Chandrayaan-3); NASA GISS's list of Mars landers (Curiosity, Perseverance, Spirit, Opportunity, Phoenix, Zhurong); the Mars Orbital Data Explorer's Viking positions; and NSSDCA's Mars Pathfinder page (a planetographic figure, which the test converts). They agree within 0.012 degrees (700 m on Mars, 360 m on the Moon), except Luna 9 (0.8) and Mars Pathfinder (0.3; an estimate from Viking pictures made before the landing).

## Lookups

```ts
import { PLACES_MARS } from "@johnmorrisdotca/wakusei-planets/places/mars";
import { findPlace, listPlaces, placesNear, placesOfKind } from "@johnmorrisdotca/wakusei-planets/places";

console.log(placesOfKind(PLACES_MARS, "rover").map((place) => place.name.en).join(", "));
const jezero = findPlace(PLACES_MARS, "Jezero")!;
console.log(jezero.feature?.diameterKm, "km;", placesNear(PLACES_MARS, jezero.lat, jezero.lon, 3).filter((n) => n.place.kind !== "feature").map((n) => n.place.name.en));
console.log((await listPlaces("moon", "crash", "impact")).length, "crash and impact sites on the Moon");
```

`findPlace(list, text)` accepts an id (`mars/perseverance`), an English name in any case or a Japanese name. `placesOfKind(list, ...kinds)` filters by kind. `placesNear(list, lat, lon, withinDeg)` returns the places within an angle, nearest first, and `nearestPlace(list, lat, lon, ...kinds)` the nearest of the given kinds (named features crowd the Apollo sites, so pass the visited kinds when you want a landing). `listPlaces(body, ...kinds)` and `loadPlaces(body)` load a table on demand. `placeDistanceKm(body, a, b)` is the great-circle distance over the surface in kilometres; each argument is a place or a `{ lat, lon }`. For a body in `BODIES` the sphere has the equatorial radius; for Eros, Ryugu, Bennu, Dimorphos, Tempel 1 and 67P it has a volume-equivalent mean radius. `placeDistance(body, a, b)` returns `{ km, accuracyKm }`. `accuracyKm` is the uncertainty from the body's shape (the same angle times half the spread of the published dimensions), or `null` when none is given (for a sphere, and for 67P).

## The Sun on a body

```ts
import { subSolarPoint, terminator } from "@johnmorrisdotca/wakusei-planets/places";

const day = Date.UTC(2026, 10, 11, 12);
const sun = subSolarPoint("mars", day);
console.log("The Sun is overhead at", sun.lat.toFixed(1), "N,", sun.lon.toFixed(1), "E on Mars");
console.log(terminator("moon", day, 36).length, "points on the Moon's terminator");
```

`subSolarPoint(body, when)` returns the point where the Sun is overhead, using the package's ephemeris and the body's IAU pole and prime meridian. `terminator(body, when, points)` returns the great circle 90 degrees from it, for drawing on a map or globe. `localSolarTime(body, lon, when)` returns the local hour of the body's solar day at a longitude (12 under the Sun, one hour later for every 15 degrees east). `isDaylight(body, lat, lon, when)` tells whether the centre of the Sun is above a smooth horizon. They work for any body with a pole in the package, not only the Moon and Mars. `angleBetween` returns the angle between two points.

## When the input is wrong

A `when` that is not a `Date` or number throws a `TypeError`, and an invalid or non-finite one a `RangeError`. A latitude or longitude that is not a finite number throws a `RangeError`, and so does a body with no places (`loadPlaces("earth")`, `placeDistanceKm("earth", ...)`), with a message naming the bodies that have them. `accuracyKm` is `null` when there is no shape uncertainty to report (a sphere in `BODIES`, whose flattening is still ignored, and 67P, whose source gives no dimensions). `findPlace` returns `undefined` for an unknown name, and `nearestPlace` for an empty list.

## Where the numbers come from

A page that shows places must credit each source. `PLACES_CREDITS` from `/places` has the text to show, the licence and the URL for every `source.id` in the tables. The lander catalogue's licence requires the line "data from GCAT (J. McDowell, planet4589.org/space/gcat)".

The Moon sites' positions are from NASA's NSSDCA "Table of Anthropogenic Impacts and Spacecraft on the Moon" (<https://nssdc.gsfc.nasa.gov/planetary/lunar/lunar_artifact_impacts.html>), a US government work. The dates, operators, countries, site names and the Mars sites are from GCAT, the General Catalog of Artificial Space Objects (J. McDowell; data from GCAT (J. McDowell, planet4589.org/space/gcat)), under the Creative Commons Attribution 4.0 licence. The named features are from the IAU Gazetteer of Planetary Nomenclature maintained by the USGS Astrogeology Science Center (<https://planetarynames.wr.usgs.gov/>), US public domain. The other bodies' sites are typed from NASA's Photojournal and mission pages (MESSENGER, Huygens, Galileo, Cassini), the Planetary Data System's Pioneer Venus summary, NASA's Technical Reports Server (the Venus landers) and the papers named in each record's `source.url` (DART, Tempel 1, Philae), with dates, operators and other fields from GCAT.

`scripts/make-places-data.py` makes the Moon and Mars tables, `scripts/make-places-more-data.py` the others from the source files, and `scripts/make-places-checks.py` the second-source file that the test uses. [NOTICE.md](../../NOTICE.md) says how each source was read. The display names for the catalogue's technical object names, and the Japanese names, were written for this package.
