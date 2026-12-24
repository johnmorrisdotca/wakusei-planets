---
title: The flat solar system
section: how-to
order: 36
description: A flat top-down map of the Sun, planets, belts, comets and spacecraft (including the Tesla Roadster) for any time, with compressed distances so the inner planets are visible. It uses a canvas without WebGL, with the same attributes and events as the flat maps of the Moon and Mars.
---

`<wakusei-flat-system>` shows the solar system from above the ecliptic's north pole, as a map you can pan, zoom and click. The Sun is in the middle and the planets are where they are at the time you give, with their orbits drawn. It also shows the dwarf planets, a few small bodies, the asteroid and Kuiper belts as clouds of points, 34 comets (with tails pointing away from the Sun when they are near it) and the spacecraft, including the Tesla Roadster, each with a path you can draw. It uses two 2D canvases, with no WebGL or three.js, and needs nothing else installed.

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>The flat solar system, from jsDelivr</title>
    <script type="module" src="https://cdn.jsdelivr.net/npm/@johnmorrisdotca/wakusei-planets/flat/system/define/+esm"></script>
  </head>
  <body>
    <wakusei-flat-system selected="roadster" track></wakusei-flat-system>
    <wakusei-flat-system time="2026-11-17T12:00:00Z" speed="0" layers="planets craft" spacing="true"></wakusei-flat-system>
  </body>
