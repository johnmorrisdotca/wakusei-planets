---
title: Search every point of interest on every body
section: how-to
order: 21
description: "One list for each of 52 bodies, fetched only on request: every name in the IAU Gazetteer (16,108 on 50 targets, including the Moon's 7,064 lettered craters), every landing, rover, crash and impact site, and equipment left on the surface. Search works in English and Japanese, ids stay stable, and every row gives its source."
---

`/places/search` is for pages where readers look up a point of interest and save it: a crater on the Moon, a ridge on Mars, a rover's parachute, Hayabusa2's target marker on Ryugu. It has a list for each of 52 bodies. `/places/<body>` is unchanged: it has the full records, with name origins, of the larger places on the Moon, Mars and 31 other bodies. The search lists are the complete ones, and their rows are small: the Moon's 9,087 Gazetteer names and 110 sites are 41 kB and 98 kB gzipped, in two lists.

```ts
import { hitToPlace, loadPlaceSearch, placeHitUrl, resolvePlaceId, searchPlaces } from "@johnmorrisdotca/wakusei-planets/places/search";

const moon = await loadPlaceSearch("moon", { satellites: true });
for (const hit of searchPlaces(moon, "tycho", { limit: 3 })) console.log(hit.id, hit.typeWord.en, hit.diameterKm, "km", hit.lat, hit.lon);
console.log(searchPlaces(moon, "静かの海")[0]?.name.en, "from Japanese");
const mars = await loadPlaceSearch("mars");
const olympus = searchPlaces(mars, "olympus mons")[0]!;
console.log(olympus.id, placeHitUrl(olympus), hitToPlace(olympus).feature?.typeWord.ja);
console.log(resolvePlaceId("mercury/kunisada-2"), "is what a favourite saved as mercury/kunisada-2 now is");
```

## The lists

`loadPlaceSearch(body)` fetches one list, as a separate chunk the first time (so a page that never searches a body does not download it), and returns its rows: sites first, by date, then named features in order of Gazetteer id. `searchPlaces` ranks them. The Moon's lettered craters (the Gazetteer's "satellite features", such as Tycho A, named with a letter after a nearby crater) are a separate list of 7,064 rows; `loadPlaceSearch("moon", { satellites: true })` includes them. Each list is also its own entry point, `/places/search/<body>` (`/places/search/moon-satellites` for the lettered craters), for direct import.

| Body | Named features | Sites | Planned | Hardware | kB gzipped |
|---|---|---|---|---|---|
| `moon` | 2,023 | 92 | 8 | 10 | 41 |
| `moon-satellites` | 7,064 |  |  |  | 98 |
| `mars` | 2,054 | 25 | 1 | 66 | 38 |
| `venus` | 1,985 | 18 |  |  | 30 |
| `mercury` | 613 | 1 |  |  | 13 |
| `titan` | 304 | 1 |  |  | 7 |
| `io` | 261 |  |  |  | 7 |
| `ganymede` | 196 |  |  |  | 6 |
| `ceres` | 149 |  |  |  | 5 |

The other lists are 3 to 4 kB each, the smallest under 3. Named feature counts: `callisto` 154, `rhea` 144, `europa` 129, `vesta` 106, `dione` 95, `enceladus` 87, `pluto` 73, `iapetus` 70, `triton` 63, `tethys` 53, `mimas` 42, `ariel` 26, `miranda` 18, `titania` 18, `charon` 15, `umbriel` 13 and `oberon` 10; `eros` 41 and 1 site, `bennu` 36 and 1 site, `dimorphos` 11 and 1 site, `ryugu` 13, 4 sites and 2 pieces of hardware. `jupiter` (2 sites), `saturn`, `tempel-1` and `67p` (1 site each) have no Gazetteer names. The 19 small bodies are `lutetia` 37, `gaspra` 34, `ida` 25, `phoebe` 25, `steins` 24, `mathilde` 23, `phobos` 20, `itokawa` 17, `donaldjohanson` 10, `hyperion` 5, `dinkinesh` 4, `amalthea` 4, `janus` 4, `dactyl` 2, `deimos` 2, `didymos` 2, `epimetheus` 2, `proteus` 1 and `thebe` 1.

Every list includes about 2 kB of decoder and type words, which a bundler shares between lists. The 19 small bodies above are new: the Gazetteer names features on them, but `/places/<body>` has no full records for them, so the search list is all there is. Puck and Nix have no list, because none of their Gazetteer names has a position (see below).

A row (`PlaceHit`) has:

- `id`: `<body>/<slug>`, the id that `/places/<body>` uses for the same place. A favourite keeps it.
- `name` in English and Japanese. Well-known features (126 on the Moon and 38 on Mars, such as ティコ and オリンポス山) have the package's own Japanese names; other features keep their IAU names, as in `/places`.
- `kind` (`crewed`, `landing`, `rover`, `crash`, `impact`, `entry`, `planned`, `feature` or the new `hardware`); `typeWord`, a plain word in English and Japanese (for a feature, its type: `crater`, `plain`, `satellite crater`; for a site, its kind: `rover`, `crash site`); and, for a feature, `type`, the Gazetteer's own name for the type (`Crater, craters`).
- `lat` and `lon`: planetocentric latitude and east longitude from -180 to 180, to a thousandth of a degree for features, and as in the full lists for sites.
- `diameterKm`: a feature's size, 0 where the Gazetteer gives none. `date` and `approximate` for a site, as in the full records.
- `source`: where the row comes from, with the date the file was read. A feature's `ref` is its Gazetteer feature id, and `placeHitUrl(hit)` is its Gazetteer page, which gives the name's origin and approval date. A site's source is one of `PLACES_CREDITS`.

