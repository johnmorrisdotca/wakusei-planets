---
title: The top-down plan
section: how-to
order: 21
description: A small top-down plan of the solar system, or of a planet's moons seen from above its pole, with one body marked, for any date. It is SVG without WebGL, light enough for an inset, with distances to scale or compressed logarithmically.
---

`<wakusei-plan>` is a top-down map showing where the planets are around the Sun, or where one planet's moons are around it, with the body you are looking at marked. It works as a "where am I" inset beside a 3D view. It is SVG, with no WebGL or three.js, designed to be readable at 200 to 280 pixels across. Positions come from the package's own models (the same as [the space view](space-view.md)) for the time you give.

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>The solar system and Jupiter's moons from above, from jsDelivr</title>
    <script type="module" src="https://cdn.jsdelivr.net/npm/@johnmorrisdotca/wakusei-planets/plan/element/+esm"></script>
  </head>
  <body>
    <wakusei-plan mark="mars" time="2026-11-11T12:00Z" size="240"></wakusei-plan>
    <wakusei-plan system="jupiter" mark="io" time="2026-11-11T12:00Z" size="240"></wakusei-plan>
  </body>
</html>
```

The first plan is the solar system seen from above the ecliptic's north pole, with Mars marked. The second is Jupiter's moons seen from above Jupiter's north pole, with Io marked.

## The two plans

**The solar system** (`system="sun"`, the default). The Sun is in the middle, and the eight planets and Pluto orbit it anticlockwise, as seen from above the ecliptic's north pole. Each planet is a dot at its position for `time`, with its orbit drawn as a line. The body named in `mark` gets a ring, a bold name and an accent-coloured orbit. A body outside these nine is added when you mark it: a dwarf planet (Ceres, Eris, Sedna), a minor body (Halley's comet, Chiron) or a spacecraft from [`/spacecraft`](spacecraft.md) such as `voyager1`. Marking a moon marks its planet, so a page that follows the body in a 3D view can pass the same id to both.

**Several marked bodies.** `marks` (an attribute with ids separated by commas or spaces, or the list property `plan.marks`) marks more bodies in addition to `mark`, each with a ring and a name, for example your favourite spacecraft. A craft's path is fetched the first time it is marked, and an unknown id marks nothing. The screen-reader label names every marked body ("The solar system from above, Voyager 1, Voyager 2 marked"). `planAt(time, { mark, marks, extras })` takes the same list, and `plan.marks` reports what was marked, with `mark` first. This applies to the solar system plan only; a moon system has a single mark.

**One planet's moons** (`system="jupiter"`, or any planet or dwarf planet with moons: `earth`, `mars`, `jupiter`, `saturn`, `uranus`, `neptune`, `pluto`, `orcus`, `haumea`, `eris`). The planet is in the middle with its moons around it, seen from above the planet's north pole (the IAU pole), so you see the direction each moon orbits about that pole. The moons of the Earth, Mars, Jupiter and Saturn orbit anticlockwise. Uranus spins backwards relative to its IAU north pole (its axis is tilted 98 degrees), and its moons orbit in the direction it spins, so they appear clockwise here. So does Triton, which orbits against Neptune's spin, as do Orcus's Vanth and Haumea's two moons. A test checks the orbit direction of every moon. `mark` can be a moon or the planet; a moon of another planet marks nothing.

## Attributes

| Attribute | What it does |
|---|---|
| `system` | `sun` (the default), or a planet or dwarf planet with moons |
| `mark` | the body the plan is about, in any case: `mars`, `ceres`, `halley`, `io`, `voyager1` |
| `time` | an ISO date or milliseconds since 1970 (a bare number is always milliseconds: `2026` is two seconds into 1970, not a year). If omitted or `now`, the plan uses the time it is first drawn and does not advance: set `time` again to move it |
| `spacing` | `squeezed` (the default) or `true` |
| `names` | `off` hides every name but the marked body's |
| `lang` | `en`, `ja` or `fr`; the page's `lang` when left out |
| `size` | pixels across, 240 by default (`--wakusei-size` does the same) |
| `theme` | `light` or `dark`; the page's colour scheme when left out |

The element also has a `time` property (a number or `"now"`), a `plan` property (the plan last drawn: its dots, orbits and extent) and a `draws` count.

## Squeezed and to scale

The solar system is mostly empty: Neptune is 78 times as far from the Sun as Mercury is. To scale at 240 pixels, Mercury, Venus, the Earth and Mars would all be within 4 pixels of the Sun. The plan therefore offers two spacings, and the line at the bottom says which one is in use.

- **Squeezed (the default).** Bodies are placed by the logarithm of their distance: `ln(1 + d / inner) / ln(1 + edge / inner)`, where `inner` is 0.1 au in the solar system and one planet radius in a moon system. Every planet gets room, the inner ones more and the outer ones less, and they stay in order of distance. Orbit lines are compressed the same way (each point moves along its line from the centre), so an orbit appears as a distorted ellipse rather than being replaced by a circle. Distances are not proportional: trust the order and directions, not the gaps.
- **To scale** (`spacing="true"`). A body is placed at its distance divided by the distance at the edge. The gaps are true, and the inner planets crowd the middle.

The position of each planet on a plan with its edge at 50 au, as a fraction of the way from the centre to the edge:

| Body | Distance (au) | Squeezed | To scale |
|---|---|---|---|
| Mercury | 0.39 | 25 per cent | 0.8 per cent |
| Venus | 0.72 | 34 per cent | 1.4 per cent |
| Earth | 1.00 | 39 per cent | 2.0 per cent |
| Mars | 1.52 | 45 per cent | 3.0 per cent |
| Jupiter | 5.20 | 64 per cent | 10 per cent |
| Saturn | 9.54 | 73 per cent | 19 per cent |
| Uranus | 19.2 | 85 per cent | 38 per cent |
| Neptune | 30.1 | 92 per cent | 60 per cent |
| Pluto (mean) | 39.5 | 96 per cent | 79 per cent |

**The edge.** In the solar system, the edge is the smallest of 50, 100, 200, 500, 1,000 and 2,000 au that contains every dot: 50 au for the eight planets and Pluto, 100 for Sedna or Eris, 200 for Voyager 1. It changes only in these steps, so the planets stay put as you mark one body after another. A body beyond 2,000 au is drawn on the edge, and orbits that go past the edge are clipped. In a moon system, the edge is 8 per cent beyond the furthest point of the furthest moon's orbit, so Jupiter's plan reaches 28.7 Jupiter radii and Neptune's 421 (that is how far Nereid goes).

## Redrawing only on changes

The element has no timer or animation. It draws once when it first has a size and is in view, and again when `system`, `mark`, `time`, `spacing`, `names`, `lang`, `size` or `theme` changes, or the page's `lang` changes if the element has none of its own. Setting an attribute to its current value does nothing, and several changes made at once cause one redraw. While the element is out of view (scrolled away or in a background tab), it does not draw; the latest state is drawn when it becomes visible. A page that animates time can set `time` as often as it likes: each update costs one small SVG (about 15 kB of text) plus about a millisecond to position the bodies. Orbit lines are recalculated once per year of plan time in the solar system and once per week for moons (a difference of under a pixel) and then cached, so stepping the clock day by day does not recompute them.

## Clicking a dot

Clicking a dot fires `wakusei-plan-pick` on the element, with `detail: { id, kind }` (`kind` is `planet`, `moon`, `dwarf-planet`, `comet`, `star` for the Sun, and so on). The plan does not change its own mark; your page decides whether to set `mark`. Each dot is a button labelled with the body's name for screen readers. It can be reached with Tab and pressed with Enter or Space, and keeps focus when the plan redraws.

```ts no-run
import type { WakuseiPlan } from "@johnmorrisdotca/wakusei-planets/plan/element";

