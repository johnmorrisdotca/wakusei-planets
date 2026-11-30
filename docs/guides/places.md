---
title: Places on the Moon, Mars and 31 more bodies
section: how-to
order: 20
description: "Every landing, rover, crash, impact and atmospheric-entry site on 33 bodies and the named features of their surfaces, each with a position, a date, an operator and a source, one table of up to 37 kB gzipped for each body; the places worth suggesting first are marked famous; and the Sun's point, the terminator and the local solar time on any body."
---

`/places` is about where things are on the surface of a body. `/places/moon`, `/places/mars` and 31 more (`/places/venus`, `/places/titan`, `/places/pluto`, `/places/67p` and the rest) are one list each: the sites where a craft reached the surface (landed, drove, crashed or was sent to hit it) or was lost in an atmosphere, and the named features (maria, mountains, valleys, large craters). Each place has a latitude and longitude, its name in English and Japanese, and where it comes from, and the ones a reader has heard of are marked `famous`, for a ready-made list of suggestions. `/places` holds the record's shape, the lookups over a list, great-circle distances, and the helpers a page needs beside them: the sub-solar point, the terminator and the local solar time at any moment. It runs anywhere, with no DOM and no three.js, and a page pays only for the body it shows: every table is its own entry point, and `loadPlaces("moon")` fetches one on request.

