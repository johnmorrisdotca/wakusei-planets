---
title: Landing sites, with their flags
section: how-to
order: 22
description: "All 39 soft landings on the Moon and Mars that were heard from after touchdown, as a small plain list: names in English and Japanese, date, coordinates, operator, country code for the flag and the source of each coordinate. The 3D Moon and Mars can label each site with its country's flag."
---

[日本語](ja/landing-sites.md)

`/landing-sites` lists the successful landings, **28 on the Moon** and **11 on Mars**, each with just what an info card or flat map needs. It is plain data (no DOM or three.js, about 5 kB gzipped), not a second set of places: every site's coordinates match those in the place tables (`/places/moon`, `/places/mars`), enforced by a test, so a site on a card is the same site on the globe.

```ts
import { findLandingSite, flagCodeOf, landingSitesOf } from "@johnmorrisdotca/wakusei-planets/landing-sites";

const eagle = findLandingSite("Apollo 11")!;
console.log(eagle.name.en, eagle.name.ja, eagle.date, eagle.lat, eagle.lon, eagle.agency.en, eagle.country, flagCodeOf(eagle.country));
console.log(eagle.source.name, eagle.source.url);
console.log(landingSitesOf("mars").map((site) => `${site.name.en} (${site.country})`).join(", "));
```

## Which sites are included

| | Sites |
|---|---|
| Moon, crewed | Apollo 11, 12, 14, 15, 16, 17 |
| Moon, Soviet | Luna 9, 13, 16, 17, 20, 21, 23, 24 |
| Moon, American | Surveyor 1, 3, 5, 6, 7; IM-1 Odysseus, Blue Ghost 1, IM-2 Athena |
| Moon, Chinese, Indian, Japanese | Chang'e 3, 4, 5, 6; Chandrayaan-3; SLIM |
| Mars | Mars 3 (it landed, then fell silent after about 20 seconds), Viking 1 and 2, Mars Pathfinder, Spirit, Opportunity, Phoenix, Curiosity, InSight, Perseverance, Zhurong |