const plan = document.querySelector<WakuseiPlan>("wakusei-plan")!;
plan.addEventListener("wakusei-plan-pick", (event) => plan.setAttribute("mark", (event as CustomEvent<{ id: string }>).detail.id));
```

## Light, dark and language

The colours follow the page's `color-scheme`, which is how the family's theme switch works, so a page with `data-theme="dark"` gets the dark plan without extra code. `theme="light"` or `theme="dark"` on the element forces one. The plan has its own background (`--wakusei-plan-bg`), so it looks the same on a light page, a dark page or a coloured panel. Set `--wakusei-plan-ink`, `-muted`, `-line`, `-sun`, `-dot` or `-mark` to use your own colours. Body names, the scale line and the screen-reader label are in English or Japanese.

Names are placed so that none overlap. The marked body's name has priority, followed by the Sun, planets, dwarf planets and the rest; a name that would cover a higher-priority one is omitted. With `names="off"`, only the marked body is named.

## What is exact and what is approximate

Each dot is at the package's own position for the moment (VSOP87B for the planets, a fitted table for Pluto, the moon theories for moons; see [accuracy](accuracy.md)), without a correction for light travel time. Other dwarf planets and minor bodies (Ceres, Eris, Sedna, Halley, Chiron) use osculating elements from one epoch, good for a few years either side, unless their fitted tables are loaded. `<wakusei-plan>` loads a body's table when it is first marked; for `planAt`, import `@johnmorrisdotca/wakusei-planets/tables` (or `/tables/ceres`, `/tables/dwarfs`, `/tables/minor`) yourself. Each spacecraft's path is fetched once, when the craft is first marked. A dot focused with the keyboard shows a focus ring, and each dot's target is 24 pixels across. All dots are the same size, so they say nothing about the size of a body. The plan is a flat view from above, so a body well above or below the ecliptic (Pluto, Sedna, a spacecraft) is drawn at its projection onto the plane, and its distance is the distance within that plane. A spacecraft is drawn only while the time is within the record of its path.

## Without a browser

The pure module is `@johnmorrisdotca/wakusei-planets/plan`: `planAt` computes the plan, `planSvg` renders it as SVG text (for a README, a server or printing), `planText` and `planName` provide the words, and `planRadius` and `planSunExtent` handle spacing. It runs in Node and anywhere else.

```js
import { planAt, planSvg } from "@johnmorrisdotca/wakusei-planets/plan";

// The plan needs no browser: where Mars and Io are on the drawing for a date, and the drawing itself as SVG text.
const time = Date.UTC(2026, 10, 11);
const sky = planAt(time, { mark: "mars" });
const mars = sky.dots.find((dot) => dot.id === "mars");
const io = planAt(time, { system: "jupiter", mark: "io", spacing: "true" }).dots.find((dot) => dot.id === "io");

console.log(`Mars: ${mars.distance.toFixed(2)} au from the Sun, ${Math.round(Math.hypot(mars.x, mars.y) * 100)} per cent of the way to the edge (${sky.extent} au)`);
console.log(`Io: ${io.distance.toFixed(1)} Jupiter radii from Jupiter's centre`);
console.log(`The SVG is ${planSvg(sky, { size: 240 }).startsWith("<svg") ? "an <svg>" : "not an SVG"}`);
```

It prints:

```text
Mars: 1.60 au from the Sun, 46 per cent of the way to the edge (50 au)
Io: 5.9 Jupiter radii from Jupiter's centre
The SVG is an <svg>
```
