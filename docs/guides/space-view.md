---
title: The space view
section: how-to
order: 16
description: The Earth, Moon, Sun and planets where they are on any date, with the Moon's phase and the Earth's day side lit by the real Sun. Two scales, time forwards and backwards, and zoom from the Earth out to the whole solar system.
---

`@johnmorrisdotca/wakusei-planets/space/element` registers `<wakusei-space>`. It draws the Earth, the Moon, the Sun, the seven other planets, five recognized dwarf planets, four dwarf planet candidates and eight minor bodies (Bennu, Eros, Vesta, Pallas, Chiron, Pholus, Halley's comet and Arrokoth) where they are at a given date and time. Each planet has every moon the package knows about around it. The view is drawn with three.js through the page's one shared WebGL context.

The Moon's phase and the Earth's day side come from the lighting itself, not from a table. You can zoom from the Earth out to the whole solar system and back, and run time forwards or backwards.

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>The Earth, the Moon and the planets on 2 November 2026</title>
    <script type="module" src="https://cdn.jsdelivr.net/npm/@johnmorrisdotca/wakusei-planets/space/element/+esm"></script>
  </head>
  <body>
    <wakusei-space time="2026-11-02T14:00Z" speed="0" look="realistic" style="width: 420px"></wakusei-space>
  </body>
</html>
```

The element needs `three` (an optional peer dependency). The surface maps come from jsDelivr, or from the folder named by `texture-base`.

In this view, every body that has a surface map is drawn from it in both looks (`look="realistic"` and `look="painted"`), including the Moon and Mars, and finer map tiles are loaded when the camera is close. A body with no map (Phobos, Deimos, the moons of Uranus) is shaded from its data. You get the same result in your own three.js scene with `mapped: true` in the painter's context. The package's own painter draws everything ([in your own three.js scene](in-your-own-scene.md)), so the looks match those of `<wakusei-body>`.

## Where the positions come from

All positions come from the package's own models: the Sun and the planets from the VSOP87B series, Pluto from a table fitted to JPL Horizons, and the Moon from ELP2000. They are geometric positions in J2000 equatorial axes. The space view does not apply aberration or nutation, which would move a body by about 20 arc-seconds, far less than a pixel at this scale. The pure functions are in `@johnmorrisdotca/wakusei-planets/space` and can be imported on a server:

```ts
import { frameAt, placeAround, placeSun } from "@johnmorrisdotca/wakusei-planets/space";

const frame = frameAt(Date.UTC(2026, 10, 2, 14));
const sun = placeSun("compressed", frame.sun);
const [x, y, z] = placeAround("compressed", sun, [frame.planets.mars[0] - frame.sun[0], frame.planets.mars[1] - frame.sun[1], frame.planets.mars[2] - frame.sun[2]]);
console.log(Math.hypot(x - sun[0], y - sun[1], z - sun[2]).toFixed(0));
```

`frameAt(ms)` returns the positions of the Sun, the Moon and the planets from the Earth's centre, in astronomical units. Compared with astronomy-engine (a development-only dependency used as a reference in tests), the Sun and the Moon agree to within a hundredth of a degree and the planets to within a few hundredths. `createTrack(stepMs)` interpolates between two computed frames, so drawing at one day per second costs about two position lookups a second, not one per frame.

## The two scales

Space is mostly empty, so a picture at true scale is mostly black, with the bodies as tiny dots. The element offers two scales, chosen with the `scale` attribute, and starts with true distances (`true`):

| `scale` | Distances | Sizes |
|---|---|---|
| `true` (default) | Real distances and sizes, with the Earth's equatorial radius as the unit | Real. The planets are tiny dots and the Sun is a dot with a glow. A body whose disc has a radius under 4 CSS pixels gets a ring as well as its name, so that no planet is lost |
| `compressed` | Directions are real; distances are squeezed. The details are below the table | The Sun is 5 Earth radii, the Moon 0.273 (its true size relative to the Earth, about a quarter) and the planets 0.4 to 1.8, which is larger than life |

In the compressed scale:

- The Moon is drawn 3.5 Earth radii away (the real distance is 60) and the Sun 70 (really 23,500).
- Each planet is drawn in its real direction from the Sun, at 70 radii times its distance in astronomical units to the power 0.45. The Earth's orbit is therefore at 70 and Neptune's at about 320, although Neptune is really 30 times as far out.
- The Sun, the bodies and their orbit lines all use the same mapping (`placeBodies`, `orbitLine`), so every body, including the Earth, lies on its own orbit line.
- A planet's moons are drawn closer when their real distance would cross the next planet's orbit (`moonDistance`). The farthest moon is placed a third of the way across the gap, the others keep their order, and none is closer than 1.5 radii or inside the planet's rings. A camera at a moon is therefore never in the ring plane.

The view always shows which scale is in use: "True distances" or "Distances squeezed to fit". `lang="ja"` gives the Japanese text, `space.scaleNames = { true: "..." }` sets your own, and `::part(scale)` styles the line. To start in the compressed scale, set `scale="compressed"`.

In the compressed scale, `moon-size` (also `space.moonSize`; 2 by default, from 1 to 8) sets how many times larger than life the moons are drawn, where 1 is the real size. True distances ignore it. All the moons of one planet get the same factor, so their relative sizes stay correct. The factor is reduced when a moon would be drawn larger than a quarter of its planet, would overlap the planet or its rings, or would reach the next moon's orbit, and `stats.moonSize` reports this (`clamped`). The drawn size is also what is used to pick a moon, to decide when to write its name on it (at a radius of 24 pixels) and to decide whether one body hides another.

`stats.pictures.pending` is the number of surface maps still being fetched. When a sharper map arrives, the view draws one more frame, so a test of a view at rest should wait for this to reach 0. `space.placeOf(id)` returns the body's current position on the screen: its centre and radius in CSS pixels within the element.

## Time

The space and body demos start at the present time and run at one simulated hour per second, the first speed at which the rotation in the opening view is obvious. Full-screen space also has Play and Pause buttons. A date on its own starts paused, and pausing keeps the displayed time in the link.

`time` is an ISO date (`2026-11-02T14:00Z`) or `now`. `speed` is the number of simulated seconds per second: `1` is real time, `0` is paused, `3600` is an hour per second, `86400` is a day per second, and a negative number runs backwards. Setting `time` points the camera at the same place on the ground again. The Earth turns at its real rate, the Moon keeps its near side towards the Earth, and each planet is lit from the Sun, so Venus shows a crescent and the Moon its quarters.

`light="lit"` lights every body from the camera's side, as if by daylight (the Sun is still its own light source), so that a view of a night side is never completely black. The bodies stay where they are.

## Camera move

On the first visit to the space demo or its full-screen view, the camera circles the Earth for up to a minute. The distance stays fixed. The stars and the line between day and night sweep past. The clock keeps its own pace, so you can also watch the far side come into view with time paused.

Choose **Camera move** on the view controls to turn around the body in the middle. The angle setting moves at six degrees a second at the usual pace. Tap, drag, pinch, use the wheel or press a key to stop. Hiding the tab also stops the turn. Choose **Camera move** again to start from where you stopped.

Links with a saved view or date skip the opening turn. With reduced motion, the camera stays still.

## Nearby bodies and close approaches

The [space demo](https://johnmorrisdotca.github.io/wakusei-planets/space.html) has two tabs below the view. **Nearby** lists the five bodies closest to a body you choose, on the displayed date. Distances in space are measured from centre to centre, in kilometres. Angles in the Earth's sky are measured in degrees as seen from the Earth's centre.

**Next close approaches** lists up to five events in the next 90 days in which two planets, or the Sun and a planet, come within five degrees of each other in the Earth's sky. Choose a result to highlight the two bodies in the view. Choosing a dated event also sets the demo's clock to that moment and pauses it.

To emphasize the names, rings and edge arrows of particular bodies, set `space.highlightedBodies`. Set it to an empty array to return to normal. The `/nearest` entry point does the calculations: see [Finding nearby bodies and close approaches](nearest.md).

## Zooming, looking at a body and names

The element handles dragging, pinching, Ctrl with the mouse wheel and the keyboard itself (see [zoom and pan](zoom-and-pan.md)). Zoom ranges from a millionth, with the camera far enough out to see the whole solar system, to 3.6x.

The camera is `4.1 / zoom` radii from the body it looks at. At zoom 1 the whole body is visible with a margin, filling about 80% of the view's shorter side whatever the view's shape. The upper limit of 3.6 is where the finest map tiles run out of detail. The camera also stays at least 1.05 radii from the centre, so nothing changes past a zoom of about 3.9. The finest tiles (for the Earth, and for Mars and the Moon in the `painted` look: see [close zoom](close-zoom.md)) are fetched only when the camera is that close, and only for the part in view.

For buttons, add `<kazoku-view-controls for="space">`, which reads the same zoom range. `zoom-min` and `zoom-max` on either element change the range, and `controls="none"` turns off the element's own mouse, touch and keyboard handling.

`space.zoomFor(name)` returns the zoom that shows part of the sky at the current scale and time. The names are `"moon"`, `"sun"`, `"inner"`, `"solar-system"`, `"earth"` and `"jupiter-moons"`, in any case. An unknown name returns 1, which shows the whole of the current body. Apply the value with `space.controller.set({ zoom })`, or with the control bar, `controls.controller.set({ zoom }, true, "jump")`.

`space.setView(detail)` takes the detail from the controls and turns the camera around the body. `roll` turns the picture clockwise about the line of sight, and `panX` and `panY` move everything by exactly that many CSS pixels (positive is right and down), at any depth. The camera's direction is fixed relative to the stars, so the Earth turns beneath it as time runs.

`space.body = "jupiter"` points the camera at a body. It accepts any body in the view, in any case, in English or Japanese: `earth`, `sun`, `moon`, `mercury` to `neptune`, `pluto`, or a planet's moon such as `titan`. Unknown names are ignored. The name beside each body is a button (Tab, Enter). Clicking or tapping a body without dragging fires `wakusei-body-click` (from the keyboard, `wakusei-body-focus`) with `{ id, name, kind, host, radiusKm, distanceKm }`, and `space.bodyInfo(id)` returns the same data. Change the names with `space.bodyNames = { mars: "火星" }` or `lang="ja"`.

`space.pathOf(id, from, to, options)` returns a body's path across the screen over a period of time. It returns `steps` + 1 points (`steps` is 96 by default, from 1 to 512) from `from` to `to`, each `{ ms, x, y, behind }`, with `x` and `y` in CSS pixels within the element, as `placeOf` returns them. The points use the current scale and camera, so a page can draw a track that lines up with the picture (the demo's Path row draws dots for the days before and after the current time). `behind` is true, and no position is given, when the body is behind the camera at that moment.

`options.about` names the body that the path is relative to: each point is the body's offset from that body at that moment, added to that body's current position. A moon's default is its planet, so two weeks of the Moon's path is an arc around the Earth (about 190 degrees), however far the Earth moves in that time. `about: null` gives the body's own path through space.

The method works for the Sun, the planets, the Moon, the other major bodies and the planets' moons. It returns an empty list for any other name, or before the first draw. The path is computed from the last draw when you call it and is not stored, so call it again when the camera turns or moves.

When a body passes behind a nearer one (that is, its position is inside the nearer body's disc, which `placeOf(id).behind` reports), its name and ring fade out, and they fade back in as it reappears. The disc used is the drawn one, with radius `placeOf(id).r`, and the nearer body's own name always stays. The Oort cloud's label and the markers of places on a hidden body behave the same way.

With `covered="arrow"` (or `space.covered`), a small arrow appears just outside the disc, on the side nearest the hidden body and pointing towards it. Beside it is the name of the highest-ranked hidden body (in the order given below) and a count of the others (`Uranus +4`). The first press on the arrow selects that body and the second goes to it. `covered="name"` draws the names over the disc, as version 0.57 and earlier did.

A page that draws its own label over the view (a belt's name on the belt, for example) can call `space.coveredAt(point)`, with the point in scene coordinates as `stats.camera` uses them. It returns the body whose disc hides the point, or `null`, and the page can fade its label accordingly. The calculations are `coveredBy`, `coverOf` and `coverArrows` from `/space`.

Names of bodies outside the central system are dimmed. The central system is the body you are looking at, the body it orbits and its moons. Everything outside it (names, dots, rings and arrows) is drawn at half strength, so that it can still be read while the central system stands out. `far-opacity` (0 to 1; also `space.farOpacity` or the CSS property `--wakusei-far-opacity`) sets the strength, and `1` draws all names alike. When the Sun is in the centre, the Sun and the eight planets are at full strength, and the moons and dwarf planets are dimmed.

Hovering over a body or its name, holding a finger on it or focusing its name with Tab highlights that body's system and dims the rest (the Sun on its own counts as a system). `wakusei-body-hover` fires with the same detail as `wakusei-body-click`, plus `system: { host, moons }`. `wakusei-body-hover-end` (`{ id }`) fires when the pointer leaves, the finger lifts or the element is removed from the page. A page can use these to show a second info card beside the one for the central body. `space.hovered` returns the hovered body, and `systemOf(id)` from `/space` returns any body's system. None of this redraws the 3D picture.

Names never overlap. When two name boxes would cross, the less important name is hidden, along with its ring. The order of importance is the body you are looking at, the Sun, the planets, then the Moon, and between two of equal rank the one that is larger on screen. A moon's name gives way to its planet's and a planet's to the Sun's; zooming in brings the hidden names back. `chooseLabels(boxes)` from `@johnmorrisdotca/wakusei-planets/space` applies the same rule to plain boxes.

A name is kept inside the view. If it would run past the right edge, it moves to the left of its dot (and the dot follows the text). If it fits on neither side, or would go past the top or bottom, it is held just inside the edge. A body whose dot is outside the view keeps its name where it is. `nameSpot(dot, size, frame)` from `/space` does this calculation on plain numbers.

A planet's inner moons appear once the planet is a few pixels across, at the positions given by the package's moon models (`zoomFor("jupiter-moons")` shows Jupiter's). The orbits of the Earth and the planets around the Sun, and the Moon's around the Earth, are drawn unless `orbits="off"`. The lines use the same mapping as the bodies, so each body lies on its own line in both scales. `stats.orbits` lists the lines drawn and how far each body is from its line, as a fraction of the line's radius (under 0.01 for a body on its line). The Moon's line covers one sidereal month starting at the Moon's position and is recomputed every few simulated days; `moonOrbit(ms)` returns its points.

`body-label="painted"` also writes each body's name on the globe itself, turning with it, in the page's language. See [A name on the body](name-on-the-body.md) for the styles, the number of names, their positions and the font. A body that is too small on screen has none. While a body shows a painted name, its floating name and dot fade out to make room for others; they fade back when the body is small again. `labels-always` keeps both.

**Spacecraft names give way to body names.** With `spacecraft` on, each craft's name is written beside its dot, like a body's. A planet's, dwarf planet's or moon's name always takes priority over a craft's. When two craft names collide, the chosen craft wins, then a favourite (`space.favourites`, a list of craft ids), then the one nearer the body in view. Before a craft's name is hidden, it is tried to the left of, above and below its dot; the dot itself always stays.

`space.keepOut` is a list of rectangles where no name is written, not even a body's: `[{ x, y, w, h }]`, in CSS pixels within the element. Use it for your page's toolbar, notices and overlays. `space.labelShort` (`{ juice: { en: "JUICE", ja: "ジュース" }, webb: "Webb" }`) sets short labels for craft, per language. Cards, click events and screen readers still use the full name. The package has no short names of its own, so supply your own table. The layout functions are `placeLabels` and `chooseLabels` from `/space`, which take the boxes, their ranks, alternative positions and the rectangles.

## Whole-body and close-up framing

`space.framingFor(id, "whole" | "close", options)` calculates the zoom needed to frame a body. If the camera is currently beside that moon, it uses that viewpoint. For any other body, it centres the camera on the body, looking in the same direction as the last draw, so a page can choose the arrival zoom before travelling. The body's diameter is measured against the shorter side of the picture. `"whole"` fills two thirds of it by default, including Saturn's rings. `"close"` uses 1.8 by default and measures the globe alone. Set `share` for a different proportion, or pass `zoom` to see the result of a particular zoom.

The result has the proposed `zoom`, the resulting `share`, `clamped` (set when the camera cannot reach the requested framing) and the predicted positions of the body and its companion, in CSS pixels with no panning. Pass `companion: "sun"` to see where the Sun would be. Beside a moon, the default companion is its planet. A companion in front of the camera but off screen can have coordinates beyond the edges; one behind the camera has a null position.

```ts no-run
import type { WakuseiSpace } from "@johnmorrisdotca/wakusei-planets/space/element";

const space = document.querySelector<WakuseiSpace>("wakusei-space")!;
const whole = space.framingFor(space.body, "whole", { companion: "sun" });
if (whole) space.controller?.set({ zoom: whole.zoom, panX: 0, panY: 0 });
```

The method reads the last completed draw and does not change the live view. It returns `null` before the first draw, while the camera is gliding, for a region or along-orbit camera, and for an unknown or filtered-out body. `zoomFor("solar-system")` and the other presets still work as before.

## Bodies outside the view

`space.sight()` reports where each body was at the last draw, as a list of `{ id, kind, host, inView, behind, edge, x, y, along, angle }`. A body whose disc is visible has `inView` set. For one that is not:

| Property | Meaning |
|---|---|
| `edge` | The side it lies beyond: `top`, `right`, `bottom` or `left` |
| `x`, `y` | The point on that edge where a line from the centre of the view to the body crosses it |
| `along` | The same point measured along the edge, from the left (top and bottom edges) or from the top (sides) |
| `angle` | The direction to the body, in degrees clockwise from the top |
| `behind` | True when the body is behind the camera |

The list includes the Sun, the planets, the dwarf planets, the minor bodies, the moons of the body you are looking at and any other moon that is drawn. With the `asteroids` option on, it also includes the asteroids of `/asteroids`, with `kind: "small-body"`. It also works while riding along, and then omits the body you are riding on.

`wakusei-sight` fires with `{ bodies }`, the same list, when a body enters or leaves the view, goes behind the camera or comes out, changes edge or moves 8 CSS pixels along its edge. While the view is moving it fires at most four times a second, then once more when it stops, and never while it is still. The list is only computed if you ask for it: the first call to `sight()`, or the first `wakusei-sight` listener, requests one draw, and the list is available from then on. The view draws no edge markers itself. Place your own on the edges your controls leave free, and call `space.goTo(id)` when one is pressed. The calculations are `sightOf` and `sightChanged` from `/space`.

Each entry also has `offAxis`, the angle in degrees between the camera's forward direction and the body (0 is straight ahead, 180 straight behind); `distance` from the camera in scene units (Earth radii); and `distanceKm`, the same in kilometres in the true scale and `null` in the compressed scale, where distances are not real. A page can use these to sort its edge markers by distance. With `orbiters` on, each orbiter has its own entry, with `kind: "orbiter"` and the id that `orbiter` accepts (`lro`, `mro`). Pressing an orbiter's name fires `wakusei-orbiter-click` with `{ id, name }`, as well as `wakusei-body-click` as before.

`space.turnTo(id, { smooth, margin })` turns the camera, without moving it, until a body is in the picture, using the smallest possible turn. It returns whether it turned. "In the picture" means that the body's centre is at least `margin` inside each edge. `margin` is a fraction of the width for the left and right edges and of the height for the top and bottom: 0.15 by default, from 0 to 0.45. It returns `false` and draws nothing if the body is already inside, if it is the body you are looking at, if the id is unknown or if the camera is riding.

The body becomes the one you are looking at, seen from the camera's position, and the zoom is calculated from that distance. If a body is so far away that the zoom's lower limit would force the camera to move, it is not turned to. The turn is animated in the same way as a move, or is instant with `smooth: false` or when the reader prefers reduced motion, and takes one draw to finish.

## All the bodies

The view offers all 72 bodies the package knows: the Sun, the eight planets, five recognized dwarf planets (Pluto, Ceres, Haumea, Makemake and Eris), four dwarf planet candidates (Orcus, Quaoar, Gonggong and Sedna), eight minor bodies (the asteroids Bennu and Eros, the Kuiper belt object Arrokoth, the asteroids Vesta and Pallas, the centaurs Chiron and Pholus, and Halley's comet) and 46 moons.

`SPACE_BODIES` from `/space/element` lists the twenty-seven that are placed directly in the scene. Their positions come from these sources:

- Pluto: a table fitted to JPL Horizons.
- The other dwarf planets: osculating elements (the orbit as it is at one moment), unless you import their [optional Horizons tables](accuracy.md#the-dwarf-planets).
- Vesta, Pallas, Chiron, Pholus and Halley's comet: tables fitted to Horizons, accurate to within an arc-second, which the view loads itself.
- Bennu, Eros and Arrokoth: the ellipse in the Small-Body Database.

Every moon is placed around its planet or dwarf planet, in its real orbit. Any body can be centred in the view, travelled to and ridden (`space.ride("ceres")`, `space.ride("titan")`, `space.ride("vanth")`). A dwarf planet or minor body with a radius under half a pixel on screen (at true scale, that is every asteroid and comet) is not drawn, only named and ringed, and its surface is not generated until you look at it. A moon is drawn once its planet is a few pixels across. With `orbits` on, the dwarf planets and minor bodies have orbit lines too (Halley's is a long, thin ellipse reaching Neptune's distance, with a sharp turn around the Sun). `space.zoomFor("mars-moons")` returns the zoom that shows a planet with its inner moons; `jupiter`, `saturn`, `uranus`, `neptune`, `pluto`, `orcus`, `haumea` and `eris` work the same way.

Bodies stay round wherever they are in the picture, whatever the shape of the window. A perspective camera normally draws a sphere away from the centre as an ellipse, stretched towards the centre by 1 / cos of the angle off the line of sight. The view's vertical field of view is 35 degrees, so in a wide window (2012 by 745) a planet at the edge of the picture would otherwise be a quarter longer than it is wide, and the Sun, which is large and near, even more. To correct this, each body is drawn as an ellipsoid that projects to a circle: the sphere is squeezed across the line of sight to `1 / sqrt(1 + tan²θ · d² / (d² − r²))` of its width, for a body with radius r at distance d and angle θ off the line of sight. This is done in the vertex shaders (`scene/round.ts`).

The colours, lighting, map, rings and name are those of the sphere, and the body's centre, its depth and all camera behaviour (travel, arrival, framing, the Pair and Body frames) are unchanged. The on-screen radius (`placeOf(id).r`, used for hit testing and for choosing finer map tiles) is the drawn one, 1 / cos θ times that of the same body at the centre. Markers on the Earth (`earth-places`) and on other bodies (`surface-names`, `places`) follow the squeezed surface. In your own scene, the painter does the same when you pass the camera to `update` as `view` ([In your own three.js scene](in-your-own-scene.md)); `round: false` keeps the normal perspective stretch.

The demo's picker takes three clicks: a category (the Sun and planets, dwarf planets, small bodies, moons), then for a moon its planet, then the body. It also has a search by name (English or Japanese) and, for planets with moons, a "With its moons" button. `space.bodyList()` returns the data for building your own picker.

`roadster` (also `space.roadster`) draws Starman and the Tesla Roadster as a small marked body with its name and orbit line, from the launch in 2018 to the end of 2035. Its path is loaded only when it is first shown: [Starman and the Tesla Roadster](roadster.md).

`spacecraft` (also `space.spacecraft`) is off by default. `"all"` or `true` draws every deep-space craft whose record covers the date, as a set of named dots; a space-separated list draws only those. A craft outside its record is not drawn, and `stats.spacecraft.status[id]` is `"outside"`. Each craft's table is loaded the first time it is shown. `sight()` includes an entry for each drawn craft, with `kind: "spacecraft"` and the craft's id. Pressing one fires `wakusei-body-click` with that kind and does not move the camera.

`orbiters` (also `space.orbiters`) draws the spacecraft orbiting the Moon and Mars as named dots on their orbit lines, once the body is large enough on screen. Their paths are loaded only when first shown: [The orbiters of the Moon and Mars](orbiters.md).

`asteroids` (also `space.asteroids`; off by default) adds the 101 bodies of `/asteroids` to the view. Each is a point at its position on the displayed date, drawn in one instanced draw call together with the belt points. The nearest few are named in the page's language (at most 12, within about an astronomical unit of the camera in the true scale). A name is a button: pressing it fires `wakusei-body-click` with `{ id, name, kind: "small-body" }` and `wakusei-asteroid-click` with `{ id, name }`, and does nothing else (to travel to an asteroid, use `goTo` or `ride`, below).

Each has an entry in `sight()` with `kind: "small-body"` (Vesta and Pallas keep `asteroid`, the kind used for the package's own bodies). Two asteroids, `europa` and `dione`, share their id with a moon. With the option on, the moon keeps the id, and the asteroid appears under the same id with `kind: "small-body"`. The data is in a separate file that is downloaded only when the option is first turned on, and while it is off nothing is computed or drawn. The positions use two-body motion and are good near each body's epoch (`ASTEROID_ACCURACY` in `/asteroids` gives the figures).

Measured in Chromium with software rendering (24 draws each, with the test stepping the time, on 2026-11-17):

| | Option off | Option on |
|---|---|---|
| Draw calls | 14 | 15 |
| GPU objects | 105 | 111 |
| Frame time, median and 95th percentile | 66 ms, 89 ms | 74 ms, 106 ms |
| The same with the CPU throttled to a quarter | 81 ms, 100 ms | 77 ms, 119 ms |

Turning the option off again returns the counts to 14 and 105, frame for frame. Placing the bodies (104 at the time) took a median of 0.1 ms per draw and at most 0.9 ms (`stats.asteroids.ms`). Nothing is drawn at rest. `stats.asteroids` reports how many were placed and named. To turn the option on, set the attribute:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>The asteroids of the set, on 2 November 2026</title>
    <script type="module" src="https://cdn.jsdelivr.net/npm/@johnmorrisdotca/wakusei-planets/space/element/+esm"></script>
  </head>
  <body>
    <wakusei-space time="2026-11-02T14:00Z" speed="0" scale="true" asteroids look="realistic" style="width: 420px"></wakusei-space>
  </body>
</html>
```

With the option on, `goTo` and `ride` accept an asteroid's id from `/asteroids`. `space.goTo("itokawa")` moves the camera to a few times the asteroid's size away from it (at least 200 km), looking at it, and keeps it there as time runs. `space.ride("apophis")` puts the camera on the asteroid, looking at the Sun, with the direction of travel at the top; `view: "follow"` and `distanceKm` instead keep a distance and look at the asteroid, as `goTo` does.

Both use the true scale, switching to `scale="true"` if necessary, because the compressed scale cannot place a camera among these bodies. Switching back to `compressed`, turning the option off, calling `goTo` with a body or calling `ride(null)` ends the move, and the camera returns to where it was. `space.riding.target.id` identifies the asteroid, and `wakusei-ride` fires as for any ride, but `wakusei-hop` does not (asteroids are not stops for the hopper).

For `europa` and `dione` the plain name means the moon; use `asteroid:europa` or `asteroid:dione` for the asteroid (the `asteroid:` prefix works for every id, for example `asteroid:eros`). A call made before the data has loaded waits for it, and is dropped if another move is requested first. With the option off, an asteroid's id throws a `RangeError` telling you to turn it on. With the option on, a name that is neither a body in the view nor an asteroid throws a `RangeError` saying so. With the option off, such a name makes `goTo` return `false`, as before.

```ts no-run
import type { WakuseiSpace } from "@johnmorrisdotca/wakusei-planets/space/element";

const space = document.querySelector<WakuseiSpace>("wakusei-space")!;
space.asteroids = true;
space.goTo("itokawa", { smooth: false });
console.log(space.riding?.view, space.scale);
space.ride("apophis", { smooth: false });
try {
  space.goTo("not-an-asteroid");
} catch (error) {
  console.log((error as RangeError).message);
}
```

## Every other known moon, as dots

`moons` (also `space.moons` and `space.setMoons(choice, planet)`) chooses between `major` (the default: the moons drawn in full) and `all`, which adds every other moon in [`/moon-catalogue`](moon-catalogue.md) as a small clickable dot with its orbit around the planet. `moons-of="jupiter=all saturn=major"` sets individual planets, and a planet named there keeps its setting whatever `moons` says. `space.setMoons("all")` with no planet sets them all and clears the individual settings.

`moon-colors` chooses what the orbit colours show: `group` (the default: the moon's family, such as Jupiter's Ananke group or Saturn's Norse group) or `direction` (blue for orbits in the direction of the planet's rotation, red for orbits against it). `moonOrbitKey(by)` from `/moon-catalogue` returns the colour key as data, and `moonFamilies(planet)` lists a planet's moons by family, with counts and sizes.

The dots are at the positions given by the catalogue, drawn closer in the compressed scale by the same mapping as the other moons, so the outer moons of Jupiter and Saturn form a cloud around the planet. The dots are one draw call and the orbit lines another. They are built once and only move with their planet unless the scale, the colouring or the month changes, and nothing is drawn at rest. The catalogue is downloaded as a separate chunk the first time a planet is set to `all` or a filter is applied. `stats.allMoons` reports whether any planet is set to `all`, whether the catalogue has loaded, how many dots and orbits the last draw included and which planets show them. If you load your own subset of three.js (`setThreeLoader`), include `Points`, `PointsMaterial`, `LineSegments` and `LineBasicMaterial`.

Pressing a dot selects the moon (`wakusei-body-select`; `wakusei-body-click` and `wakusei-moon-click` carry `{ id, name, kind: "catalogue-moon", host }`), and pressing it again goes to its planet. The dots show each moon's orbit and approximately where the moon is on it. Regular moons are accurate to about half a degree, but many small outer moons drift tens of degrees within a year. The catalogue gives each moon's measured error (`accuracy`, `grade`). The older `all-moons` attribute and `space.allMoons` still work and mean `moons="all"` for every planet.

To limit both the full moons and the dots, use `space.moonFilter` or the [moon filter attributes](moon-catalogue.md#filtering-the-catalogue). In the space demo, the All moons panel shows the matching moons of the planet in view, and the filters apply to the whole view. The `moon-size` multiplier still works.

## Going to a body, and the hopper

The first press on a body or its name selects it: `wakusei-body-select` fires with the same detail (for showing an info card), `space.selected` returns it, and the view does not move. A second press on the selected body, or a call to `space.goTo("saturn")`, centres it. The camera glides there in about a second (or jumps, with `{ smooth: false }` or for a reader who prefers reduced motion), zooms to 1 so that the whole body is visible (pass `{ zoom }` for another value) and then stays on the body as time runs. A press never moves the view anywhere else, and pressing the body that is already centred does nothing. If your page calls `preventDefault` on `wakusei-body-click`, the view stays where it is and you can move it yourself.

`goTo` returns whether the view can go there. When a `<kazoku-view-controls>` is bound to the element, the control bar owns the zoom, so your page must apply the zoom from the event: `controls.controller.set({ zoom }, true, "jump")`. When `goTo` travels, `wakusei-hop` also carries `yaw` and `tilt`, the side the camera approaches from (see Travelling between bodies). Apply them together with the zoom (`controls.controller.set({ zoom, yaw, tilt }, true, "jump")`), or the approach will not be straight. At a stage in the steps out from the Sun, a zoom gesture moves one step, and with the control bar too: the element announces the step with `wakusei-hop` and a zoom of 1.

The hopper visits the bodies in a fixed order: the Sun, Mercury, Venus, the Earth, the Moon, Mars, Phobos, Deimos, Jupiter and its moons, and so on outwards, each planet followed by its moons, nearest first (`HOP_ORDER` from `/space` is the full order). `space.next()` and `space.previous()` go to the next and previous bodies, wrapping around from the last to the Sun, and return the body's `BodyInfo`. Every change of the central body fires `wakusei-hop` with `{ current, previous, next }`, each a `BodyInfo`, plus `zoom` when `goTo` or a hop requested one, so that two arrow buttons can show where they lead. `space.hopper` returns the same data at any time. `space.bodyList()` lists every body the view can go to, in order, with its `kind` (`star`, `planet`, `dwarf-planet`, `moon`) and, for a moon, its `host`. `findBody("Saturn")` and `findBody("土星")` from `/space` find a body from a reader's input.

## Choosing what the camera stays fixed to: stars, body or pair

`frame` (also `space.frame`) sets what the camera's direction stays fixed to while time runs.

| `frame` | Behaviour |
|---|---|
| `stars` (default) | Fixed relative to the stars. The ground of the central body turns beneath the camera, and the Sun circles around Mercury |
| `body` | Turns with the central body, so its ground stays still in the picture, like the Earth view's "turn with the Earth". It works for any body (Ceres, Mars, a moon), and `space.subCameraPoint()` stays the same |
| `pair` | Turns with the central body and a companion, so that the companion stays in the same part of the picture while both move and the camera circles the central body. A Sun that is behind Mercury and to the back left stays there as long as time runs |

A body with no known rotation (Halley's comet, Nereid, Hiiaka and Namaka) stays fixed to the stars in `body`, and `stats.frame.frame` reports `stars`. `pair-with` (also `space.pairWith`) names the companion. Without it, the companion is the one the last move arrived with (`stats.companion`; a move leaves the body you came from behind the body you go to). With no companion, `pair` behaves like `stars`.

In every frame, you can drag to change the framing, and the new framing is kept: the camera turns from its current direction, the direction relative to the stars is taken from that moment, and the frame continues from there. A `goTo` or a `ride` ends a pair (the frame returns to `stars`) unless the move arrives with a companion, which then becomes the pair. In a pair, the companion never passes behind the central body: where the camera would be directly opposite it, the camera shifts to one side by the smallest amount needed, so the picture slides smoothly and never jumps. Reduced motion needs no special handling, because a frame only moves the camera when the clock moves, and the clock follows the reader's settings.

Frames cost no extra draw calls: the camera direction is updated in the draws that the running clock already makes, and nothing is drawn at rest. `stats.frame` is `{ asked, frame, pair }`: the requested frame, the frame used in the last draw and the pair's companion. `wakusei-frame` fires when the frame in use changes, with `{ frame, asked, pair, previous }`. The pure functions are `FRAMES`, `readFrame`, `bodyBasis`, `hasRotation`, `pairAxis`, `pairBasis`, `carry`, `keepClear` and `directionBetween` from `/space`.

## Keeping a star background in step with the camera

To turn your page's own star background with the view, listen for `wakusei-camera` on the space view. The first live draw sends a snapshot, and later draws send one whenever the camera, the pan or the picture size changes. The event does not cause an extra draw. A background added after the first picture can read `space.stats.camera` instead.

In the snapshot, `forward` and `up` are unit vectors in the scene's J2000 equatorial axes. For catalogue coordinates, right ascension 0° is +x, right ascension 90° is −z and the north celestial pole is +y. For the projection, use `fov` (the vertical field of view, in degrees), `width` and `height`, and offset the picture by `panX` and `panY` CSS pixels. A distant background only needs to follow the orientation and projection, and can ignore the camera's position.

```ts no-run
import type { SpaceCamera, WakuseiSpace } from "@johnmorrisdotca/wakusei-planets/space/element";

function followCamera(space: WakuseiSpace, drawSky: (camera: SpaceCamera) => void): () => void {
  const update = (event: CustomEvent<SpaceCamera>) => drawSky(event.detail);
  space.addEventListener("wakusei-camera", update);
  const camera = space.stats.camera;
  if (camera.width > 0) drawSky(camera);
  return () => space.removeEventListener("wakusei-camera", update);
}
```

## Full screen

`immersive` (also `space.immersive`) makes the element a full-screen view. It fills its container, whatever the shape (it is `width: 100%; height: 100%`, and a page that sets any width and height gets the same result without the attribute). The mouse wheel zooms without a modifier key, and dragging anywhere turns the view, including by touch, instead of scrolling the page. Without `immersive`, kazoku-ui's usual rules apply: Ctrl, Command or Alt with the wheel zooms, and the wheel alone scrolls the page. At zoom 1 the current body is framed by the shorter side of the view, with a margin of about a fifth, in both tall and wide windows, so it is never cut off (Saturn includes its rings). `zoom-min` lets the camera move out far enough to show the whole solar system.

```html
<style>
  html, body { margin: 0; height: 100%; background: #04060c; }
  wakusei-space { position: fixed; inset: 0; }
</style>
<wakusei-space immersive time="now" speed="3600"></wakusei-space>
```

[space-full.html](https://johnmorrisdotca.github.io/wakusei-planets/space-full.html) is this setup, with the shared view controls along the bottom. It passes `checkGestures` from `@johnmorrisdotca/kazoku-ui/testing`, with one declared exception: the plain wheel does not pan, because it zooms.

## Orbit direction arrows and help mode

With `orbits` on, each orbit line, including the Moon's, has two small arrowheads showing which way the body moves. `arrows` (also `space.arrows = 3`) sets the number: 2 by default, at most 4, and 0 for none. Other values are converted to a whole number in that range (`arrowCount` does this; the constants are `ARROWS_PER_ORBIT` and `MAX_ARROWS_PER_ORBIT`). The long orbits (Sedna, Eris, Gonggong and Halley's comet) are divided into equal distances along the ellipse, not equal times, so that the sharp turn near the Sun is a smooth curve. The arrowheads are about nine CSS pixels long at any zoom, so they are visible from the whole solar system down to the Moon without ever hiding a body, and they are kept away from the body itself.

Close to a body (when its disc is a few dozen pixels across), orbit lines seen edge-on would cross it as long straight streaks. So only the lines of its own system are drawn (the Moon's with the Earth's, and the Earth's with the Moon's), and those fade out within about twelve radii, so that no line crosses the disc. `stats.orbits.hidden` lists the lines left out. The arrows show the body's real direction of travel, so they do not change when time runs backwards. `arrowSites(line)` and `chevron(...)` from `/space` give the positions and shapes, and `stats.orbits` and `stats.arrows` report where each arrow is and which way it points.

Orbit lines fade, highlight and respond to clicks. With `orbits` on, every line (planets, dwarf planets, minor bodies, the Moon, catalogue moons, orbiters and the Roadster) becomes fainter as more lines are in the picture and as the view moves farther out, but never below a sixth of its own opacity. `stats.orbits.fade` reports how many lines were counted, how far out the view is (0 to 1) and the opacity used; arrowheads fade with the lines.

With names on, hovering over a line draws it on top at full strength, shows the body's name beside the pointer and fires `wakusei-body-hover`. The highlight is a separate layer, so it needs no redraw of the 3D picture, and the line under the pointer is only looked up when the pointer moves. Bodies and names take priority over lines. The first press on a line selects its body (`wakusei-body-select`) without moving the camera, the second goes there, and a press with Ctrl or Command goes there immediately, with no animation. A catalogue moon's line behaves like the moon itself: the second press goes to its planet. The hit distance is 6 CSS pixels for a mouse and 8 for a finger.

## Styled orbits

`setPaths(list)` (also the `paths` property) draws up to 16 orbits in your own styles, each given as `{ id, style }`. `id` is a body's name (`mars`, `io`, `土星`). For a planet, dwarf planet or minor body the line is its orbit around the Sun; for a moon, its orbit around its planet. `style` is the name of a style, or part of a style `{ color, width, opacity, dash }`. If the list is longer than 16, the last 16 are kept (`stats.paths.dropped` counts the rest). If a body appears twice, the later style is used. Names that are not bodies with orbits are skipped (`stats.paths.unresolved`). `[]` removes all the paths.

`setPathStyles(table)` changes the named styles (the `pathStyles` property is the whole table in use). The built-in styles differ in width and dash pattern as well as colour:

| Style | Look |
|---|---|
| `selected` | White, 2 px, solid |
| `hovered` | White, 1.5 px, long dashes |
| `favourite` | Amber, 1.75 px, short dashes |
| `path` (used when a path names no style) | White, 1.5 px, solid |

Your entry is merged over the built-in style with the same name, a new name starts from `path`, and `null` removes your entry. A style is `{ color, width: 0.5 to 8 CSS pixels, opacity: 0 to 1, dash: [dash, gap] in CSS pixels, or null for solid }`.

The paths are drawn in an overlay when the view draws, not while it is still, and add no GPU draw calls. They are drawn even when `orbits` is off. `path-hit` (8 px by default, from 0 to 40, `off` to disable; a finger gets twice the distance and at least 16 px) makes `wakusei-path-hover` and `wakusei-path-click` report the styled path under the pointer: `{ id, style, x, y, distancePx, pointer }`. A body under the pointer takes priority, and pressing a styled path does not also press its body. `pathAt(x, y)` runs the same test for any point. `stats.paths.drawn` is the number of paths in the last draw.

```ts no-run
import type { WakuseiSpace } from "@johnmorrisdotca/wakusei-planets/space/element";

const space = document.querySelector<WakuseiSpace>("wakusei-space")!;
space.setPathStyles({ favourite: { width: 3 } });
space.setPaths([{ id: "mars", style: "favourite" }, { id: "io", style: "selected" }]);
```

`help` (also `space.help`; off by default) turns on help mode, which draws the current body's axis of rotation and a curved arrow around it showing which way it spins. The body hides the lines that pass behind it: the axis enters at one pole and reappears at the other only where that end is not behind the globe, and the hidden part of the arrow is not drawn. `help-through` (also `space.helpThrough`; off by default) draws the whole lines over the globe instead. `help-place` (also `space.helpPlace`; `pole` by default) sets where the curved arrow goes: `pole` draws a small arrow just above the surface around the north polar axis, and `across` draws the older wide arrow across the body, slightly off centre.

The arrow follows the right-hand rule about the body's actual spin axis, which `spinAxis(id, ms)` derives from the motion of its prime meridian. That is the north pole for the Earth, Mars, Jupiter and most bodies, and the opposite direction for Venus and Uranus, which rotate backwards. Uranus, which lies on its side, has its axis almost along the ecliptic. A tidally locked moon rotates once per orbit, in the direction of the orbit. The demo connects help mode to the Help switch in its header. `stats.help` reports the body, its axis and the axis the drawn arrow turns about.

## Asteroid and Kuiper belts

By default the view draws the asteroid belts and the Kuiper belt: 3,340 numbered small bodies from NASA/JPL's Small-Body Database, in seven belts, each drawn in its own colour with one instanced draw call. `space.belts = ["main", "trojan"]` (or the `belts` attribute) chooses which; `[]` or `belts="off"` turns them off. `space.enterBelt("main")` flies the camera into a belt, with a note on the view about how sparse it really is, and `space.leaveBelt()` flies out again. [The belts](belts.md) has the table, the numbers and the server-side functions. In the compressed scale the view also draws the inner edge of the Oort cloud, about 2,000 au out, as a labelled shell.

## Properties, events, stats

Attributes:

| Attribute | Values |
|---|---|
| `center` | `"lon,lat"` |
| `time`, `speed` | See [Time](#time) |
| `scale` | `true` (default) or `compressed` |
| `help`, `help-place` | Help mode (off by default); `pole` (default) or `across` |
| `frame`, `pair-with` | `stars`, `body` or `pair`; the companion's name |
| `look`, `light` | `realistic` or `painted`; lighting |
| `labels`, `orbits` | `off` hides them |
| `path-hit` | Hit distance for styled paths: 8 px by default, `off` to disable |
| `moons`, `moons-of`, `moon-colors` | `major` or `all`; per planet (`jupiter=all`); `group` or `direction` |
| `belts` | Which belts are drawn; `off` for none |
| `lang` | Language |
| `texture-base`, `texture-far-base`, `max-texture`, `tiles` | Where the maps and finer tiles are; `tiles="off"` disables the tiles |
| `far-opacity` | Strength of dimmed names, 0.5 by default |

Events:

| Event | Fired when |
|---|---|
| `wakusei-view` | The view changes (`yaw`, `tilt`, `zoom`) |
| `wakusei-ready`, `wakusei-unavailable`, `wakusei-state` | The element's state changes |
| `wakusei-timechange` | The date changes (`{ time, running }`): at most four times a second while time runs, and once when it stops |
| `wakusei-time` | The clock takes a step |
| `wakusei-body-click`, `wakusei-body-focus` | A body is pressed or focused |
| `wakusei-body-hover`, `wakusei-body-hover-end` | The pointer, a finger or focus moves onto or off a body |
| `wakusei-path-hover`, `wakusei-path-click` | A styled path is hovered or pressed |
| `wakusei-sight` | Bodies enter or leave the view |
| `wakusei-frame` | The camera's frame changes |

`belts`, `enterBelt`, `leaveBelt` and `flyingThrough` are described in the section above. `stats` has `state`, `draws`, `frame`, `contexts`, `canvas`, `distance`, `time`, `lookups`, `camera`, `bodies` and `tiles`.

## Travelling between bodies

`goTo` and `ride` move the camera to the new body along a path planned once, when the move starts (`travelPose` from `/space`, a pure function of time). `transition` (also `space.transition` and an option of each call) chooses the kind of move:

| `transition` | Move |
|---|---|
| `turn-travel` (default) | Turn until the destination is in view, then travel to it in one continuous curve |
| `direct` | Fly straight to the destination, with easing |
| `look-back` | Fly straight while watching the body you are leaving |
| `auto` | `direct` if the destination is on screen when the move starts, `turn-travel` if not |
| `cut` | Jump. Readers who prefer reduced motion always get this |

### How `turn-travel` moves

- The camera turns beside the body it is leaving until the destination is in the picture (as a point or a marked dot if it is too small to see), then travels to it, keeping it in view as it grows. There is no stop or corner between the two phases: the travel starts while the turn is still going, as far as that does not harm the picture (`plan.blend` is the amount of overlap, and the move is shorter by that time).
- If both bodies can be in the picture together, the camera backs up a little, until the body it is leaving fills about half the picture's height, and places it large on one side and the destination small on the other, choosing the side that needs less movement. If the destination is not yet in the picture, the camera moves only as much as needed to bring it in.
- The look direction only turns one way, the picture is never empty (with the exception below), and the camera never flies through a planet, dwarf planet, small body, the Sun or the Moon. It stays at least `TRAVEL_CLEARANCE` (0.35) radii above the surface, and passes a body near its path at that distance instead of routing around it. Other planets' moons are not considered.
- Each body's position is taken from the clock at the start and at the end of the move, so a clock running at an hour a second does not move the Moon out from under the camera.
- Moving between two moons of one planet, or between a planet and its moon, keeps the planet in the picture and goes around it. If no route around the planet keeps either body in view, the camera backs away until both are visible, turns and comes in, provided this stays within the turning speed limits.
- A move from far away (for example, from the Earth a few pixels across, where the Earth view hands over) to a planet, the Sun or a dwarf planet does not zoom out to the whole system and back. If keeping the original look direction would take the camera more than 1.2 times as far from the body it is leaving as it started (`BACK_UP`), the camera flies straight to the destination, with the body it left shrinking behind, and turns around the destination only at the end, as long as this introduces no problem that the other route did not have.
- If a straight approach would pass close to the planet, the camera goes beyond the destination, on the far side from the planet, and approaches from there, so the destination does not swing across the picture.

The search for a route is limited to about 60 ms (`TRAVEL_BUDGET_MS`), so a slow device may try fewer alternatives. If you call `travelPlan` yourself there is no limit unless you pass `budget` (a clock and a number of milliseconds), and you must create a new input for each move: a move is planned once for its input, which is frozen when planned. A few moves between moons, viewed whole from the side the camera comes from, still pass through a stretch of empty picture (in 1 of 360 test runs over six pairs of moons from ten sides, 15 of 86,760 samples).

### Where the camera arrives

- The body being left stays in the picture for as long as possible (a planet and its moon stay together throughout), but a well-lit destination takes priority.
- If the destination would still be at least half lit (`BEHIND_LIT`, one half, the same rule as for every other arrival), the camera slows near it and comes around, so that in the final view the body you left is behind the destination, to the back left or right (above or below in a tall picture) and clear of its disc. Where possible, one of the destination's moons is also in view and becomes the companion (`behind` in `travelArrival` and `arrivalSide`). A nearly square picture has no room beside the disc.
- If keeping the body you left behind would show the night side, which is the case for every move outward to another planet (Earth to Jupiter or Saturn, Sun to a planet), the camera arrives on the sunlit side with one of the destination's moons in view, and the body you left is not in the final view.
- Otherwise the camera arrives from the side it came from, adjusted to keep a companion in view: one of the destination's moons, or its planet if it is a moon; failing that, the body you came from or the nearest planet in that direction; failing that, the Sun, and then only off to one side, so that at least half the body stays lit. A lit globe is never traded for a dark one. The companion keeps its name.
- The controls' yaw and tilt are set to the arrival side, and any turn the reader makes afterwards is kept. A double-click, which jumps the zoom to Fit or twice as close, chooses the side again.
- A straight move (`direct`, `look-back`) keeps the destination in view the whole way, so it is not swung towards a companion.

### Interrupting a move, and duration

A move requested during another starts from the camera's current position, without a jump. If two moves are requested together before the first has drawn (for example `ride(null)` and then `ride(id)`), the second starts from the body the camera is at, not the destination of the first. A move lasts between 1.2 and 9 seconds, depending on how much the picture changes (less by the overlap when travel starts during the turn), multiplied by `pace` (also `space.pace`; 1 by default, and 2 is twice as slow). `duration`, in milliseconds, on a call sets the length of that move. `stats.travelling` describes the move at the last draw (kind, path, stage, progress, and whether the two bodies are in view), or is null when the camera is still.

If the normal horizon would flip near a pole, the camera tilts and pans in turn, keeping at least ten degrees of clearance from the pole. The roll the reader has set is kept throughout the move.

## Stepping out from the Sun

Zooming out from the Sun goes in familiar stages, each framed to fit all of its orbits:

| Stage | Shows |
|---|---|
| `inner-planets` | Mercury to Mars |
| `asteroid-belt` | Vesta, Ceres and Pallas |
| `outer-planets` | Jupiter to Neptune |
| `kuiper-belt` | Pluto and the dwarf planets out to Eris |
| `whole-system` | Every orbit the view draws |

`space.stepOut()` goes one stage out (from any body, to the first stage) and `space.stepIn()` one stage back in (from the first, to the Sun itself). Each is a travel move like `goTo`, straight out or straight in, and returns the stage reached, or null if there is none. `goTo` also accepts a stage's id. At a stage the controls hold the zoom at 1, and a zoom gesture moves one step out or in (zoom events less than 300 milliseconds apart count as one gesture, so a long pinch is one step); dragging still turns the view. The stage's name is shown in a corner of the view in the element's language (style it with `part="region"`). `space.region` is the current stage or null, `stats.region` adds its name, its radius from the Sun and the camera's distance, and `wakusei-region` fires when a stage is reached. The stages and their orbit lines are `SUN_REGIONS`, `regionOrbits` and `regionView` from `/space`.

## Riding along

`space.ride("moon")`, `space.ride("io")` or `space.ride({ at })` puts the camera on a moving point, looking at the body it orbits: see [Riding along](ride-along.md).

When the camera is beside a moon, north is always up: the picture's vertical is the planet's north pole projected across the line of sight, on any date and wherever the Sun is, so the planet's equator and rings stay level. Both discs are framed one above or beside the other accordingly. `stats.camera.up` reports this direction and `stats.camera.forward` the look direction. When the Sun is within about 20 degrees of the line from the planet through the moon, the camera moves gradually around over the planet's north side instead of jumping to the other side of the Sun. One case is still abrupt: when the Sun is about 11 degrees south of the moon's orbit, the camera swings around within a few frames as the moon crosses the line from the Sun through its planet. This happens to Saturn's and Neptune's moons for a season every few years, and never to Jupiter's.

## Performance limits

The view follows the same rules as every live 3D view in the package, and `pnpm test:freeze` checks them: one WebGL context through the shared renderer; a canvas within 4096 pixels per side and 6 million pixels; nothing drawn at rest or out of sight; at most 30 frames a second; real time redrawn once a minute; everything freed when the element is removed; and recovery from a lost context.
