---
title: Flat maps of any planet or moon
section: how-to
order: 35
description: "A flat map of any planet, dwarf planet or moon the package has a picture of: the photograph or a line map, with day and night for any time, the sunrise line, landing sites and named features, the spacecraft orbiting the Moon and Mars, and your own markers. It draws on a 2D canvas without WebGL and has the same attributes, key and events as chikyu-earth's flat map."
---

`<wakusei-flat>` draws a flat map of any of 28 planets, dwarf planets and moons that the package has a picture of (from Mercury to Charon, including the Moon and the moons of Mars, Jupiter, Saturn, Neptune and Pluto). It uses the same surface map as the 3D views, shades the night side for the time you give it and draws the sunrise and sunset line.

It has two looks: **Photo** (the picture itself) and **Map** (a line map made from that picture), with an optional Map / Photo control. On the Moon and Mars, the orbiters appear as dots that move as time runs, and landing, rover and crash sites are marked. You can add your own marks on any body. Pressing any of these fires an event. The element uses two 2D canvases, with no WebGL and no three.js, so there is nothing else to install.

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Flat maps of the Moon, Mars and Jupiter, from jsDelivr</title>
    <script type="module" src="https://cdn.jsdelivr.net/npm/@johnmorrisdotca/wakusei-planets/flat/define/+esm"></script>
  </head>
  <body>
    <wakusei-flat body="moon" track></wakusei-flat>
    <wakusei-flat body="mars" time="2026-11-17T12:00:00Z" speed="0" footprint></wakusei-flat>
    <wakusei-flat body="jupiter" look="map" controls="centre look zoom key"></wakusei-flat>
  </body>
