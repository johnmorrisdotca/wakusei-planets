---
title: External data sources (the data door)
section: how-to
order: 32
description: How to give the package your own maps of a body or your own small bodies as a source with its own licence and credit, switch one off, and show whose data is on screen. Your sources may be non-commercial or share-alike, and the licence is printed beside the credit.
---

[日本語](ja/data-door.md)

The package does the drawing and you can supply data. `@johnmorrisdotca/wakusei-planets/door` is how you give it a more detailed map of a body or a list of small bodies, and it also reports whose data is on screen. Without sources, the package draws from its own data as before: the surface pictures, the finer map tiles cut from them and the series that positions come from (`OWN_SOURCES`, generated from `NOTICE.md`). The package bundles only data that can clearly be redistributed. Your sources may be non-commercial or share-alike, and the credit line prints that beside the licence.

The types (`SourceInfo`, `Licence`, `RecordSource`, `TileSource`, `Credit`, `MapPlace`, `ImageTile`) and four small functions (`validateSource`, `creditLine`, `loadRecords`, `createTileStore`) are the data door shared by the family of packages: one file copied unchanged into each (`src/data-door.ts`, from kazoku-ui's `templates/data-door.ts`). The door module re-exports them, so one import is enough.

## Small bodies

A small-body source is a list that fits in memory, at most 200,000 records (`MAX_RECORDS`), read once when the source is added. Each record is a `SmallBody` with a `name`, the orbital elements at an epoch (`a` in astronomical units; `e`; `i`, `node`, `peri` and `M0` in degrees; `epoch` as a Julian date) and the absolute magnitude `H`. `<wakusei-space>` draws them all as points in one instanced draw call. The graphics card computes each position from the elements and date, so changing the date costs no CPU time, and brighter bodies (lower `H`) are drawn as larger points. The orbits are two-body ellipses, with no planetary perturbations. A record with a non-finite number, a name that is not text or a non-elliptical orbit is skipped and counted. If your page gives the element its own subset of three.js (`setThreeLoader`), include `InstancedBufferGeometry` and `InstancedBufferAttribute`, or the points are not drawn.

`info` identifies the source: an `id` (lower-case letters, digits and hyphens, unique in the view), a `name` and `credit` in English and Japanese (neither may be empty), the `licence` (name and link, with `nonCommercial` or `shareAlike` where it applies), the source's page and the date it was retrieved.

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

`createSourceBook` is the part of an element that manages sources, and the element's `addSource` calls it. A source is checked with `validateSource` when added, so an empty credit, a missing licence, a duplicate id or a missing function throws a `TypeError` immediately, not at first draw. `readSmallBodies(source, signal)` reads a source the same way, and `smallBodyAt(body, julianDate)` gives a body's position on a date (heliocentric J2000 ecliptic coordinates, in astronomical units), using the same orbit calculation as the point shader.

## A map of a body

A map source provides tiles: `need(place, detail)` returns the keys of the tiles needed for a place, `load(key, signal)` fetches one as an `ImageTile` (width, height and picture) and `bytes(tile)` gives its size, for the memory budget. It also declares which `body` it is for (`"mars"`, or `"*"` for a folder covering several) and which `layer`: `colour` is the surface picture, which the package draws; `height` is relief, which it does not draw yet. The place is the family's `MapPlace` (longitude and latitude in degrees), and the detail is the number of pixels around the full circumference, not a level number. The package uses its own tile pyramid: level L is `2048 * 2^L` pixels around in 512-pixel tiles, with column 0 at longitude -180 and row 0 at latitude 90, and a tile's key ends in `level/column/row`. `mapKeys(place, detail, levels)` returns those keys, so your source can build its `need` on it. A map source for a body replaces the package's tile folder for that body, and the tiles in view are laid over the body's own 2048-pixel picture as before.

`tilesSource(base)` wraps a tile folder in the package's layout as a source: a `manifest.json` and tiles at `<body>/<level>/<column>/<row>.webp`. The `tiles` attribute is shorthand for it: `tiles="/my-tiles/"` and `addSource(tilesSource("/my-tiles/"))` are the same.

## On an element

`<wakusei-body>` accepts map sources, and `<wakusei-space>` accepts map sources and small bodies. Both have the same methods:

```js no-run
import { creditLine } from "@johnmorrisdotca/wakusei-planets/door";
import "@johnmorrisdotca/wakusei-planets/space/element";

const space = document.querySelector("wakusei-space");
const remove = space.addSource(mine); // checked at once; returns the way to take it away
space.addEventListener("wakusei-creditschange", () => (credit.textContent = creditLine(space.credits(), "en")));
space.enableSource("my-rocks", false); // a layers panel's switch
```

`sources` is a property only (never an attribute, since data is not text). Assigning a list replaces the sources; if any is rejected, nothing changes. `removeSource(id)`, or the `remove()` returned by `addSource`, removes a source. `enableSource(id, false)` turns it off but keeps it in the view. The `data="own"` attribute immediately ignores every source other than the package's own.

## Credits for the data on screen

`credits()` lists the sources that contributed at least one point or tile to the last frame drawn, the package's own first: the surface picture of a painted body, finer map tiles when they are on the body, positions in the space view, and each of your sources that provided points or tiles. `creditLine(credits, "en" | "ja")` formats them as a line with each licence: "Surface pictures: ... (CC BY 4.0); My rocks, A. Person (2026) (CC BY-NC 4.0; non-commercial)." The element fires `wakusei-creditschange`, with `detail: { credits }`, when the set changes, not every frame. The demo's main page and space page show this line under the view in the page's language, and read `?data=own` from the URL.

## Turning sources off

`remove()`, `removeSource(id)`, `enableSource(id, false)` and `data="own"` all abort the source's loads (through their `AbortSignal`), free its tiles and records, remove its tiles or points from the picture, redraw and drop its credit. The original picture returns, and a source that is turned back on is read again.

## Limits

- **Memory.** All tiles in a view share one budget, `TILE_BUDGET_BYTES`: 48 MB of decoded tiles (counting mipmaps, at 4/3 of the picture's bytes). The least recently used tiles are evicted first, but never one the current view needs. A set of tiles that does not fit is not drawn partially; the body keeps its current picture. All bodies in the view share the budget.
- **Requests.** At most six loads are in flight per source (`MAX_IN_FLIGHT`), and loads start only when the view changes, so nothing is requested at rest. Failed tiles are retried only after the view changes, never on a timer.
- **Bad data.** A tile that throws, returns nothing, is not a picture or has a non-numeric size is counted in the source book's `stats().failed` and never drawn. A small body with a non-finite number is skipped and counted.
- **Terms.** The package's own sources are never non-commercial or share-alike, and a test enforces this. Yours may be either, and the credit line says so.

## Behaviour without sources

All attributes and functions work as before. Without sources you get the same picture from the same tiles, and `credits()` lists only the package's own sources. `tiles`, `texture-base` and `texture-far-base` are unchanged in meaning. One thing has changed: tiles that failed to load are no longer retried after 30 seconds, only when the view changes.