</html>
```

The first map is live, with the Tesla Roadster selected and the car's whole path drawn. The second is frozen at one moment, shows only the planets and craft, and uses true distances. In a bundled app, `import "@johnmorrisdotca/wakusei-planets/flat/system/define"` registers the tag. `@johnmorrisdotca/wakusei-planets/flat/system` is the pure module, with no DOM.

## Why it is a separate element

`<wakusei-flat>` maps a body's surface: longitude across, latitude down, the body's own picture wrapping around at the sides, and night shaded according to the Sun's position. The solar system map has no picture, wrapping or latitude, and positions on it are a radius and a direction in the plane of the ecliptic. Supporting it as `<wakusei-flat body="sun">` would have meant a second map inside the first one's 1,600 lines. Instead it is a separate element, `<wakusei-flat-system>`, built like `<wakusei-flat>` (the same clock, two canvases, and the same controls, events and keyboard handling) and named to match. Attributes and events that mean the same thing have the same names.

## The scale

The solar system is mostly empty: Neptune is 78 times as far from the Sun as Mercury is. The map therefore compresses distances logarithmically, using the same function as [the top-down plan](plan.md) (`planRadius`): a body is drawn `ln(1 + d / 0.1 au) / ln(1 + edge / 0.1 au)` of the way from the Sun to the edge. Every planet gets room, the inner ones more and the outer ones less, and they stay in order of distance. Directions are never changed. With the edge at 50 au, Earth is 39 per cent of the way out, Jupiter 64 and Neptune 92. The rings at 1, 5, 10, 30 and 100 au are labelled, and a line at the bottom says which scale is in use. On the compressed scale, trust the order and directions, not the gaps. `spacing="true"` shows real proportions, which crowds the inner planets into the middle. The "Squeezed scale" button toggles between them.

**The edge** is the smallest of 50, 100, 200, 500, 1,000 and 2,000 au that contains the planets, dwarf planets and craft shown (or set it with `extent`). With every layer on, it is 200 au, because Voyager 1 is about 140 au out in the plane of the map; with the craft off, it is 50. Comets and belt bodies beyond the edge are omitted, and orbit lines are clipped there.

## What it shows

- **The planets** (eight and Pluto), at positions from the package's own calculations (VSOP87B, and a fitted table for Pluto), each with its orbit line (`orbits="off"` hides the lines).
- **Dwarf planets and small bodies**: Ceres, Orcus, Haumea, Quaoar, Makemake, Gonggong, Eris, Sedna, the asteroids Vesta and Pallas and the centaurs Chiron and Pholus. Their positions come from their fitted tables where `/tables` is loaded, and otherwise from orbital elements at a single epoch, good for a few years either side of it.
- **The belts** (`belts` in `layers`): the main belt, the Hildas, the Jupiter Trojans, the Centaurs, and the classical, resonant and scattered Kuiper belt objects, drawn as point clouds in the colours used in [the belts guide](belts.md). They are the package's sample of 3,340 out of 1.5 million known objects, so the clouds show the shapes (the gap at Jupiter's orbit and the two Trojan swarms 60 degrees ahead of and behind it), not the true density. You can click a point. The elements, about 70 kB gzipped, are fetched when the layer is first turned on.
- **Comets**: the 34 in [the comets guide](comets.md), using two-body motion from JPL's elements, each with a short tail pointing away from the Sun, longest at perihelion. With `track`, or when a comet is selected, its orbit is drawn as far as the edge.
- **Spacecraft**: the 19 craft in [the spacecraft guide](spacecraft.md), including the Tesla Roadster (labelled with the car's name, with Starman at the wheel in its facts), drawn in red with a white outline. A craft appears only while its path covers the time shown (Cassini and Galileo ended long ago; the others start at launch). With `track`, or when a craft is selected, its whole path is drawn, dashed for the past and solid for the future. A craft whose position is a prediction (the car, following Horizons' prediction from 2018 observations, and any craft after its mission ended) is drawn as a ring, as the flat maps draw an approximate orbiter. The paths are fetched when the layer is first turned on.

## Attributes

| Attribute | What it does |
|---|---|
| `time` | `now`, an ISO date or milliseconds since 1970; live when left out |
| `speed` | 1 is real time, 0 stops, 86400 is a day per second, negative runs backwards |
| `paused` | stops the clock but keeps the speed; nothing is redrawn while paused |
| `selected` | the selected body's id: `earth`, `halley`, `roadster`, or a belt body's name |
| `center` | the body the map centres on and follows, or `sun` (the default); dragging releases it |
| `layers` | `planets dwarfs belts comets craft`, all by default, or `off` |
| `craft`, `comets`, `belts` | which ones: `all`, `off`, or ids with commas |
| `orbits` | `off` hides the orbit lines of the planets and dwarf planets |
| `track` | draws the whole path of the selected craft and the orbit of the selected comet, or of all those shown when none is selected |
| `spacing` | `squeezed` (the default) or `true` |
| `extent` | the distance at the edge, in au; automatic when left out |
| `names` | `off` hides the names, or give the maximum number to show |
| `dot-size`, `controls`, `lang` | the size of the dots; the buttons shown (`none`, or any of `centre zoom orbits track scale chips`); and `en` or `ja` (the page's language by default) |

`footprint`, `shade`, `home-lon` and `home-lat` apply only to surface maps and are ignored here. The element also has these properties:

- `selected`, `center`, `zoom`, `time`, `speed`, `paused`, `language`, `layers` and `extent`.
- `bodies`: what was drawn, with each body's kind, layer and distance.
- `stats`: draw count, map draw count, bodies and belt points drawn, drawing time and canvas sizes.

Its methods include `placeOf(id)` (a body's position on screen and in au), `auAt(x, y)` (the distance at a point in the element) and `pick(id)`.

## Shared behaviour with the flat maps

`time`, `speed`, `paused`, `selected`, `dot-size`, `controls`, `lang`, `track` and `names` have the same names and meanings as on `<wakusei-flat>`, and the events match:

- `wakusei-flat-pick`: `detail` is `{ kind, id, name, layer, belt, distanceAu, x, y, predicted, via }`. `kind` is `star`, `planet`, `dwarf-planet`, `asteroid`, `centaur`, `comet`, `spacecraft` or `belt`, and `via` is `hover`, `tap` or `key`. Tapping empty space sends `id: null`.
- `wakusei-flat-filter`: `{ layers }`.
- `wakusei-flat-view`: `{ center, x, y, zoom }`.
- `wakusei-timechange`: `{ time, running, paused }`.

A page can set the same attributes on whichever element is showing and use one listener. Drag to pan and pinch to zoom; the plus and minus buttons and keys zoom up to 8 times, as does the wheel with Control or Command held. The map is a single keyboard control: Tab to it, move from body to body, left to right, with the arrow keys, Page Up, Page Down, Home and End, press Enter to select and Escape to deselect. Each step is announced in a live region. The thousands of belt bodies can only be reached with a pointer; the belt chips are buttons.

```ts no-run
import "@johnmorrisdotca/wakusei-planets/flat/system/define";