A site is listed when a source says the craft touched down and was heard from afterwards. Craft that crashed or were lost during descent (Luna 5, 7 and 8, Mars 2, Mars Polar Lander, Beagle 2, Schiaparelli, Hakuto-R and Chandrayaan-2's Vikram) are omitted; the place tables list them as crashes. Mars 6, which sent data during descent and went silent on reaching the surface, is in the place tables as a landing at an approximate point but omitted here, because no source says it was heard from after touchdown. A rover does not get its own site: it appears in the lander's `alsoAt`. Planned landers are in the place tables as `planned`, not here. The most recent Moon landings are Blue Ghost 1 and IM-2 (March 2025); NASA's table lists no later soft landing.

## Record format

```ts
import type { LandingSite } from "@johnmorrisdotca/wakusei-planets/landing-sites";

const site: LandingSite = {
  id: "moon/apollo-17",                       // <body>/<slug>
  place: "moon/apollo-17-lunar-module",       // the same site in the place tables
  alsoAt: ["moon/apollo-17-lunar-rover"],     // other places on the spot: the rover, the descent stage
  body: "moon",
  name: { en: "Apollo 17", ja: "アポロ17号", fr: "Apollo 17" },
  date: "1972-12-11T19:54Z",                  // UTC
  lat: 20.1911, lon: 30.7723,                 // planetocentric, east, -180 to 180
  agency: { en: "NASA", ja: "NASA", fr: "NASA" },
  country: "US",                              // ISO 3166-1 alpha-2, or SU for the Soviet Union
  stand: "apollo-17",                         // you can stand here: the id in the standing view
  source: { name: "NASA NSSDCA, Table of Anthropogenic Impacts and Spacecraft on the Moon", url: "https://nssdc.gsfc.nasa.gov/planetary/lunar/lunar_artifact_impacts.html" },
  page: "https://nssdc.gsfc.nasa.gov/nmc/spacecraft/display.action?id=1972-096C",
};
console.log(site.id);
```

`source` is where the numbers were read, and every record has one. `checkedAgainst` is a second NASA page giving the same location (when the record's source is GCAT, it is the NASA page that agrees to the 0.01 degree it shows). `page` is the mission's NSSDCA page, where one loads. `approximate` is set where the source says "about" (Mars 3, and Luna 9, whose position comes from the first Soviet report and is probably at least 10 km out). Where a source says how a landing ended, a `note` records it.

**Sources of the coordinates.** For the Moon: NASA NSSDCA's "Table of Anthropogenic Impacts and Spacecraft on the Moon", read on 2026-11-17 and compared row by row with every Moon record (28 of 28 agree). For Mars:

- Pathfinder, Spirit, Opportunity and Phoenix: the Mars Orbital Data Explorer's list of landing sites.
- The Vikings: NASA NSSDCA's Viking pages.
- InSight: NASA GISS's Mars24 lander list.
- Mars 3, Curiosity, Perseverance and Zhurong: GCAT (J. McDowell, CC BY 4.0), each checked against NASA's Mars24 or ODE pages.

Mars latitudes are planetocentric; where a source prints a planetographic latitude (Phoenix's 68.22 N), the record's `note` says so.

## Countries and flags

`country` is the two-letter ISO 3166-1 code, or `SU` for the Soviet Union (the code ISO 3166-3 keeps for it). `flagCodeOf(country)` returns the code a flag element accepts (`J`, the one-letter code GCAT uses for Japan, becomes `JP`), or `undefined` where there is no flag.

The flags come from `@johnmorrisdotca/hata` and its `<hata-flag>` element, which draws real flags in SVG rather than emoji (Windows does not draw flag emoji). **This package does not depend on hata.** Markers are DOM elements, and for a place with a country and flags turned on, the marker contains `<hata-flag code="US" border>`. A page that imports `@johnmorrisdotca/hata/element/define` shows the flag; otherwise only the name appears, because an unregistered element draws nothing. hata includes the Soviet flag (`SU`). Multinational agencies (ESA) have no flag, so their sites show only the name.

## Flags on the 3D Moon and Mars

Add `site-flags` to `<wakusei-body>` or `<wakusei-space>` (property `siteFlags`), with `places` on:

```html
<script type="module">
  import "@johnmorrisdotca/wakusei-planets/element";
  import { loadPlaces } from "@johnmorrisdotca/wakusei-planets/places";
  import { setPlacesLoader } from "@johnmorrisdotca/wakusei-planets/element";
  import "@johnmorrisdotca/hata/element/define"; // the flag; leave it out and the names stand alone

  setPlacesLoader(loadPlaces);
</script>
<wakusei-body body="moon" look="painted" places="landing" site-flags style="width: 480px; height: 480px"></wakusei-body>
```

- A place with a country shows its flag before the name in the tooltip (on hover, focus or touch).
- When a body is large enough (110 CSS pixels of radius on screen), each landing site is labelled with its flag beside its dot, on the right or, if there is no room, the left. Labels that would overlap a dot or another label are omitted; zooming in makes room for more. Names follow the view's `lang`.
- There is no extra redrawing: labels move with their dots.
- Clicking a marker fires the same `wakusei-place` event as before, and its `detail` now includes `site`: the landing site, or `undefined` for other places (a crash, rover or feature). A page can build a card from it: names, date, agency, flag code and source.

```ts no-run
const body = document.querySelector("wakusei-body")!;
body.addEventListener("wakusei-place", (event) => {
  const { site } = (event as CustomEvent<{ site?: import("@johnmorrisdotca/wakusei-planets/landing-sites").LandingSite }>).detail;
  if (site !== undefined) console.log(`${site.name.en}, ${site.agency.en}, ${site.date.slice(0, 4)}`, site.source.url);
});
```

Seven sites are also standing locations: Apollo 15, 16 and 17, Chang'e 3 and 4, Curiosity and Perseverance have `stand` set (`stand: "apollo-17"`, `"perseverance"` and so on), the id that `<wakusei-surface site>` and `land(space, "perseverance")` (`/surface/land`) accept. The marker and the standing view are the same site, at the same coordinates and landing time (enforced by a test). Only Apollo 17 has measured terrain; the other six use flat ground until an elevation model is added (see Standing on the Moon and Mars).

## Performance

`/landing-sites` is a single table of about 5 kB gzipped with three lookup functions. Marker costs are unchanged: with `site-flags` off nothing changes, and with it on each marker's name and flag are two small elements, laid out in the same pass as the markers.
