---
title: Element, data and API
section: how-to
order: 38
description: The element's attributes, the data, external data sources, the API, more examples and how the package stays light.
---

[日本語](ja/reference.md)

## The element

| Attribute | What it does | Default |
| --- | --- | --- |
| `body` | The body's name. | `earth` |
| `look` | `line`, `realistic` or `painted`. | `line` |
| `size` | The width in pixels. | `320` |
| `time` | `now` or an ISO date: shows the body as seen from the Earth at that time. Without it, the body is shown as a portrait. | portrait |
| `moons` | Show a planet's major moons with bare `moons` or `moons="major"`. Set `"all"` to add the smaller moons with catalogue orbits. | off |
| `moon-orbits` | Set `"off"` to hide the planet view's moon paths. | on |
| `moon-status`, `moon-size-class`, `moon-group`, `moon-direction`, `moon-discovered` | Filter the moons shown, as described in the [catalogue guide](moon-catalogue.md#filtering-the-catalogue). | all in the selected mode |
| `rate` | Simulated seconds for each real second; `0` holds the clock and draws nothing. A dated picture sends `wakusei-timechange` (`{ time, running }`) while the clock runs and once when it holds. | `1` |
| `turn` | A portrait turns this many degrees a second. | `0` |
| `tilt`, `pitch`, `phase`, `meridian` | A portrait's pose in degrees. | the body's own |
| `scale-to` | Draw to scale with another body. | fills its box |
| `live` | `always`, `hover` or `off`: when a shaded body takes the page's one WebGL context. | `always` |
| `lang` | `en`, `ja` or `fr` for names and labels. | `en` |

The pure module needs no DOM: `BODIES`, `apparent(id, time)`, `system(planet, time)`, `orbitPath`, `portrait` and `lineSvg(id, options)`.

## The data

Sizes, flattening, poles and rotation come from the IAU and NASA. Positions for Mercury to Neptune use a truncated VSOP87B, Pluto uses a table fitted to Horizons, and the Moon uses a truncated version of the ELP2000-82B lunar theory. With their optional tables loaded, Jupiter's four large moons use L1.2 and eight of Saturn's moons, including Hyperion, use TASS1.7; the other moons are fitted to positions from JPL Horizons. Every body is tested against Horizons ([accuracy](accuracy.md)). The line and shaded looks use no pictures and fetch nothing at run time. See [NOTICE.md](../../NOTICE.md).

The same data is available as files for other languages. Every release attaches CSV and Parquet tables of the bodies, their orbital elements, and the spacecraft and their events, each with a schema, the data licence and checksums, for use with pandas, polars, R or Rust ([data files](data-files.md)). [Serve it yourself](serve-it-yourself.md) describes a small Node server that returns a body's facts, its position on a date and the distance between two bodies. The project hosts no server; you run it.

### Find bodies and missions by kind

`TAGS` gives each kind's id, its labels and search words in English, Japanese and French, and its Japanese reading. Catalogue rows have a sorted `tags` list that includes the broader kinds; Uranus, for example, has both `ice-giant` and `planet`. The space view's search box also accepts kinds.

```ts
import { findBodies } from "@johnmorrisdotca/wakusei-planets/space";
import { findCatalogueMoons, moonCatalogueFacets } from "@johnmorrisdotca/wakusei-planets/moon-catalogue";
import { findSpacecraft } from "@johnmorrisdotca/wakusei-planets/spacecraft";

console.log(findBodies("Ice giants")); // Uranus and Neptune
console.log(findCatalogueMoons("不規則衛星", { host: "saturn" }).length);
console.log(moonCatalogueFacets("", { host: "saturn" }).tags["irregular-moon"]);
console.log(findSpacecraft("outer solar system flyby probes"));
```

`findAsteroids`, `findComets` and `findLandingSites` are exported from `/asteroids`, `/comets` and `/landing-sites`. Pass `tag` with one id or a list of ids to match any of them, and combine it with a catalogue's other filters, such as a moon's host or discovery year. Exact lookups such as `findBody` and `findCatalogueMoon` still resolve individual names and codes. The body and spacecraft data files use the same tag ids.

## External data

The package does the drawing and you can supply data. `@johnmorrisdotca/wakusei-planets/door` accepts a more detailed map of a body, or a list of small bodies, as a **source**: a small object that carries its own licence and credit, so the page can always show whose data is on screen. Without sources, the package draws exactly as before, from its own pictures, tiles and series. Your source may be non-commercial or share-alike; the credit line shows this beside the licence, and the package never bundles such data.

```js
import { createSourceBook, creditLine, smallBodyAt } from "@johnmorrisdotca/wakusei-planets/door";

// A source of your own: here two small bodies held in memory (the second has a number that is not one, so it is left out). A real one would read a catalogue, and says whose it is and under what licence.
const mine = {
  kind: "records",
  info: {
    id: "my-rocks",
    name: { en: "My rocks", ja: "私の小天体" },
    credit: { en: "My rocks, A. Person (2026)", ja: "私の小天体（A. Person、2026年）" },
    licence: { name: "CC BY-NC 4.0", url: "https://creativecommons.org/licenses/by-nc/4.0/", nonCommercial: true },
    url: "https://example.org/my-rocks",
    retrieved: "2026-11-10",
  },
  records: () => [
    { name: "Ceres", a: 2.7656, e: 0.0795, i: 10.588, node: 80.25, peri: 73.3, M0: 291.4, epoch: 2461000.5, H: 3.34 },
    { name: "Broken", a: Number.NaN, e: 0.1, i: 5, node: 0, peri: 0, M0: 0, epoch: 2461000.5, H: 12 },
  ],
};

// An element keeps a book like this one: `space.addSource(mine)` is `book.addSource(mine)`.
const book = createSourceBook();
book.addSource(mine);
await book.ready();
const [ceres] = book.smallBodies();
const [x, y, z] = smallBodyAt(ceres, 2461000.5);
console.log(`${book.smallBodies().length} small body, ${book.stats().records["my-rocks"].skipped} left out: ${ceres.name} is ${Math.hypot(x, y, z).toFixed(2)} au from the Sun`);
const credits = [{ source: mine.info, own: false, used: book.smallBodies().length }];
console.log(creditLine(credits, "en"));
console.log(creditLine(credits, "ja"));

book.enableSource("my-rocks", false);
console.log(`${book.smallBodies().length} small bodies with the source off`);
```

`<wakusei-space>` draws small bodies as points in a single instanced draw call, and both `<wakusei-body>` and `<wakusei-space>` can lay a map of a body over its own picture. Both elements provide:

- `sources`, and `addSource(source)`, which validates the source immediately and returns a function that removes it.
- `removeSource(id)` and `enableSource(id, false)`.
- The attribute `data="own"`, which turns off all external sources (aborting their loads and freeing their tiles).
- `credits()` and the `wakusei-creditschange` event, for the credit line.

```js no-run
import { creditLine, tilesSource } from "@johnmorrisdotca/wakusei-planets/door";
import "@johnmorrisdotca/wakusei-planets/space/element";

const space = document.querySelector("wakusei-space");
space.addSource(mine); // the source above: its points are in the next frame
space.addSource(tilesSource("/my-tiles/")); // what tiles="/my-tiles/" means
space.addEventListener("wakusei-creditschange", () => console.log(creditLine(space.credits(), "en")));
```

The tiles for all bodies share a 48 MB budget, with six loads at a time per source, and nothing is requested while the view is at rest. `OWN_SOURCES` and `ownCredit` give the package's own credits, `mapKeys` helps your source name the tiles of a place, and `readSmallBodies` and `smallBodyAt` read a list of small bodies and give a body's position on a date. The [guide](data-door.md) describes the data formats and rules.

## API

The reference site is generated from the source's doc comments. Every export has a summary, its parameters, its return value and an example that runs when the site is built. [Open the reference](https://johnmorrisdotca.github.io/wakusei-planets/docs/).

| Entry point | What it provides |
| --- | --- |
| `@johnmorrisdotca/wakusei-planets` | The pure module: `BODIES`, `apparent`, `system`, `orbitPath`, `portrait`, `lineSvg`, `embedCode`, `lineupCode`, `lineupBodies`, `starLook`, `starLineSvg`. No browser. |
| `.../element` | `<wakusei-body>`; three.js is loaded only for a shaded look. |
| `.../portrait` | `<wakusei-portrait>`: many bodies in one scene. The scene model (`addBody`, `layoutPortrait`, `encodeScene`, `decodeScene`) is in the main entry. |
| `.../space` | Where the Sun, the Moon and the planets are for a date, in two scales, and where a camera riding along looks: `frameAt`, `createTrack`, `placeSun`, `placeAround`, `ridePose`. No browser. |
| `.../space/element` | `<wakusei-space>`: the Earth, the Moon, the Sun and the planets in their places. |
| `.../flat` | The pure part of the flat maps: `flatSun`, `sunriseLine`, `flatOrbiter`, `shadeNight`, `circleOutline`, `flatTrack`, the line map's `toneMap`, the marks' `readMarks`, the geometry and the words. `.../flat/define` is `<wakusei-flat>`: any planet or moon on a flat map, as a photo or line map, on a canvas without WebGL. |
| `.../flat/system` | The pure part of the flat solar system: `systemMarks`, `systemBelts`, `systemOrbit`, `craftPath`, `squeezeAu`, the view and the words. `.../flat/system/define` is `<wakusei-flat-system>`, on a canvas without WebGL. |
| `.../plan` | The top-down plan: `planAt`, `planSvg`, `planText`. `.../plan/element` is `<wakusei-plan>`, in SVG with no WebGL. |
| `.../moon-pages` | A giant planet's moon pages as numbers: `moonPage`, `MOON_PAGE_HOSTS`, `MOON_PAGE_TIME`. `.../moon-pages/element` is `<wakusei-moon-pages>`, the four tabs. |
| `.../landing-sites` | The 39 soft landings on the Moon and Mars as plain data: `LANDING_SITES`, `landingSitesOf`, `findLandingSite`, `flagCodeOf`. No browser, no three.js. |
| `.../nearest` | The bodies nearest to a body on a date (`nearest`, `within`), when two bodies come closest (`closestApproach`, `conjunctions`) and how far apart they are (`distance`, `distanceRange`). No browser. |
| `.../sheets` | Printable colouring sheets for children: the Sun, planets and large moons drawn with thick lines, with their real colours and three facts, and all the planets at one scale, in English and Japanese (`kidsSvg`, `kidsSheet`, `kidsFacts`). |
| `.../look` | What a body needs to be drawn with three.js. |
| `.../painter` | Bodies as objects for your own scene. |
| `.../all` | Every body's shaded look, at once. |
| `.../saturn`, `.../jupiter` and the rest | One body's shaded look. `.../moons-jupiter` and its siblings: a planet's moons. |

```ts
import * as pure from "@johnmorrisdotca/wakusei-planets";

console.log(Object.keys(pure).sort().join(", "));
```

## More examples

The code that puts a body in a page, for each way of building a page:

```ts
import { EMBED_KINDS, embedCode } from "@johnmorrisdotca/wakusei-planets";

for (const kind of EMBED_KINDS) console.log(kind, embedCode({ body: "mars", look: "line", size: 240 }, kind).split("\n")[0]);
```

Points along a moon's orbit, for drawing a line yourself:

```ts
import { orbitPath } from "@johnmorrisdotca/wakusei-planets";

const path = orbitPath("io", Date.UTC(2026, 10, 2), 8);
console.log(path.length / 3, "points");
```

How much of the Moon is lit on a date:

```ts
import { apparent } from "@johnmorrisdotca/wakusei-planets";

const moon = apparent("moon", Date.UTC(2026, 10, 24, 14));
if (moon.illumination < 0.9) throw new Error("the Moon is nearly full on 24 November 2026");
```

A page that cannot run scripts can put the embed page in an iframe:

```html
<iframe src="https://johnmorrisdotca.github.io/wakusei-planets/embed.html?body=mars&look=line" title="Mars" width="320" height="320" style="border:0"></iframe>
```

A body for your own three.js scene (browser only):

```ts no-run
import * as THREE from "three";
import { painter } from "@johnmorrisdotca/wakusei-planets/painter";

const scene = new THREE.Scene();
const jupiter = painter.make(THREE, "Jupiter", { look: "realistic", invalidate: () => {}, ratio: 1 });
scene.add(jupiter.object);
```

In HTML, a body that rotates by itself and one with a moving sky:

```html
<wakusei-body body="jupiter" look="line" moons time="now" rate="600" size="360"></wakusei-body>
<wakusei-body body="venus" look="realistic" time="2026-11-02T12:00:00Z" turn="12" live="hover"></wakusei-body>
```

In React, import only in the browser, so that server rendering never runs it:

```tsx
import { useEffect } from "react";

export function WakuseiBody({ body = "saturn", look = "line" }: { body?: string; look?: "line" | "realistic" }) {
  useEffect(() => {
    // The element needs a browser, so it is imported here, never at the top of the file: a server render never reaches an effect.
    void import("@johnmorrisdotca/wakusei-planets/element");
    void import("@johnmorrisdotca/wakusei-planets/all");
  }, []);
  return <wakusei-body body={body} look={look} />;
}
```

The guides have Vue, Svelte and Angular components, Vite and webpack setups and an `<iframe>`, each built and opened in a browser by `pnpm test:usage`.

## Designed to stay light

The body, space, portrait, moon orbit, spacecraft and flat-map demos start at the current time and run fast enough to show movement. Pausing saves the displayed time in the link. With reduced motion turned on, the clock starts paused.

A page full of bodies stays light:

- The page uses one WebGL context through kazoku-ui's shared renderer: the body in focus is live and the others are still images.
- Nothing is drawn while nothing changes, and moving views draw at most thirty frames a second.
- Canvases are limited to 4096 pixels per side and six million pixels.
- Everything is freed when an element is removed, and nothing is drawn out of view or in a hidden tab.
- Rotation slows for readers who prefer reduced motion (only `turn="0"` stops it).
- A lost WebGL context recovers by itself.

The tests count draws, animation frames, contexts and GPU objects at rest and across many changes (`pnpm test:freeze`, plus a soak test with `pnpm test:soak`).

## Development

```sh
pnpm install
pnpm lint          # Biome
pnpm test:coverage # Vitest with coverage floors
pnpm check         # lint, strict TypeScript, coverage, build and package checks
pnpm test:readme   # every ts block of the README, type-checked and run against the packed package
pnpm test:usage    # every way of using it in the README and the guides, built and opened
pnpm docs:check    # the reference site's checks
pnpm test:demo     # Playwright with screenshots and axe for the demo and docs
pnpm dev           # the demo on http://127.0.0.1:8225/wakusei-planets/
```

The pictures in `docs/images` are made by the package's own script:

```sh
ONLY=hero-saturn-painted,builder-desk pnpm screenshots
```