</html>
```

The first map is the live Moon, with each orbiter's ground track. The second is Mars at a fixed time, with the area each orbiter can see outlined. The third is Jupiter as a line map, with the Map / Photo buttons and the key. In a bundled app, `import "@johnmorrisdotca/wakusei-planets/flat/define"` registers the element; `@johnmorrisdotca/wakusei-planets/flat` has the pure functions and needs no DOM.

## What it shows

- **The map, in two looks.** The map is the body's surface picture in equirectangular projection (longitude across, latitude down), wrapping at the sides. The package uses its 1024-pixel picture and switches to the 2048-pixel one when you zoom in far enough (Europa only has the 1024-pixel one). By default the files come from this version's folder on jsDelivr; `texture-base` and `texture-far-base` point to your own copies. These are the same files and credits as the 3D views use. If a picture cannot be downloaded, the map shows a plain ground colour with the grid, marks and dots, and the element says so.
  - `look="photo"` (the default) is the picture itself.
  - `look="map"` is a line map made from that picture in your browser. The brightness is smoothed and divided into five dark tones of equal area (the darkest fifth of the body gets the darkest tone, whatever its colour), with a pale line between tones, a grid every 30 degrees (every 15 and then 10 as you zoom in) labelled along the edges, and the named features where the package has them. The tones follow the light and dark of the picture: the maria on the Moon, the dark regions on Mars, the bands on Jupiter. The package has no outline data for planets, so the contours are those of the picture's own albedo (reflectivity).
  - The Map / Photo control is off by default, so a page that does not ask for it gets no new button. Turn it on with `controls="... look"`. There is also a `look` property. `lookState` is `loading`, `map`, `photo` or `failed`, and `wakusei-flat-look` carries `{ look, state }`.
- **Day and night.** The Sun's altitude at each point is computed from the body's pole and spin (the same calculation as `subSolarPoint`). The night side is clearly darker, and a pale dashed line with a dark edge marks the terminator, where the Sun is on the horizon. A yellow dot with a pale ring marks the point where the Sun is overhead. Without an atmosphere the edge between day and night is sharp (on the Moon it is fully dark one degree below the horizon). A thick atmosphere spreads the light, so the dusk band is eight degrees wide on Mars, ten on Venus and Titan and twelve on the Earth. `shade="off"` removes the night shading, the line and the Sun's dot.
- **The orbiters.** On the Moon and Mars, each spacecraft with a known orbit is a dot over the point of the surface below it. A ring instead of a solid dot means that its position is only approximate (see below). `footprint` draws the area from which the craft is at least ten degrees above the horizon. `track` draws its ground track for one orbit, dashed behind it and solid ahead, broken at the map's left and right edges (longitude 180°) and at the poles so that no line runs across the map.
- **The places.** The landing, rover and crash sites, planned landings and named features from [the places data](places.md) are shown as marks: a gold diamond for a crewed landing, white for a lander, green for a rover, a cross for a crash or impact, a dashed ring for a planned landing and a small dot for a named feature (seas, craters and mountains). There are 768 features on the Moon and 914 on Mars, and the package also has names for Mercury, Venus, Ceres, Vesta, Pluto, Charon, Io, Europa, Ganymede, Callisto, Titan and other moons of Saturn and Neptune. The Earth, Uranus, Neptune, Phobos, Deimos and Phoebe have no places, so their maps show only the picture, the night and your marks. The photo look shows the sites; the map look also shows the named features, where there is room for their names. `places` chooses the kinds, and so do the chips.
- **The moons.** `moons` marks each moon of the body at the point directly below it, as a dot with its name. You can point at it, press it (`wakusei-flat-pick` with `kind: "mark"`, `mark.group` `moons` and `mark.data` `{ moon, distanceKm }`), reach it with the arrow keys and find it in the key. The Earth has one, Mars two, Jupiter six, Saturn nineteen, Uranus five, Neptune four and Pluto three; a body with no moons (Mercury, Venus or any moon) has no chip. Moons are hidden until you set `moons` or press the **Moons** chip. `moons` or `moons="all"` shows them all, `moons="io,europa"` shows some and `moons="off"` none. With `track`, or when a moon is chosen, its track over the surface is drawn, dashed behind and solid ahead, for half a turn of the planet each way. (The planet rotates beneath its moons, so Io draws a long line along Jupiter's equator, while Charon stays over one spot on Pluto.) Place names are drawn after the moon dots, so a dot never covers a name.
- **Your own marks.** Anything you want on the surface (favourites, positions of moons or orbiters, landers) is a mark: see "Marks of your own" below.
- **The key.** A row below the map, never over it, lists every kind of mark currently drawn, each with a small picture, in English or Japanese: the Sun overhead, the sunrise and sunset line, the night side, My place, an orbiter (and a faint one), the chosen one, the footprint and ground track when on, each kind of place, each of your groups of marks, and the picture's full credit. It lists nothing that is not on the map. It is open on maps at least 600 px wide and closed on narrower ones (such as phones) until you press the **Key** button. Set `keyOpen` to control it from code, or leave `key` out of `controls` to remove it.
- **The credit.** A small line at the bottom of the map, in both looks (the line map is made from the picture): `Mars: NASA / USGS (public domain)` on a wide map and `Mars: NASA / USGS` on a narrow one. Tap or click it to see the full credit (author, licence and, for a CC BY 4.0 picture, what was changed). The key shows the full credit too.

## What is and is not included

On the Moon the map draws **LRO, Chandrayaan-2, Danuri, ARTEMIS P1 and ARTEMIS P2**. **CAPSTONE** is in the package but is not drawn: its halo orbit cannot be described by an ellipse, and its mission ended in July 2026. On Mars the map draws **MRO, Mars Odyssey, MAVEN, Mars Express, ExoMars TGO and Hope**. **Tianwen-1** has no public orbit data and is not drawn. The `orbiters` property lists only the craft that can be drawn. A page can name the others from the package's data, as the demo does below its row of orbiters.

Only the Moon and Mars have orbiters, so other bodies have no footprint button, ground-track button or orbiter chip. Not included are other orbiters such as Queqiao-2 and the other Chinese lunar orbiters, Kaguya and other lunar orbiters whose missions have ended, retired Mars orbiters (Mars Global Surveyor, Mangalyaan and others), and craft launched after the data was downloaded (12 November 2026).

The orbit data is mean elements fitted to JPL Horizons. Each entry records the period it was fitted over and its error measured against Horizons. A craft whose position may be wrong by more than 2 per cent of the body's radius is drawn as a ring, with "position approximate" on its card. On 17 November 2026 that is all five lunar orbiters (the week their orbits were fitted to has passed, and the worst error measured since is 200 to 240 km, against a limit of 35 km on the Moon), and TGO and MAVEN at Mars. MAVEN's mission ended in December 2025, so only its last mean orbit is drawn. See [the orbiters guide](orbiters.md) for the figures.

The places come from the package's data for each body: on the Moon, 22 landings, 6 crewed landings, 15 rovers, 49 crash and impact sites and 8 planned landings; on Mars, 12 landings, 7 rovers, 6 crashes and a planned landing, each with its English and Japanese names. Other bodies have no sites to mark yet. For a map of the planets themselves, see [the flat solar system](flat-system.md).

## The bodies

`body` takes any of these (`moon` is the default), the same names as the `FLAT_BODIES` list in the pure functions:

| | |
|---|---|
| Planets and dwarf planets | `mercury`, `venus`, `earth`, `mars`, `ceres`, `jupiter`, `saturn`, `uranus`, `neptune`, `pluto` |
| Moons | `moon`; `phobos`, `deimos`; `io`, `europa`, `ganymede`, `callisto`; `mimas`, `enceladus`, `tethys`, `dione`, `rhea`, `titan`, `iapetus`, `phoebe`; `triton`; `charon` |
| Minor body | `vesta` |

Each of these has a surface picture (so it has a photo look), a credit, a pole and rotation for placing the Sun, and its own twilight. The gas and ice giants show their cloud tops, which turn at the planet's rotation rate (the one `subSolarPoint` uses), so the terminator and the night are correct for the clouds. Six pictures are CC BY 4.0 (Mercury, Venus, Jupiter, Saturn, Uranus and Neptune) and the rest are public domain; both looks show the credit. The Sun itself has no flat map, since it has no surface with a night side.

## The attributes

| Attribute | What it does |
|---|---|
| `body` | the body (see above); `moon` by default |
| `look` | `photo` (the default, the picture) or `map` (the line map). chikyu-earth's `<chikyu-flat>` starts with its drawn map instead, because its photo view is new; here the picture is what the element has always drawn |
| `center` | the longitude in the middle, in degrees (0 by default); the map wraps round the body |
| `home-lon`, `home-lat` | the reader's location, treated as a chosen site: a marker and a "My place" button, which appear only when both are set |
| `time` | `now`, an ISO date or milliseconds since 1970; live when left out |
| `speed` | 1 is real time, 0 is paused, 86400 is a day per second and negative values run backwards |
| `paused` | stops the clock but keeps the speed; nothing is drawn while paused |
| `moons` | which of the body's moons to mark: `all` (or no value), a comma-separated list of ids, or `off` (the default) |
| `footprint`, `track` | the coverage circle and ground track of the chosen orbiter, or of every orbiter when none is chosen. `track` also draws the moons' tracks |
| `footprint-elevation` | the elevation above the horizon, in degrees, that defines the circle (10) |
| `selected` | the chosen orbiter's id (`lro`) or a place's (`moon/apollo-11-lunar-module`) |
| `orbiters` | `all` (the default), `off`, or some ids with commas |
| `places` | the kinds of place to mark: `landing` (crewed, landing and rover sites; the default in the photo look), `crash`, `planned`, `feature`, several of these, `all` or `off`. With no value, the map look marks the sites and named features |
| `names` | `off` for no names beside marks, or the maximum number of names to show |
| `site-flags` | shows the country's flag beside each landing site's name and in its tooltip (see below) |
| `shade`, `dot-size`, `controls`, `lang` | `shade="off"` removes the night, sunrise line and Sun dot; the dot size; the buttons shown (`none`, or any of `centre zoom footprint track chips key look`, all but `look` by default); and `en` or `ja` (the page's language by default) |
| `texture-base`, `texture-far-base` | where the body's pictures are |

The element also has the properties `look`, `lookState`, `keyOpen`, `center`, `zoom`, `time`, `speed`, `paused`, `selected`, `language`, `orbiters`, `places`, `layers`, `marks` and `groups`; `stats` (draws, map draws, orbiters and marks drawn, the look, draw time and canvas sizes); and the methods `setMarks(group, marks, label)`, `clearMarks(group)`, `placeOf(id)` (the screen position of an orbiter or mark) and `pick(id)`.

### Style

The CSS properties `--wakusei-flat-sea` and `--wakusei-flat-land` (the darkest and lightest tones of the line map, `#rrggbb`) and `--wakusei-flat-line` (the lines between tones) are read when the line map is made. `--wakusei-flat-key-inset` (0 by default) leaves that much space at the left of the key, for a card that covers the left side of the map. `--wakusei-flat-aspect` (2 / 1), `--wakusei-flat-aspect-narrow` (4 / 3, below 600 px wide) and `--wakusei-flat-radius` set the map's shape and corner radius. If you give the element a height, the map fills it.