const system = document.querySelector("wakusei-flat-system")!;
system.addEventListener("wakusei-flat-pick", (event) => {
  const { name, kind, distanceAu } = (event as CustomEvent).detail;
  if (name !== null) console.log(`${name}, a ${kind}, ${distanceAu.toFixed(2)} au from the Sun`);
});
system.center = "roadster";
```

## Time and drawing

The demo opens at the current time and advances one simulated day per second. At that speed the movement of the inner planets is visible in the whole-system view. Pause preserves the date and speed in the link. With reduced motion, the demo starts paused.

The map keeps the same clock as [the space view](space-view.md): it advances by the actual time elapsed between updates, not by a fixed step per frame. Every position is calculated for the exact moment of each draw. While the clock runs, the map redraws as often as needed for Mercury, the fastest planet shown, to move half a pixel (at most once per frame and at least once every 30 seconds). At ten days per second or more, each body gets a short streak, because the planets would otherwise appear to jump. Nothing is drawn, and no timer runs, while the clock is stopped or paused, the map is scrolled out of view or the tab is hidden. Canvases are limited to 6 million pixels and 4,096 per side. The disc, rings and orbit lines are redrawn only when the view, scale or layers change (the orbit lines also once per year of map time); moving objects are on a second canvas.

## Language

The interface is available in English and Japanese (`lang`), through `SYSTEM_WORDS` and `saySystem`. Planet, dwarf planet, comet and spacecraft names come from the package's own tables in the requested language. The ring labels read "1 au" in both languages: au is the IAU's symbol, and Japanese astronomy writes it the same way.

## Without a browser

```js
import { loadSpacecraft } from "@johnmorrisdotca/wakusei-planets/spacecraft";
import { squeezeAu, systemMarks } from "@johnmorrisdotca/wakusei-planets/flat/system";

// The flat solar system needs no browser: where the Tesla Roadster and the Earth are on the map for a date, and how far out the map squeezes each.
await loadSpacecraft("roadster");
const marks = systemMarks(Date.UTC(2026, 10, 17), { layers: ["planets", "craft"], craft: ["roadster"] });
const car = marks.find((mark) => mark.id === "roadster");
const earth = marks.find((mark) => mark.id === "earth");

console.log(`The Tesla Roadster is ${car.distanceAu.toFixed(2)} au from the Sun, the Earth ${earth.distanceAu.toFixed(2)} au`);
console.log(`With the edge at 50 au, the Earth is ${Math.round(squeezeAu(1, 0, 50, "squeezed").r * 100)} per cent of the way out, squeezed, and ${Math.round(squeezeAu(1, 0, 50, "true").r * 100)} per cent to scale`);
```

It prints:

```text
The Tesla Roadster is 1.39 au from the Sun, the Earth 0.99 au
With the edge at 50 au, the Earth is 39 per cent of the way out, squeezed, and 2 per cent to scale
```

`systemMarks` returns every object's position at a given time (load the craft with `loadSpacecraft` first), `systemBelts` positions the belt bodies, `systemOrbit`, `systemCometOrbit` and `craftPath` return the lines, and `projectSystem`, `unprojectSystem`, `zoomSystemAbout` and `clampSystemView` handle the view.

## What is exact and what is approximate

Planet positions are exact for the moment shown, without a correction for light travel time. The map is a view from above, so a body well above or below the ecliptic (Pluto, Sedna, or an out-of-plane comet or craft) is drawn at its projection onto the plane, and its in-plane distance sets its scale; the demo's info card gives the three-dimensional distance. Comets follow two-body motion from elements at one epoch and are good within a year of it ([the comets guide](comets.md) says how good). The belts are a sample, also using two-body motion. The Tesla Roadster's position is a prediction, and it drifts further from the real car as the years pass since the 2018 observations.
