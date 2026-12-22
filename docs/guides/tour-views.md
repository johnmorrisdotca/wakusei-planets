---
title: Plans, maps and views
section: explanation
order: 15
description: The top-down plan, the moon pages, flat maps, the flat solar system, the portrait builder, nearby bodies, the space view and the code builder.
---

[日本語](ja/tour-views.md)

## The top-down plan

`<wakusei-plan mark="mars">` is a small map of the solar system from above, or (`system="jupiter" mark="io"`) of one planet's moons from above its pole, with the body you are looking at marked. It is SVG with no WebGL, made to be read at 200 to 280 pixels, so it fits an inset beside a 3D view. Distances are squeezed with a logarithm so Mercury and Neptune both show, or to scale with `spacing="true"`. It draws only when its time, mark or another attribute changes, never on a timer. The pure side needs no browser; [the guide](plan.md) has the attributes and both spacings:

```ts
import { planAt } from "@johnmorrisdotca/wakusei-planets/plan";

const io = planAt(Date.UTC(2026, 10, 11), { system: "jupiter", mark: "io", spacing: "true" }).dots.find((dot) => dot.id === "io");
console.log(io?.distance.toFixed(1), "Jupiter radii from Jupiter");
```

## The moon pages of the giant planets

`<wakusei-moon-pages planet="saturn">` is one giant planet's moons in four tabs: every orbit of `/moon-catalogue` drawn from above, at an angle or from the side with the prograde and retrograde ones in two colours, `<wakusei-plan>` and a portrait, a card for each moon drawn in full, and every moon in a table that sorts. Its numbers are worked out from the package's data when it is drawn, and its 3D parts load only when their tab opens. It never writes the page's address: a choice is reflected on its attributes (`tab`, `view`, `reach`, `colour`, `sort`, `order`) and sent as `wakusei-moon-pages-change`, for the page to keep. The demo's [Jupiter](https://johnmorrisdotca.github.io/wakusei-planets/jupiter.html), [Saturn](https://johnmorrisdotca.github.io/wakusei-planets/saturn.html), Uranus and Neptune pages are this element. The numbers alone need no browser:

```ts
import { moonPage } from "@johnmorrisdotca/wakusei-planets/moon-pages";

const saturn = moonPage("saturn");
console.log(saturn.counts.total, "moons,", saturn.counts.retrograde, "going against Saturn's spin");
```

## Flat maps of any planet or moon

`<wakusei-flat body="mars">` is any of the 28 planets, dwarf planets and moons the package has a picture of on a flat map (`body="moon"`, `"jupiter"`, `"titan"`, `"pluto"` and the rest): in two looks, `look="photo"` (the body's own painted picture, the default) and `look="map"` (a line map drawn from the same picture: dark tones, a line where one meets the next, a grid with its degrees, the named features), with an optional Map / Photo control (`controls="centre look zoom key"`). It shows day and night for the time shown with the sunrise and sunset line and the Sun's mark, the landing, rover and crash sites and named features where the package has them, a key under the map and the picture's credit in one small line. Round the Moon and Mars it draws the spacecraft in orbit as dots that move over it with their coverage circles and ground tracks, and for any body a page can add marks of its own (`setMarks`). It is a canvas with no WebGL, takes `time`, `speed` and `paused`, sends `wakusei-flat-pick` when an orbiter, a mark or a place is pressed, works by keyboard and touch, and has the same attributes, key and events as chikyu-earth's `<chikyu-flat>`, so one control can swap the Earth, the Moon and Mars. It draws five lunar orbiters (LRO, Chandrayaan-2, Danuri, ARTEMIS P1 and P2) and six Martian ones (MRO, Odyssey, MAVEN, Mars Express, TGO and Hope); CAPSTONE and Tianwen-1 have no public path and are not drawn.

The [surface maps guide](surface-maps.md) lists the image sources, photographed coverage and reconstructed areas for each mapped body.

```ts
import { flatOrbiter } from "@johnmorrisdotca/wakusei-planets/flat";

const lro = flatOrbiter("lro", Date.UTC(2026, 10, 12));
console.log(lro?.altitudeKm.toFixed(0), "km up");
```

## The flat solar system

`<wakusei-flat-system>` is the solar system from above on a flat map: the Sun, the planets on their orbits at the time shown, the dwarf planets, the asteroid and Kuiper belts as clouds of points, 34 comets and the spacecraft with their whole paths, the Tesla Roadster among them. Distances are squeezed by the plan's logarithm so Mercury and Neptune both show, or true with `spacing="true"`. It is a canvas with no WebGL, takes `time`, `speed` and `paused`, sends `wakusei-flat-pick`, works by keyboard and touch, and has the attributes and events of `<wakusei-flat>`. [The flat solar system](flat-system.md) has the attributes.

```ts
import { loadSpacecraft } from "@johnmorrisdotca/wakusei-planets/spacecraft";
import { systemMarks } from "@johnmorrisdotca/wakusei-planets/flat/system";

await loadSpacecraft("roadster");
const car = systemMarks(Date.UTC(2026, 10, 17), { layers: ["craft"], craft: ["roadster"] }).find((mark) => mark.id === "roadster");
console.log(car?.distanceAu.toFixed(2), "au from the Sun");
```

## The portrait builder

[The portrait builder](https://johnmorrisdotca.github.io/wakusei-planets/portrait.html) puts any bodies in one picture: drag them, size them, turn them, order them front to back, arrange them in a row, an arc, a grid or at true orbit distance (true or readable sizes, a planet's moons round it in orbit order), light them from one direction, and take the code, a PNG or an SVG. The scene is kept in the address, and every body is drawn in one WebGL scene, so the page holds one WebGL context. [The portrait builder](portrait-builder.md) is its guide.

Choose **Stars** on the **Bodies** tab to draw a star from its temperature and radius. Add the Sun and choose **True scale** to compare their sizes. `addStar` adds the same kind of item in code.

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@johnmorrisdotca/wakusei-planets/portrait/+esm"></script>
<script type="module" src="https://cdn.jsdelivr.net/npm/@johnmorrisdotca/wakusei-planets/all/+esm"></script>

<wakusei-portrait scene="look:painted~jupiter_0_0_0.3_0~io_0_0_0.1_0"></wakusei-portrait>
```

## What is nearby, and when bodies come close

`/nearest` answers "what is next to this?" for the Sun, the planets, the dwarf planets and the moons. `nearest` and `within` list the bodies closest to one on a date, by the angle between them in the sky (of the Earth, a place on it or another body) or by the distance between them in space. `closestApproach` and `conjunctions` search a span of time: coarse steps, then each minimum narrowed to about a second. `distance` and `distanceRange` give two bodies' distance on a date and how near and far they get over a span (Earth and Mars: 0.373 to 2.676 au from 1900 to 2100, the guide has every planet pair). Every result carries the accuracy the theories are held to; against JPL Horizons the great conjunction of 2020 is within 270 s and 0.3 arc-seconds, and the Moon's approaches to the planets within 8 s and 1.5 arc-seconds. [The guide](nearest.md) has the options and the numbers.

```ts
import { closestApproach, distanceRange, nearest } from "@johnmorrisdotca/wakusei-planets/nearest";

const planets = nearest("moon", { kind: "planet", count: 2, date: Date.UTC(2026, 11, 27, 16) });
console.log(planets.map((row) => `${row.id} ${row.angle.toFixed(2)} degrees`).join(", "));

const great = closestApproach("jupiter", "saturn", { from: Date.UTC(2020, 11, 1), to: Date.UTC(2021, 0, 1) });
console.log(great.time.toISOString(), great.angle?.toFixed(2), "degrees");

const mars = distanceRange("earth", "mars", { from: Date.UTC(1900, 0, 1), to: Date.UTC(2100, 0, 1) });
console.log(mars.min.distanceAu.toFixed(2), "to", mars.max.distanceAu.toFixed(2), "au");
```

## The space view

[The space view](https://johnmorrisdotca.github.io/wakusei-planets/space.html) puts the Earth, the Moon, the Sun and the planets in their places for any date and time, in one WebGL context: the Moon's phase and the Earth's day side come out of the real Sun's light. Zoom from the Earth out to the whole solar system, at true distances (how it opens) or in a compressed scale (every direction real, the distances squeezed), and run time forwards or backwards. Positions come from this package's own models.

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@johnmorrisdotca/wakusei-planets/space/element/+esm"></script>

<wakusei-space time="2026-11-02T14:00Z" speed="0"></wakusei-space>
```

```ts
import { frameAt } from "@johnmorrisdotca/wakusei-planets/space";

const frame = frameAt(Date.UTC(2026, 10, 2, 14));
console.log(Math.hypot(...frame.sun).toFixed(3), "au to the Sun");
```

## The code builder

[The code builder](https://johnmorrisdotca.github.io/wakusei-planets/builder.html) is one screen: choose which planet's system, the body, the look, the size, the sky and the turning, then pick how your page is made and copy the code. It is the family's embed panel with those choices inside it, built from `embedCode`, so it writes what the package writes. [Put it in your page](put-it-in-your-page.md) is its guide.