## Shared behaviour with the Earth's flat map

[chikyu-earth](https://github.com/johnmorrisdotca/chikyu-earth) has `<chikyu-flat>`, a flat map of the Earth's satellites. `<wakusei-flat>` has the same:

- attribute names and meanings (`look`, `center`, `home-lon`, `home-lat`, `time`, `speed`, `paused`, `footprint`, `track`, `selected`, `shade`, `dot-size`, `controls` with its `key` and `look` words, `lang`);
- events, named `wakusei-` instead of `chikyu-` (`wakusei-flat-pick`, `wakusei-flat-view`, `wakusei-flat-filter`, `wakusei-flat-look`, and the space view's `wakusei-timechange`);
- buttons, chips, Map / Photo switch, key and one-line credit;
- styling of dots, rings and tooltips;
- equirectangular geometry (`projectFlat`, `unprojectFlat`, `zoomAbout`, `clampView`).

A page that switches between the Earth, the Moon and Mars with one control can set the same attributes on whichever element is shown, and listen for the same events:

```ts no-run
const maps = { earth: document.querySelector("chikyu-flat")!, moon: document.querySelector("wakusei-flat")! };
const pick = (event: Event) => console.log((event as CustomEvent<{ id: unknown; name: string | null; via: string }>).detail);
for (const map of Object.values(maps)) {
  map.addEventListener("chikyu-flat-pick", pick);
  map.addEventListener("wakusei-flat-pick", pick);
}
```

The differences are in what you can pick. A satellite's `id` there is its catalogue number, while here it is the name of the orbiter, place or mark, and `detail.kind` (`orbiter`, `place` or `mark`) says which. The default look is `map` there and `photo` here.

## The events

- `wakusei-flat-pick`: fired for anything that can be pressed: an orbiter, a place from the data (a landing, rover, crash, crater or mountain), a landing site or your own mark. `detail` is `{ kind, id, name, body, lat, lon, altitudeKm, status, placeKind, place, site, mark, via }`:
  - `kind` is `orbiter`, `place` or `mark`. For a mark, `mark` is its record, including your `data`.
  - For a place, `place` is its record from the places data (names in both languages, kind, mission, operator, country, date, and for a feature its type and size).
  - `site` is the landing site from [`/landing-sites`](landing-sites.md) if the place is one: names, date, agency, country and flag code, and source of the coordinates. A rover or descent stage on the same spot counts. Both fields are omitted otherwise.
  - `via` is `hover`, `tap` or `key`.

  Tapping empty space sends `id: null` and clears the selection. The element shows a tooltip and a ring for what is under the pointer; the info card is up to your page, built from the event as the demo does.
- `wakusei-flat-filter`: a chip changed what is shown: `{ orbiters, layers }`.
- `wakusei-flat-look`: the look or its state changed: `{ look, state }`.
- `wakusei-flat-view`: the reader panned or zoomed: `{ center, zoom }`.
- `wakusei-timechange`: `{ time, running, paused }`, at most four times a second while time runs.

## Marks of your own

A mark is a named point on the surface. Give the element a group of marks and it draws them on the map, names each when you point at, press or focus it (Tab to the map, then use the arrow keys), announces it to screen readers, lists the group in the key under its label and fires `wakusei-flat-pick` with `kind: "mark"`. Use marks for anything you want on the map: the points below moons, favourite places, orbiters or landers. To move a mark, call `setMarks` again. The map redraws on the next frame, and draws nothing while nothing changes.

```ts no-run
import "@johnmorrisdotca/wakusei-planets/flat/define";

const map = document.querySelector("wakusei-flat")!;
map.setAttribute("body", "mars");
map.setMarks("favourites", [
  { id: "olympus", lat: 18.65, lon: -133.8, name: { en: "Olympus Mons", ja: "オリンポス山" }, shape: "diamond", colour: "#ffd23f", labelled: true },
  { id: "valles", lat: -13.9, lon: -59.2, name: { en: "Valles Marineris", ja: "マリネリス峡谷" }, shape: "star", data: { note: "the great canyon" } },
], { en: "My favourites", ja: "お気に入り" });
map.addEventListener("wakusei-flat-pick", (event) => {
  const { kind, mark } = (event as CustomEvent).detail;
  if (kind === "mark") console.log(mark.name, mark.data);
});
```

A mark is `{ id, lat, lon, name, group?, shape?, colour?, size?, labelled?, data? }`. `id` is unique within the element (a later mark with the same id replaces the earlier one), `name` is a string or `{ en, ja }`, `shape` is `dot` (default), `ring`, `diamond`, `square`, `cross` or `star`, `colour` is any CSS colour and `size` is the radius in pixels (2 to 12, default 4). `labelled` shows the name beside the mark where there is room. An invalid mark (no id, no name, or a position that is not a number) is dropped; longitude wraps and latitude is clamped to the poles. `map.marks` lists the marks and `map.groups` the groups. `clearMarks("favourites")` removes one group and `clearMarks()` all of them. `readMarks` and `markName` in the pure functions do the validation.

## Landing sites and their flags

The 28 Moon and 11 Mars landing sites in `/landing-sites` are labelled once, on the lander, with their mission names (Apollo 11, not "Apollo 11 lunar module"). With `site-flags`, each has its country's flag, as a `<hata-flag>` element beside the name on the map and before the tooltip, as in the 3D views. The flag comes from `@johnmorrisdotca/hata`, which your page imports (`import "@johnmorrisdotca/hata/element/define"`). This package does not depend on it, and if the element is not defined, only the name is shown. A rover or descent stage on a landing spot counts as that landing, and pressing it sends the same `site`.

```ts no-run
import "@johnmorrisdotca/hata/element/define";
import "@johnmorrisdotca/wakusei-planets/flat/define";

const map = document.querySelector("wakusei-flat")!;
map.toggleAttribute("site-flags", true);
map.addEventListener("wakusei-flat-pick", (event) => {
  const { kind, place, site } = (event as CustomEvent).detail;
  if (kind === "place") console.log(place.name.en, site?.agency.en, site?.country, site?.date);
});
```

## Time

The demo starts at the present and advances ten simulated minutes per second, fast enough to see a lunar orbiter move. Pausing keeps the date and speed in the link. A date without a speed, `speed=0` or a reduced-motion preference starts paused.

The map uses the same kind of clock as [the space view](space-view.md): it advances by the real time elapsed between updates, at the set speed, not by a fixed step per frame, so a day per second is the same on any machine. Orbiter positions are computed for the exact time of each draw, so a dot is always on its orbit. At high speeds a dot jumps a long way between frames, so it is drawn with a short streak. While time runs, the map redraws each time an orbiter has moved half a pixel (at most once a frame and at least once a second). While paused, scrolled out of view or in a hidden tab, it draws nothing and runs no timer.

## Touch, keyboard and language

Drag to pan, pinch with two fingers, use the plus and minus buttons (or the `+` and `-` keys) or Control or Command with the wheel to zoom. The wheel alone scrolls the page. The keyboard treats the map as a single control: Tab to it, then the arrow keys, Page Up, Page Down, Home and End move between orbiters and marks from left to right, Enter selects and Escape clears the selection. Each step is announced through a live region ("Lunar Reconnaissance Orbiter, orbiting the Moon, 113 km up"). The text is in English or Japanese (`lang`), with body, orbiter and site names from the package's own tables.

## Other projections

`<wakusei-flat>` draws in the equirectangular projection. The pure functions in `/flat` can also redraw a body's surface map in four other projections, five in all. The demo's flat page offers them for every mapped planet, dwarf planet, moon and asteroid, including the five large moons of Uranus. You choose the body, projection, centre and grid, and the Sun's ring shows where it is overhead at the chosen time. The map keeps its [surface picture credit](surface-maps.md), and it does not move if you prefer reduced motion.

| Projection | What it preserves | Shape |
|---|---|---|
| `equirectangular` | the picture as it is | a rectangle twice as wide as it is high |
| `mercator` | angles, so small shapes keep their form; cut off at 85.05 degrees north and south, because the poles would be at infinity | a square |
| `sinusoidal` | areas, and the true length of every parallel | a leaf shape |
| `mollweide` | areas | an ellipse twice as wide as it is high |
| `azimuthal` | distances from the centre (azimuthal equidistant; the centre can be any point, including a pole) | a disc whose rim is the point opposite the centre |

`projectMap(projection, lon, lat, centre)` and `unprojectMap(projection, x, y, centre)` convert in each direction, in units of radii from the middle of the map (x east, y north). `unprojectMap` returns `null` outside the leaf, ellipse or disc. `graticule(projection, step, centre)` returns the grid lines as line segments, broken where they would cross the map (at the rim of the disc) and stopping short of the poles on Mercator. `mapOutline` returns the edge, `fitMap` and `mapPixels` fit the map in a box, and `mapSun` returns the sub-solar point on the map. `resampleMap(picture, projection, width, height, { centre, zoom })` redraws a body's surface map (its pixels, from `ImageData` or any array of RGBA bytes) in the projection, interpolating between pixels, wrapping at the seam, clamping at the poles and leaving pixels outside the map's shape transparent. None of this needs a page, a canvas or a dependency.

```js
import { PROJECTIONS, graticule, projectMap, resampleMap, unprojectMap } from "@johnmorrisdotca/wakusei-planets/flat";

// Where Olympus Mons on Mars (18.65 degrees north, 133.8 degrees west) falls on each map, in radii from the middle, and the way back.
for (const projection of PROJECTIONS) {
  const { x, y } = projectMap(projection, -133.8, 18.65);
  const back = unprojectMap(projection, x, y);
  console.log(`${projection}: ${x.toFixed(2)}, ${y.toFixed(2)}; back at ${back.lat.toFixed(2)}, ${back.lon.toFixed(2)}`);
}

// The lines of a 30 degree grid on a Mollweide map, and a painted map of two pixels redrawn on it.
console.log(`${graticule("mollweide", 30).length} lines`);
const picture = { width: 2, height: 1, data: [255, 0, 0, 255, 0, 0, 255, 255] };
const answer = resampleMap(picture, "mollweide", 40, 20);
console.log(`${answer.length / 4} pixels, the corner is ${answer[3] === 0 ? "empty" : "drawn"}`);
```

It prints:

```text
equirectangular: -2.34, 0.33; back at 18.65, -133.80
mercator: -2.34, 0.33; back at 18.65, -133.80
sinusoidal: -2.21, 0.33; back at 18.65, -133.80
mollweide: -2.03, 0.36; back at 18.65, -133.80
azimuthal: -2.07, 0.97; back at 18.65, -133.80
18 lines
800 pixels, the corner is empty
```

The `<wakusei-flat>` element itself only draws the equirectangular map. Its panning, picking and ground tracks all assume it, so a `projection` attribute would be a larger change and is not included.

## Without a browser

```js
import { flatOrbiter, flatSun, hasPath } from "@johnmorrisdotca/wakusei-planets/flat";

// The flat map needs no browser: where the Sun is overhead on the Moon at the Apollo 11 landing, and where two orbiters are over the ground now.
const landing = flatSun("moon", Date.UTC(1969, 6, 20, 20, 17, 40));
const time = Date.UTC(2026, 10, 12);
const lro = flatOrbiter("lro", time);
const mro = flatOrbiter("mro", time);

console.log(`Apollo 11: the Sun is overhead at ${landing.lon.toFixed(0)} degrees east, ${Math.abs(landing.lat).toFixed(0)} degrees from the equator`);
console.log(`LRO is ${lro.altitudeKm.toFixed(0)} km up, MRO ${mro.altitudeKm.toFixed(0)} km`);
console.log(`Tianwen-1 has a path to draw: ${hasPath("tianwen-1")}`);
```

It prints:

```text
Apollo 11: the Sun is overhead at 103 degrees east, 0 degrees from the equator
LRO is 113 km up, MRO 244 km
Tianwen-1 has a path to draw: false
```

Day and night work for every body on the map, and so does the line map, which is plain arithmetic on the pixels of a picture:

```js
import { MAP_LAND, MAP_SEA, flatSun, flatSunRate, sunriseLine, toneMap, toneRamp } from "@johnmorrisdotca/wakusei-planets/flat";

// Where the Sun is overhead on Venus, Mars and Titan, how fast it crosses the ground, and the sunrise line round it.
const when = Date.UTC(2026, 10, 12, 12);
for (const body of ["venus", "mars", "titan"]) {
  const sun = flatSun(body, when);
  const line = sunriseLine(sun, 72);
  console.log(`${body}: the Sun is over ${sun.lat.toFixed(1)}, ${sun.lon.toFixed(1)}, crossing ${(flatSunRate(body, when) * 3600).toFixed(2)} degrees an hour; the line has ${line.length} points`);
}

// The line map of a picture four pixels wide, from black to white: the same four pixels in the dark tones of the ramp, every one opaque.
const pixels = new Uint8ClampedArray([10, 10, 10, 255, 90, 90, 90, 255, 160, 160, 160, 255, 250, 250, 250, 255]);
const map = toneMap(pixels, 4, 1);
console.log(`${map.length / 4} pixels, opaque: ${map.every((value, i) => i % 4 !== 3 || value === 255)}; the ramp has ${toneRamp(MAP_SEA, MAP_LAND).length} tones`);
```

It prints:

```text
venus: the Sun is over -0.2, -146.2, crossing 0.13 degrees an hour; the line has 73 points
mars: the Sun is over 8.7, 156.2, crossing 14.60 degrees an hour; the line has 73 points
titan: the Sun is over -8.3, 112.9, crossing 0.94 degrees an hour; the line has 73 points
4 pixels, opaque: true; the ramp has 5 tones
```

The pure functions also include `flatBody` (a body's radius, twilight and orbiters), `shadeNight` (night shading for a grid of pixels), `circleOutline` (a coverage circle as a line on a flat map), `flatTrack` and `trackPieces` (a ground track split for a flat map), the looks (`readLook`, `toneMap`, `toneRamp`, `bandEdges`, `pictureWidth`, `creditWho`, `creditLicence`), the marks (`readMarks`, `markName`) and the text (`FLAT_WORDS`, `say`, `coordinateText`, `gridText`).