The lists here keep the larger places (the Moon's craters of 80 km and more, 25 of each type on Venus). For every name the IAU Gazetteer gives, the Moon's lettered craters among them, and a search over them, see [Search every point of interest on every body](place-search.md).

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
| `rover` | a rover that drove there, at the point it reached the surface (not its drive; Rashid and SORA-Q, destroyed in Hakuto-R Mission 1's impact, are here too) | 15 | 7 |
| `impact` | a craft sent to hit the surface on purpose | 14 | 0 |
| `crash` | a craft that hit it and was lost (also an upper stage, an ascent stage sent down after use, an orbiter at the end of its life) | 35 | 6 |
| `entry` | a probe or orbiter lost in an atmosphere (Venus, Jupiter, Saturn: see below) | 0 | 0 |
| `planned` | a landing announced and not yet flown | 8 | 1 |
| `feature` | a named feature of the surface, from the IAU's list | 768 | 914 |

A site's record has the `mission` (the catalogue's own name for the object), the `operator` (the agency or company's code as the catalogue gives it), its `country`, the `date` (UTC, to the minute where the source gives the time, to the day or the month where it does not), the `outcome` (`crewed`, `soft`, `hard` or `impact`) and, where there is one, the landing site's own name (`site`: `Statio Tranquillitatis`, `Octavia E. Butler Landing`), a `note` from the catalogue and, where it is known, the time it stopped working (`until`). A feature has its IAU type with a plain word for it in English and Japanese, its size in kilometres and the date its name was approved. Moon sites are the six crewed landings, the Soviet, American, Chinese, Indian, Japanese, Israeli and commercial landers, the rovers, and the impact sites of Ranger, Luna, Lunar Orbiter, the Saturn upper stages, LCROSS, GRAIL and the rest. Mars has the landers and rovers from Mars 2 to Zhurong, and the craft lost on arrival (Mars Polar Lander, the two Deep Space 2 probes, Beagle 2, Schiaparelli). The features are the maria and every type of surface feature of the Gazetteer except albedo features, plus the craters of 80 km and more and a handful of small famous ones (Aristarchus, Kepler, Jezero).

## The other 31 bodies

Each has its own table, and the same record. The tables are made by `scripts/make-places-more-data.py` from the Gazetteer's files of 2026-11-11 and from the sources named in each site's `source`:

| Body | Sites | Named features kept | The cut | Famous | gzipped kB |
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
| Dione |  | 98 |  | 3 | 6 |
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

**Sites.** Venus has the Soviet landers Venera 7 to 14 and the two Vega landers (Venera 8, 9, 10, 13, 14 and Vega 1 and 2 at the positions Basilevsky and Weitz updated from Magellan's radar images; Venera 7, 11 and 12 from GCAT), the four Pioneer Venus probes (the large probe, the north, day and night probes, at the impact positions of the PDS's Pioneer Venus page, and the day probe the only one that kept sending, for about an hour) and the carrier; and the `entry` sites of Venera 4, 5 and 6, whose descent craft were crushed in the atmosphere. Mercury has MESSENGER's impact; Titan Huygens; Eros NEAR Shoemaker's touchdown; Ryugu Hayabusa2's two touchdowns, the impactor's artificial crater and MASCOT; Bennu OSIRIS-REx's sampling at Nightingale; Dimorphos DART's impact; comet Tempel 1 Deep Impact's impactor; comet 67P Philae's final resting place at Abydos; Jupiter the Galileo probe and the orbiter that was sent in after it; and Saturn Cassini's last plunge (the last three are `entry`: there is no surface to put them on). A `date` is UTC to the minute where a source gives the time. The Moon and Mars already held theirs.

**Features.** From the IAU Gazetteer of Planetary Nomenclature: its type, a plain word for it in English and Japanese, the size in kilometres (the diameter, or the length of a line; **0 where the Gazetteer gives none**, as for most features on Triton), the date the name was approved and, new here, `origin`: where the Gazetteer says the name comes from (English; the tables of the Moon and Mars do not carry it). **The cut:** a body with up to 400 features keeps all of them (Titan's 304 and Io's 261 are the largest); Mercury has 621 and keeps the 400 largest, those of 69 km and more; Venus has 1,985 and keeps the 25 largest of each of its 21 types (its sizes are widths for some types and lengths for others, so one cut on size would drop all the craters and coronae), 386 in all; and the famous ones are always in. The Moon and Mars keep what they had. Japanese names are given to the few that have a usual one in katakana (about 60 across the bodies, for review); the rest keep the IAU's Latin or other name, as on the Moon and Mars.

**Famous** (`famous: true`) marks the places a page can suggest first, on every body including the Moon (30: the six Apollo lunar modules, Luna 2 and 9, Surveyor 1, Lunokhod 1, Chang'e 4 and 5, Chandrayaan-3, SLIM, Odysseus, Tycho, Copernicus, Aristarchus, Kepler, Shackleton, Clavius, Plato, Tsiolkovskiy and the large maria) and Mars (28: the landers and rovers from Mars 3 to Zhurong, Olympus Mons, Valles Marineris, Gale, Jezero, Hellas, the Tharsis volcanoes and the great plains). It is a short list on each body (no more than 30): Caloris Planitia and MESSENGER's impact on Mercury, Maxwell Montes, Maat Mons and Venera 9 on Venus, Loki Patera and Pele on Io, Conamara Chaos on Europa, Kraken Mare and Huygens on Titan, Sputnik Planitia on Pluto, Occator and Ahuna Mons on Ceres.

**Names.** Every place has its English name, and its Japanese name is its usual one where there is one: the maria, the lakes, bays and marshes of the Moon, the ocean, the main ranges, the craters and Mars features a reader knows (126 on the Moon, 38 on Mars: 静かの海, 嵐の大洋, アルプス谷, ティコ, オリンポス山, マリネリス峡谷, ヘラス平原). Every other feature keeps its IAU Latin name as its Japanese name (地形の名前は、よく知られたもの以外は IAU のラテン語名のままです). `findPlace` matches the English, the Japanese and the Latin form ("Mare Tranquillitatis" and "静かの海").

**Planned landings** (`kind: "planned"`): 8 on the Moon and 1 on Mars, typed by hand from each agency's or operator's own page, read on 2026-11-11 and again on 2026-11-18, when nothing had moved (never a news site): Astrobotic's Griffin Mission One (Nobile), Intuitive Machines' IM-3 (Reiner Gamma) and IM-4 (Mons Mouton), Blue Origin's Blue Moon MK1 Endurance (the ridge by Shackleton), NASA's VIPER (Mons Mouton), Firefly's Blue Ghost Missions 2, 3 and 4 (Nassau, the Gruithuisen Domes, Haworth) and ESA's Rosalind Franklin rover (Oxia Planum). No page gives a landing point, so each sits on the IAU Gazetteer's centre of the site it names and is `approximate`. `planned` has the date as the page gives it (a year), `dateOf` (`launch` for most: a NASA event page gives the launch; `landing` for VIPER and Rosalind Franklin), `status` (`slipped` where the agency's own pages have moved it later: Griffin, IM-3, Blue Ghost 2) and `read`; the record's `source.url` is the page. A mission whose page names no site the Gazetteer has a name for is not held: Chang'e 7, Chandrayaan-4, LUPEX and Artemis IV name only a region, and Chang'e 8's Leibnitz-Beta Plateau is not an IAU name. `node scripts/check-planned.ts` (`pnpm places:planned`) lists the ones whose date has passed and those read more than 40 days ago, for the monthly look.

## Marks on the body

`places` on `<wakusei-body>` and `<wakusei-space>` lays small quiet marks of the places on the body, in the shaded looks: on `<wakusei-space>` on the body it looks at. Each layer goes on by itself: `landing` (the crewed landings, landers and rovers), `crash` (the crash, impact and atmospheric-entry sites), `planned` and `feature`; `places` alone, or `all`, is every layer.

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

- **The lists are the page's to load.** The elements hold no table, so a page that marks no place carries none: `setPlacesLoader(loadPlaces)` (from `/element` or `/space/element`; either sets it for both) lets them fetch a body's list as its own chunk when it is first needed, or give a function of your own that returns a list. Until it is called nothing is marked.
- **The marks turn with the body** and hide on the far side and close to the edge of the disc. Nothing is marked on a body under 40 CSS pixels of radius on the screen. A named feature gets a mark once it is 14 pixels across on the screen (a `famous` one at any size), so zooming in brings more; no two marks are closer than 12 pixels (the visited sites first, then the famous, then the larger features) and at most one for every 4 pixels of the body's radius is laid (8 at least, 60 at most), so a small body stays quiet.
- **Hover, focus or touch a mark** for its name and a short line (`crewed landing, 1969`; `planned landing, launch 2027`; `crater, 93 km`) in the element's `lang`. The marks are buttons, so the keyboard reaches them, and each says its name and line to a screen reader; while they are on, the element is a `group` rather than an `img`.
- **A click or Enter** sends `wakusei-place` (bubbling, composed) with `detail: { body, place, x, y }`: the whole record and where its mark is.
- **Names on the surface, without being asked.** When the body looked at is big enough, its most important named features are written on it (`surface-names`, on unless set to `off`). Fame comes first, then size: `placeRank` puts every famous place ahead of the rest, and a larger feature ahead of a smaller one. The Moon at a fitted view shows Mare Imbrium and Tycho; closing in brings smaller craters. Mars shows Olympus Mons, Valles Marineris, Hellas and the Tharsis volcanoes on the side that faces the camera. Names fade at the limb, stay 48 pixels apart so they never crowd (which is why they are on by default), and a press sends the same `wakusei-place` event. A bare attribute is on. A number is how many, at most. Nothing is drawn for a name.
- **`goToPlace(name or id)`** turns `<wakusei-body>` until the place is in the middle of the disc; `goToPlace(name, { body })` takes `<wakusei-space>` to the body and puts the camera straight over the place. Both move at a pace you can follow, and at once for a reader who prefers reduced motion or with `smooth: false`. A body that turns by itself carries the place on from there (`turn="0"` keeps it).
- **The look.** The marks are a part of the element (`::part(place)`, `::part(place-tip)`), coloured by `--wakusei-place-landing`, `--wakusei-place-crash`, `--wakusei-place-planned` and `--wakusei-place-feature`, and the name is in `--wakusei-place-font`, else the page's sans.
- **Nothing is drawn by them.** The marks are laid over the picture after each draw the view makes anyway; pointing at them or showing a name draws nothing. The property `placesShown` lists the marks laid now (each place's id, its layer and where it is), for a test or a page that draws its own.

The pure part is in `/places` too: `placeMarks(list, layers, view, radiusKm)` chooses the marks for a body in any view you draw yourself (hand it the body's axes, the eye and a projection), `surfacePoint` puts a place on the body's ellipsoid, and `turnToPlace` is the turn `<wakusei-body>` uses.

## Where, and how sure

A place's `lat` is the planetocentric latitude, north positive, and its `lon` the east longitude from -180 to 180. The Moon's longitudes are in the mean-Earth/polar-axis frame, Mars's in the IAU frame; the Gazetteer writes Mars's from 0 to 360 east and they are converted. **Every Mars place is planetocentric.** The Gazetteer's features are. Each lander takes one source whose latitude is planetocentric, or a planetographic one is converted with tan(planetocentric) = 0.98826 x tan(planetographic) (the IAU 2000 radii, 3396.19 and 3376.2 km, differ by 0.2 degree at 20 degrees latitude and more further north), and its `source.latitude` says which: `planetocentric` (NSSDCA's Viking pages, the Mars Orbital Data Explorer's radio-tracking positions of Spirit, Opportunity and Mars Pathfinder), `converted` (Phoenix, printed as 68.22 N and taken as planetographic: 67.99 N here) or `not stated` (GCAT's rows and NASA GISS's InSight figure, whose conventions their pages do not give). Five Mars records moved from GCAT's: Viking 1 by 24 km, Mars Pathfinder and Sojourner by 22 km (GCAT has Pathfinder's planetographic 19.33 N), Phoenix by 14 km and InSight by 3 km.

On the Moon the positions of the sites are NASA's: its "Table of Anthropogenic Impacts and Spacecraft on the Moon", which carries the positions from LRO images. Where the table has one for a craft that GCAT lists, the record has the table's (`source.id` is `nssdca`), and GCAT's own figure is kept in `gcatPosition` when the two differ by more than 0.05 degree. This replaced eighteen of GCAT's lunar positions; three of them were plain errors in the catalogue, which a page would have drawn on the wrong side of the equator or the prime meridian: Surveyor 1 (the catalogue has 2.47 degrees north, NASA's table 2.47 south), IM-2 Athena (29.2 degrees west against 29.2 east) and the Apollo 16 subsatellite (listed at 0, 0). The three rovers IM-2 carried (GRACE, MAPP and Yaoki), never deployed and on the same wrong point in the catalogue, move with Athena: a rover the catalogue puts at its lander's own point takes the lander's position when NASA's table moves the lander and has no row for the rover. A few craft are in the table with only a rough position, or in the catalogue only with one; those records have `approximate: true`, which also marks a position given to a degree or less: the real place can be some tens of kilometres from the point (Luna 2, Luna 7, Luna 8, Hiten, Lunar Prospector, the Chandrayaan-1 impact probe; on Mars Mars 2 and Mars 6 and the Deep Space 2 and Polar Lander craft, whose positions are given to a degree or less). Luna 9 is marked too: its position is the first Soviet report's, and NASA's table says the lander is not at that spot (it differs from the catalogue's by 0.75 degree, 23 km). The other Mars sites are GCAT's.

**Beyond the Moon and Mars.** Every feature is the Gazetteer's centre point: its shapefiles are "in east longitude, planetocentric latitude" (the Gazetteer's own page says so), kept as east from -180 to 180 (Venus's, Mercury's and the moons' 0 to 360 are converted); Vesta's longitudes are in the Gazetteer's own system for the asteroid. A site's `source.latitude` is `not stated` where its source does not say (every site on these bodies except NEAR's, which the PDS file calls planetocentric), and the gas giants' entry points are as NASA prints them (Galileo's probe 6.5 N, 4.4 W; Cassini 9.4 N, 53 W: neither page names the system). Where a source's position is better than GCAT's it is used and GCAT's stays in `gcatPosition` when the two differ by more than 0.05 degree: Venera 9 and 10 by 1.0 and 0.8 degree, Vega 2 by 3.5, the Pioneer Venus bus by 6, Cassini by 7.5, and the Pioneer Venus north probe by 69 degrees, because GCAT seems to have its latitude and longitude the wrong way round (4.4 N, 60.1 E against the PDS's 59.3 N, 4.8 E). MESSENGER, Huygens and DART agree with GCAT's. **Less sure:** Venera 4 to 7, 11 and 12, Bennu's Nightingale and Jupiter's Galileo orbiter are GCAT's rounded figures (`approximate`); NEAR's touchdown on Eros is typed from NASA's PDS file (37.2 S, 278.4 W, that is 81.6 E), a file that refused automated reading, so it is not checked against the page; Philae's Abydos is the paper's own quote of an earlier paper, in the comet-fixed frame; Tempel 1's impact point is in the shape-model frame of 2013 (it was 26 S, 15 E in the older one); the Galileo orbiter's longitude is the catalogue's. Sites that have only a published range, a site name or no coordinates are not held. Each one is under Sites with no published position. The test pins each stored position as typed, with the source named in the record.

The test holds twenty-one positions to sources other than the ones the table takes them from: NASA's Apollo 11, Apollo 17 and Viking 1 pages, the IAU Gazetteer's named landing sites (Statio Tranquillitatis, Guang Han Gong and the Stations of Chang'e 4, 5 and 6 and Chandrayaan-3), NASA GISS's list of Mars landers (Curiosity, Perseverance, Spirit, Opportunity, Phoenix, Zhurong), the Mars Orbital Data Explorer's Viking positions and NSSDCA's Mars Pathfinder page (a planetographic figure the test converts). They agree to 0.012 degree (700 m on Mars, 360 m on the Moon) except Luna 9 (0.8) and Mars Pathfinder (0.3, an estimate made from Viking pictures before the landing).

## Sites with no published position

Read on 2026-11-29. None of these is stored. A range is not taken as a point.

- Hayabusa's first touchdown on Itokawa, 19 Nov 2005: the JAXA curation abstract (<https://curation.isas.jaxa.jp/symposium/abstract/2013/1016-1045_Yano.pdf>) gives a range, latitude −82 to −71 and longitude +323 to +324. East or west is not stated.
- Hayabusa's second touchdown, 25 Nov, about 22:07 UTC: the same abstract gives latitude −10 to −1 and longitude +331 to +333.
- MINERVA on Itokawa: <https://www.isas.jaxa.jp/j/snews/2005/1112.shtml> says that at separation the craft was nearly 200 m up and MINERVA was not kept on the surface.
- Philae's first touchdown at Agilkia: <https://pmc.ncbi.nlm.nih.gov/articles/PMC5454222/> prints 335.69 longitude and 12.04 latitude, citing Biele et al. 2015. In that section the target is 335.00 longitude and +14.75 latitude in the ESA flight-dynamics frame, version 00085. The touchdown sentence does not name the frame. <https://www.aanda.org/articles/aa/full_html/2019/10/aa33889-18/aa33889-18.html> quotes Biele's Cartesian point (2.12, −0.96, 0.50) km in CHEOPS (67P/C-G_CK) and does not print the angles.
- Rosetta's end at Sais: <https://blogs.esa.int/rosetta/2016/12/15/rosettas-last-words-science-descending-to-a-comet/> gives 10:39:34 UT on 30 Sep 2016, 33 m from the target, in Ma'at. No latitude or longitude.
- MINERVA-II1 on Ryugu: <https://www.hayabusa2.jaxa.jp/en/topics/20180922e/> confirms both rovers landed and gives no coordinates. <https://www.jstage.jst.go.jp/article/tjsass/63/4/63_T-19-57/_pdf> names the release site N6, nicknamed Tritonis, and gives no latitude or longitude.
- Venera 3: GCAT has no coordinates. No agency page with a position was opened.
- Magellan: <https://pds-atmospheres.nmsu.edu/Venus/venus.html> says atmospheric entry on 12 Oct 1994. The 9.5 N on that page is the 10 Aug 1990 periapsis, not the entry.
- Pioneer Venus Orbiter: the same page says atmospheric entry in August 1992 and gives no coordinates.
- Venus Express: the same page says it disintegrated in late January 2015 and gives no coordinates.
- The Vega balloons: GCAT lists positions. No agency page was opened, so they are not adopted.
- The Phobos landers: GCAT records Fobos-1, Fobos-2 and Fobos-Grunt as failed before arrival, with no coordinates. No agency page with a surface position was opened.

The named features of Eros, Ryugu, Bennu, Dimorphos, Itokawa, Phobos and Deimos are already in the search lists, from the IAU centre-point shapefiles of 2026-11-18 (41, 13, 36, 11, 17, 20 and 2). They were not retyped.

## Lookups

```ts
import { PLACES_MARS } from "@johnmorrisdotca/wakusei-planets/places/mars";
import { findPlace, listPlaces, placesNear, placesOfKind } from "@johnmorrisdotca/wakusei-planets/places";

console.log(placesOfKind(PLACES_MARS, "rover").map((place) => place.name.en).join(", "));
const jezero = findPlace(PLACES_MARS, "Jezero")!;
console.log(jezero.feature?.diameterKm, "km;", placesNear(PLACES_MARS, jezero.lat, jezero.lon, 3).filter((n) => n.place.kind !== "feature").map((n) => n.place.name.en));
console.log((await listPlaces("moon", "crash", "impact")).length, "crash and impact sites on the Moon");
```

`findPlace(list, text)` takes an id (`mars/perseverance`), an English name in any case or a Japanese name; `placesOfKind(list, ...kinds)` filters; `placesNear(list, lat, lon, withinDeg)` gives the places within an angle, nearest first, and `nearestPlace(list, lat, lon, ...kinds)` the nearest of some kinds (the named features crowd the Apollo sites, so give the visited kinds when you want a landing). `listPlaces(body, ...kinds)` and `loadPlaces(body)` load the table on request. `placeDistanceKm(body, a, b)` is the great-circle distance over the surface, in kilometres (a place or a `{ lat, lon }` each). On a body in `BODIES` the sphere is the equatorial radius. On Eros, Ryugu, Bennu, Dimorphos, Tempel 1 and 67P it is a volume-equivalent mean radius. `placeDistance(body, a, b)` returns `{ km, accuracyKm }`. `accuracyKm` is the shape bound, the same angle times half the spread of the published extents, or `null` when no shape bound is stated: a sphere, and 67P.

## The Sun on a body

```ts
import { subSolarPoint, terminator } from "@johnmorrisdotca/wakusei-planets/places";

const day = Date.UTC(2026, 10, 11, 12);
const sun = subSolarPoint("mars", day);
console.log("The Sun is overhead at", sun.lat.toFixed(1), "N,", sun.lon.toFixed(1), "E on Mars");
console.log(terminator("moon", day, 36).length, "points on the Moon's terminator");
```

`subSolarPoint(body, when)` is where the Sun is overhead, from the package's own ephemeris and the body's IAU pole and prime meridian; `terminator(body, when, points)` is the great circle 90 degrees from it, for a line on a map or a globe; `localSolarTime(body, lon, when)` is the hour of the body's own solar day at a longitude (12 under the Sun, an hour later for every 15 degrees east); `isDaylight(body, lat, lon, when)` is whether the Sun's centre is above a smooth horizon. They work for any body the package has a pole for, not only these two; `angleBetween` is the angle between two points.

## When the input is wrong

A `when` that is not a `Date` or a number is a `TypeError`, an invalid or non-finite one a `RangeError`. A latitude or longitude that is not a finite number is a `RangeError`. A body that has no places (`loadPlaces("earth")`, `placeDistanceKm("earth", ...)`) is a `RangeError` that names the bodies that do. `accuracyKm` is `null` when a shape bound is not stated (a sphere in `BODIES`, whose flattening is still left out, and 67P, whose source gives no extents). `findPlace` gives `undefined` for a name it does not know, `nearestPlace` for an empty list.

## Where the numbers come from

A page that shows places owes each source its credit: `PLACES_CREDITS` from `/places` has the line to print, the licence and the address for every `source.id` the tables use. The lander catalogue's is a condition of its licence: "data from GCAT (J. McDowell, planet4589.org/space/gcat)".

The positions of the Moon's sites are from NASA's NSSDCA, "Table of Anthropogenic Impacts and Spacecraft on the Moon" (<https://nssdc.gsfc.nasa.gov/planetary/lunar/lunar_artifact_impacts.html>), a US government work. The dates, operators, countries, site names and the Mars sites are from GCAT, the General Catalog of Artificial Space Objects (J. McDowell; data from GCAT (J. McDowell, planet4589.org/space/gcat)), released under the Creative Commons Attribution 4.0 licence. The named features are from the IAU Gazetteer of Planetary Nomenclature kept by the USGS Astrogeology Science Center (<https://planetarynames.wr.usgs.gov/>), US public domain. The other bodies' sites are typed from NASA's Photojournal and mission pages (MESSENGER, Huygens, Galileo, Cassini), the Planetary Data System's Pioneer Venus summary, NASA's Technical Reports Server (Venus's landers), and the papers named in each record's `source.url` (DART, Tempel 1, Philae), with the dates, operators and the rest from GCAT. `scripts/make-places-data.py` makes the Moon's and Mars's tables and `scripts/make-places-more-data.py` the others' from the sources' files and `scripts/make-places-checks.py` the second-source file the test uses; [NOTICE.md](../../NOTICE.md) says how each was read. The names a page shows for the catalogue's technical object names, and the Japanese names, are written here.
