---
title: Looks and bodies
section: how-to
order: 7
description: The available looks, per-body entry points, three.js, pictures and the limits that keep the page light.
---

## The looks

- `line`: a clean outline drawing, an SVG string. It needs nothing else.
- `realistic`: the surface maps, lit from the Sun's side. `painted` is the same maps, kept so that older pages still work. The demo has a single button for both, labelled Realistic.
- `illustrated`: the shaded drawing that `realistic` used to be, computed in the shader from the body's colours and features. It is never used by default.

A small picture loads first, and a sharper one is fetched when you zoom in close. If a picture cannot be fetched, the shaded drawing stays. [Surface maps](surface-maps.md) lists each mapped body’s source, photographed coverage and reconstructed areas.

![Saturn in the painted look, with its rings from a Cassini picture.](../images/hero-saturn-painted.png)

![The Earth in the painted look, from NASA's Blue Marble picture.](../images/hero-earth-painted.png)

![Io in the painted look.](../images/hero-io-painted.png)

![Venus in the realistic look, drawn from NASA/JPL's Magellan radar composite with north up.](../images/hero-venus-realistic.png)

## Rings

Jupiter, Saturn, Uranus and Neptune have rings. Each ring band in `BODIES.<planet>.rings` has a normal optical depth, `tau`: how much light the band blocks when seen from above. Values range widely, from dusty rings to Saturn's B ring. They come from NASA's NSSDCA ring fact sheets, which refer to the PDS Ring-Moon Systems Node; NOTICE.md lists each page and the date it was read. Where a sheet gives a range, the package uses the midpoint.

| Ring | tau |
|---|---|
| Jupiter's main ring | 5 x 10^-6 |
| Saturn's B ring, A ring | 1.45, 0.7 |
| Uranus's epsilon ring | 1.4 |
| Neptune's Adams ring | 0.055 |

A single rule converts `tau` to opacity: `ringOpacity(tau)` is 1 - exp(-tau), the fraction of light a ring blocks when seen from above. The rule is the same for every body, with no per-planet values set by hand. There is also a minimum: if the most opaque part of a ring system would be below 0.12, `ringStrip` scales the whole system up until that part reaches 0.12, so it stays faintly visible while its bands keep their relative order. This minimum is a drawing choice, not physics. Jupiter's ring is a faint line at the minimum, with its dust and gossamer rings fainter still. Saturn's rings are above the minimum and are not changed.

## Each body has its own entry point

Each body's shaded look has its own code and data, so each has its own import: `@johnmorrisdotca/wakusei-planets/saturn`, or `/moons-jupiter` for the Galilean moons. `/all` imports every one. A body whose entry has not been imported is drawn as a plain lit ball in its colour.

## The Earth

The Earth is drawn like any other body. Its realistic and painted looks use NASA's Blue Marble picture, lit and turned like the others, with a rim of atmosphere (a convincing Earth cannot be generated from numbers alone, so both looks use the picture); `/all` includes it. Both share the page's one WebGL context and show still images when there is a row of bodies. The line look is the package's own outline unless the page also has [chikyu-earth](https://github.com/johnmorrisdotca/chikyu-earth)'s globe with countries. For that, install `@johnmorrisdotca/chikyu-earth` (an optional peer dependency, 0.10.0 or later) and import its element alongside `/earth`:

```js no-check
import "@johnmorrisdotca/chikyu-earth/element";
import "@johnmorrisdotca/wakusei-planets/earth";
```

`/earth` never imports chikyu-earth itself, so a project without it still builds and draws the outline. If chikyu-earth's element is registered on the page later, the Earth switches to its globe.

Without chikyu-earth, only the line look changes, to a plain outline; the realistic and painted looks never need it. If the element is still missing two seconds after the first line-look Earth is drawn, one `console.info` line explains why, once: `wakusei-planets: the Earth's line look is drawn as a plain outline because chikyu-earth's element is not on the page. Import "@johnmorrisdotca/chikyu-earth/element" for the globe with the countries.` It is logged as information, not a warning, because leaving out an optional peer is a valid choice. `pnpm test:usage` builds `/earth` without chikyu-earth, draws the outline and checks for that line.

### chikyu-earth's realistic Earth in the shaded looks (optional)

The shaded Earth above is a single picture, lit like the other bodies. chikyu-earth's `<chikyu-earth-realistic>` shows more: day and night according to the real Sun, city lights, clouds, the atmosphere and the Sun's glint on the sea. To use it for the Earth in the `realistic` and `painted` looks, set `earth-from="chikyu"`, import chikyu-earth's realistic element and say where its textures are:

```html no-run
<script type="module">
  import "@johnmorrisdotca/chikyu-earth/realistic/element";
  import "@johnmorrisdotca/wakusei-planets/earth";
</script>
<wakusei-body body="earth" look="realistic" earth-from="chikyu" earth-texture-base="/chikyu-earth-textures/"></wakusei-body>
```

- **It is optional, and chikyu-earth draws the body.** This package never imports chikyu-earth, so the attribute does nothing until the page imports the element. chikyu-earth's element replaces this package's drawing, so features this package adds to a body do not apply: tilt, pitch and phase, moons and rings, places and names on the globe, the shared view controls and the finer tiles. It follows `meridian` (the longitude in the middle), `time` (the Earth at that date, frozen; without `time`, it follows the real Sun's time) and the body's size. Without the attribute, this package draws the Earth as before.
- **`earth-texture-base`** is the folder with chikyu-earth's textures (`day`, `night`, `clouds` and `water`, in the package's `dist/textures/`), passed to the element as `texture-base`. Without it, the element looks next to its own script, which a bundler may have moved.
- **Two WebGL contexts, not one.** Each package asks kazoku-ui's shared renderer for its own context, so a page showing a shaded body from this package beside chikyu-earth's Earth uses two (measured by `e2e/earth-from-chikyu.demo.ts`). This package creates none for the Earth that chikyu-earth draws. chikyu-earth can be given a renderer to share (`setSharedRenderer`, before its first element connects), but this package does not yet export or accept one: see [the two packages](two-packages.md).
- **Without the element.** If the page asks for it but the element is missing, this package draws the Earth as usual and, two seconds later, logs one `console.info` line, once: `wakusei-planets: earth-from="chikyu" asks for chikyu-earth's realistic Earth, but its element is not on the page, so the Earth is drawn by this package. Import "@johnmorrisdotca/chikyu-earth/realistic/element" for its day and night, clouds and city lights.` An element registered later takes over.
- The demo enables it with `earth-from=chikyu` in the URL (`?body=earth&look=realistic&earth-from=chikyu`).

## Dwarf planets and candidates

The package groups the five dwarf planets recognized by the IAU (Ceres, Pluto, Haumea, Makemake and Eris) with four candidates (Orcus, Quaoar, Gonggong and Sedna) under the `dwarf-planet` kind. [NASA's dwarf planet overview](https://science.nasa.gov/dwarf-planets/)

Besides Pluto, these are `ceres`, `orcus`, `haumea`, `quaoar`, `makemake`, `gonggong`, `eris` and `sedna`, available in every look.

- **Positions** come from fitted JPL Horizons tables, with June 2026 osculating elements used outside the tables' date ranges.
- **Sizes** are from the papers listed in NOTICE.md.
- **Shapes:** Haumea (1161 x 852 x 513 km, rotating every 3.9 hours) and Quaoar are drawn as elongated bodies.
- **Surfaces:** only Ceres has a painted map, from Dawn, which the realistic look also uses, so Ceres shows the bright spots of Occator crater in every look. The other surfaces are estimates based on published colours.
- **Poles:** where a pole has not been measured, the axis is assumed to follow the orbit's pole. NOTICE.md says for which bodies.

The moons Weywot, Xiangliu and S/2015 (136472) 1 are not drawn because no orbit with a published phase exists.

## The minor bodies

Eight more bodies each have their own `body` name in every look: the asteroids Bennu and Eros and the Kuiper belt object Arrokoth (`bennu`, `eros`, `arrokoth`), the asteroids `vesta` and `pallas`, the centaurs `chiron` and `pholus` (small icy bodies between Jupiter and Neptune) and Halley's comet, `halley`. Their kind is `asteroid`, `centaur` or `comet` (`BODIES.vesta.kind`; `MINOR_IDS` lists them).

- **Vesta, Pallas, Chiron, Pholus and Halley** are positioned from fitted JPL Horizons tables, to within an arc-second (the accuracy guide has the figures). Sizes, poles and spins come from the Small-Body Database, with sources in NOTICE.md.
- **Vesta** (569 x 554 x 453 km, rotating every 5.3 hours) has the elongated shape Dawn measured and uses Dawn's photomap for both its painted and realistic looks.
- **Pallas** is tipped on its side (84 degrees) and has the elongated shape given by its published dimensions.
- **Chiron, Pholus and Halley** are drawn from their numbers, as rocks of the right size, shape and colour with invented craters, and NOTICE.md says so. Chiron and Pholus have never been photographed as more than points of light. A probe photographed Halley's nucleus, but this package is not allowed to use those pictures. Where their poles have not been measured, the spin axis follows the orbit's pole, and Halley, whose nucleus tumbles, does not rotate.
- **Bennu, Eros and Arrokoth** use the mesh and texture NASA published for each (from OSIRIS-REx, NEAR Shoemaker and New Horizons), drawn face by face rather than as a map wrapped on a globe. Their orbits are Small-Body Database ellipses rather than fitted tables.

`?body=vesta` opens the demo on Vesta, and `?body=eros` on Eros.

## The moons

Every moon has its own `body` name, in every look and in the demo's row of moons:

- Mars: `phobos`, `deimos`.
- Jupiter: `io`, `europa`, `ganymede`, `callisto`, `amalthea`, `thebe`.
- Saturn: `mimas`, `enceladus`, `tethys`, `dione`, `rhea`, `titan`, `iapetus`, `pan`, `daphnis`, `atlas`, `prometheus`, `pandora`, `epimetheus`, `janus`, `telesto`, `calypso`, `helene`, `hyperion`, `phoebe`.
- Uranus: `miranda`, `ariel`, `umbriel`, `titania`, `oberon`.
- Neptune: `proteus`, `triton`, `nereid`, `larissa`.
- Pluto: `charon`, `styx`, `nix`, `kerberos`, `hydra`.
- Orcus: `vanth`. Haumea: `hiiaka`, `namaka`. Eris: `dysnomia`.

The Earth's moon is `moon`. `?body=io` opens the demo on Io.

Twenty of them are drawn in their real shapes rather than as spheres or ellipsoids: Phobos and Deimos (Mars), Amalthea and Thebe (Jupiter), Pan, Daphnis, Atlas, Prometheus, Pandora, Epimetheus, Janus, Telesto, Calypso, Helene, Hyperion and Phoebe (Saturn), Larissa and Proteus (Neptune) and Nix and Hydra (Pluto). Styx and Kerberos are drawn as non-rotating spheres with the catalogue's radii, although New Horizons observations suggest that both are about twice as long as they are thick. NOTICE.md gives dimensions from two studies, and [NASA's New Horizons comparison](https://science.nasa.gov/resource/family-portrait-of-plutos-moons/) shows both moons.

Each shape comes from a model built from spacecraft images:

- Phobos and Phoebe: Gaskell's.
- Deimos: NASA's 3D model.
- Saturn's small moons: Peter Thomas's, from Cassini.
- Amalthea, Thebe, Larissa and Proteus: Philip Stooke's, from Voyager.
- Nix and Hydra: Simon Porter's, from New Horizons, CC BY 4.0.

The model is reduced to a radius table of a few kilobytes that loads the first time the moon is drawn, so Phobos's Stickney crater is a real dent in the outline rather than a picture on a ball. In the realistic look, Phobos, Deimos and Phoebe use mosaics of spacecraft images. The others have no map: their colour comes from their measured brightness, and the shader generates their craters, which are not measured. `shapeNote(id, lang)` gives a card the right wording: "shape and surface measured by spacecraft" or "shape measured; colour from its measured brightness". `shapeBasis(id)` returns `"shape-and-map"`, `"shape"`, or `undefined` for a body drawn from its facts alone. A look of your own can provide `shape: () => Promise<ShapeTable>` in the same way. NOTICE.md lists each model's source, version and terms, and what is uncertain: the frame of the Deimos model is not stated, so its axes are assigned to x, y and z by length; Hyperion tumbles, so it is drawn without spin; and Stooke's models are coarse (5 degrees).

## One WebGL context, drawn on demand

Every shaded body on a page shares one WebGL context through kazoku-ui's shared renderer. The body in focus is rendered live and the others show still images. Set `live="hover"` to give the context to whichever body the pointer is over, or `live="off"` for still images only. Nothing is drawn while nothing changes, and no animation frame is requested while the page is at rest. Moving pictures are drawn at most thirty times a second, canvases are limited to 4096 pixels per side and six million pixels in total, and everything is freed when the element is removed. A body that is out of view or in a hidden tab is not drawn, and a lost WebGL context recovers by itself.

## Real sizes

`scale-to="jupiter"` draws a body at its real size relative to Jupiter. The body's `radiusKm`, `tiltDeg` and `rotationHours` are in `BODIES`.