`searchPlaces(hits, text)` matches English or Japanese names, ignoring case and accents. It ranks exact matches first, then names that start with the text, then names with a word that does, then names that contain it; visited sites come before features, and larger features before smaller ones. Pass the combined lists of several bodies to search them all. `hitToPlace(hit)` converts a row to a `Place` for the parts of the package that take one (`placeMarks`, or your own list for `goToPlace`). The result has no `origin` and an empty `approved`, because search lists do not hold them.

## Stable ids

A saved favourite must still resolve after a data refresh. All 4,654 ids from 0.66.0 are in the lists, and a test checks every one. A new id is `<body>/<slug of the Gazetteer's clean name>`. If another place already has it, the id is `<body>/<slug>-<Gazetteer feature id>`, never a counter, because a counter depends on row order and could change.

Ten ids from 0.66.0 had a counter appended (`mercury/kunisada-2`, `dione/haemon-2` and eight more). The Gazetteer's shapefiles split a feature that straddles a boundary into two parts with one feature id, and the package had listed both. The search lists have one row for each such feature, and `resolvePlaceId` maps the old id to the current one. It also handles features renamed by the IAU (`Akasa Linea` on Arrokoth became `Akasa Collum` in December 2025). A page that stores ids should call `resolvePlaceId` on each one it reads back.

Where there really are two places (`mars/schiaparelli`, the lander, and `mars/schiaparelli-2`, the crater; `moon/falcon` and `moon/falcon-2`), both ids are kept.

## Hardware

`hardware` is a new `PlaceKind`: equipment left on a surface, and hardware that fell to it. It appears only in the search lists, never in `/places/<body>`, so pages that mark places do not receive it. All 78 rows come from GCAT, J. McDowell's lander catalogue (planet4589.org/space/gcat, CC BY 4.0, updated 2026-11-18), with GCAT's date and position (marked `approximate` where GCAT gives it to a degree or less):

- **The Moon (10):** the Apollo 11 passive seismometer and laser reflector (EASEP), the experiment packages (ALSEP) of Apollo 12, 14, 15, 16 and 17, the Apollo 14 equipment cart (MET), EagleCam (ejected from Odysseus) and Chang'e 6's ejected camera (Yidong Xiangji).
- **Mars (66):** Tianwen-1's ejected camera (Fenli) and the pieces that fell to the surface in the descents of Mars 2, 3 and 6, Viking 1 and 2, Pathfinder, Polar Lander, Beagle 2, Spirit, Opportunity, Phoenix, Curiosity, Schiaparelli, InSight, Perseverance and Tianwen-1: heat shields, backshells, parachutes, cruise stages, aeroshells and their covers, the balance weights, the motors of the Soviet landers, the belly pan and the helicopter cover of Perseverance.
- **Ryugu (2):** Hayabusa2's target markers A and B.

Omitted: GCAT entries with no position, spacesuits and backpacks, and pieces that GCAT attaches to another record. Two rovers aboard Hakuto-R Mission 1, Rashid and SORA-Q, were destroyed when it crashed; they are `rover` records in `/places/moon`, which now has 15 rovers rather than 13.

## Names without positions

The Gazetteer has 16 approved names for which no file gives a position. They are not in the lists:

- In its shapefiles the centre is 0 N, 0 E and there are no bounds: Gleti and Metztli (Nix); Bogle, Butz and Lob (Puck); Fab Dorsum (Dinkinesh); Afar Lobus and Olduvai Lobus (Donaldjohanson).
- Arrokoth and Selam have no shapefile (the Gazetteer's page for each lists the names and gives every one the centre 0.00, 0.00): Akasa Collum, Ka'an Arcus, Sky, Weeyo Lobus and Wenu Lobus on Arrokoth; Lẹwa Lobus, Piękna Lobus and Uwoduhi Dorsum on Selam.

Sites with no position in any source are also omitted: Venera 3, Mars Climate Orbiter, the 14 Moon craft that NASA's table lists as "Unknown", the orbital decays of Pioneer Venus Orbiter, Magellan and Venus Express, and the Fobos failures. The package does not guess positions.

## Sources of the data

- **Features:** the IAU Gazetteer of Planetary Nomenclature (USGS Astrogeology, public domain), from the nightly centre-point shapefiles of its 50 targets as read on 2026-11-18 (16,128 rows, giving 16,108 features after removing rows without a position and second parts). Each has its Gazetteer feature id. The files describe their coordinates as "in east longitude, planetocentric latitude". Vesta's longitudes use the Gazetteer's own system for the asteroid, as `/places/vesta` does. Each body's list is complete: the limits of `/places/<body>` (which omits lunar craters under 80 km and keeps 25 of each type on Venus) do not apply.
- **Sites:** the full lists from `/places/<body>`, unchanged except for Rashid and SORA-Q, and the planned landings, whose nine pages were reread on 2026-11-18; their dates and sites were unchanged since 2026-11-11.
- **Plain type words** come from the package's own table. The four types that earlier lists did not need are `Satellite Feature` (satellite crater, 付随クレーター), `Saxum` (boulder, 岩塊), `Lobus` (lobe, ローブ) and `Collum` (neck, くびれ).
- **Generated by** `scripts/make-places-search-data.py` (and `make-places-added-data.py` for the hardware) from the Gazetteer files and the GCAT catalogue; the scripts fetch nothing.

## Invalid input

`loadPlaceSearch` rejects an unknown body with a `RangeError`. `searchPlaces` returns `[]` for empty text or no matches. `resolvePlaceId` returns unrecognized ids unchanged.
