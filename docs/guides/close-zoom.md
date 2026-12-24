---
title: Close zoom and map tiles
section: how-to
order: 19
description: How far each body can zoom and why, the finer map tiles that keep close views sharp (made from public-domain NASA and USGS maps and served with the demo, not in the npm package), the generated detail that prevents smooth blur, and what a close zoom costs.
---

A painted body's map is 2048 pixels around the equator. On a picture of the usual size, that stays sharp up to about twice the size at Fit and then blurs, so `<wakusei-body>` used to stop at 8x (`<wakusei-portrait>` did too, until it gained tiles; see below). In a moons picture, where the planet is a small disc in a wide view, 8x made the planet only a third of the frame wide, so you could not get close to Saturn.

Now each body can zoom as far as **its own detail** allows, and the limit is different for each. Two things determine it:

1. **Finer map tiles.** Bodies with a better public-domain map than the 2048-pixel one have it cut into a pyramid of map tiles, up to 16384 pixels around the equator, and laid over the part in view. The tiles are downloaded only when the zoom needs them and released when it does not.
2. **Generated detail.** Where any map is enlarged by more than a quarter, the shader adds layers of noise so that the surface does not look smooth. This is not a measured feature of the body, and the page says so (below).

[Surface maps](surface-maps.md) lists the underlying maps, their photographed and reconstructed areas, and which WebP sizes a page can load.

## How far each body goes

Zoom is relative to the picture. At zoom 1, the distance from the middle of the picture to its edge is `extent` body radii (2.2 for a body on its own; for a moons picture, the reach of the farthest moon or ring, which is 7 to 70). The disc is `zoom / extent` times as wide as the picture. A map `W` texels around the equator, shown on a disc `D` CSS pixels across, draws each texel `π D / W` pixels wide.

- **Real detail** runs out when a texel is wider than **1.6 CSS pixels** on a picture 480 pixels across. That is the limit for a body with a map and no generated detail.
- **Generated detail** takes a rocky or icy body **1.15 times** further, and a soft one (a gas giant's bands, the clouds of Venus, Titan's haze) **2 times** further. A ring is stored as a single line of samples, so it gets only **1.25 times**: Saturn goes as far as its rings' detail allows.
- No body stops below **8x** (the old limit of the shaded looks), and none goes beyond **1000x**.

The limit is `zoom = extent × reach`, where `reach` is how many picture widths the disc may grow to. The table gives it for a body on its own (`extent` 2.2) and for a moons picture of each planet, at the demo's own address (`?body=saturn&moons=1`).

<!-- zoom-table -->
| Body | Widest map (texels round) | Detail from | Alone | Moons picture reaches | Moons picture |
|---|---|---|---|---|---|
| Sun | 2048 | unchanged | 8x |  |  |
| Mercury | 8192 | tiles | 22x |  |  |
| Venus | 16384 | tiles | 76.5x |  |  |
| Earth | 16384 | tiles | 44x | 69.9 radii | 1000x |
| Mars | 16384 | tiles | 44x | 7.6 radii | 151.9x |
| Jupiter | 2048 | map | 9.6x | 29.2 radii | 126.9x |
| Saturn | 2048 | map | 36.4x | 66.9 radii | 1000x |
| Uranus | 2048 | map | 9.6x | 25.2 radii | 109.3x |
| Neptune | 2048 | map | 9.6x | 15.8 radii | 68.5x |
| Pluto | 4096 | tiles | 11x | 61.9 radii | 309.4x |
| Ceres | 2048 | map | 8x |  |  |
| Orcus | 4096 | shader | 11x | 21.7 radii | 108.5x |
| Haumea | 4096 | shader | 11x | 72.3 radii | 361.3x |
| Quaoar | 4096 | shader | 11x |  |  |
| Makemake | 4096 | shader | 11x |  |  |
| Gonggong | 4096 | shader | 11x |  |  |
| Eris | 4096 | shader | 11x | 35.5 radii | 177.3x |
| Sedna | 4096 | shader | 11x |  |  |
| Bennu | 4096 | shader | 11x |  |  |
| Eros | 4096 | shader | 11x |  |  |
| Vesta | 2048 | map | 8x |  |  |
| Pallas | 4096 | shader | 11x |  |  |
| Chiron | 4096 | shader | 11x |  |  |
| Pholus | 4096 | shader | 11x |  |  |
| Halley | 4096 | shader | 11x |  |  |
| Arrokoth | 4096 | shader | 11x |  |  |
| Moon | 16384 | tiles | 44x |  |  |
| Phobos | 2048 | map | 8x |  |  |
| Deimos | 2048 | map | 8x |  |  |
| Io | 8192 | tiles | 22x |  |  |
| Europa | 16384 | tiles | 44x |  |  |
| Ganymede | 16384 | tiles | 44x |  |  |
| Callisto | 8192 | tiles | 22x |  |  |
| Amalthea | 4096 | shader | 11x |  |  |
| Thebe | 4096 | shader | 11x |  |  |
| Mimas | 4096 | tiles | 11x |  |  |
| Enceladus | 8192 | tiles | 22x |  |  |
| Tethys | 8192 | tiles | 22x |  |  |
| Dione | 8192 | tiles | 22x |  |  |
| Rhea | 8192 | tiles | 22x |  |  |
| Titan | 2048 | map | 9.6x |  |  |
| Iapetus | 8192 | tiles | 22x |  |  |
| Hyperion | 4096 | shader | 11x |  |  |
| Phoebe | 2048 | map | 8x |  |  |
| Janus | 4096 | shader | 11x |  |  |
| Epimetheus | 4096 | shader | 11x |  |  |
| Prometheus | 4096 | shader | 11x |  |  |
| Pandora | 4096 | shader | 11x |  |  |
| Atlas | 4096 | shader | 11x |  |  |
| Pan | 4096 | shader | 11x |  |  |
| Daphnis | 4096 | shader | 11x |  |  |
| Helene | 4096 | shader | 11x |  |  |
| Telesto | 4096 | shader | 11x |  |  |
| Calypso | 4096 | shader | 11x |  |  |
| Miranda | 2048 | map | 8x |  |  |
| Ariel | 2048 | map | 8x |  |  |
| Umbriel | 2048 | map | 8x |  |  |
| Titania | 2048 | map | 8x |  |  |
| Oberon | 2048 | map | 8x |  |  |
| Proteus | 4096 | shader | 11x |  |  |
| Larissa | 4096 | shader | 11x |  |  |
| Triton | 8192 | tiles | 22x |  |  |
| Nereid | 4096 | shader | 11x |  |  |
| Charon | 4096 | tiles | 11x |  |  |
| Nix | 4096 | shader | 11x |  |  |
| Hydra | 4096 | shader | 11x |  |  |
| Styx | 4096 | shader | 11x |  |  |
| Kerberos | 4096 | shader | 11x |  |  |
| Vanth | 4096 | shader | 11x |  |  |
| Hiʻiaka | 4096 | shader | 11x |  |  |
| Namaka | 4096 | shader | 11x |  |  |
| Dysnomia | 4096 | shader | 11x |  |  |
<!-- /zoom-table -->

`zoom-min` and `zoom-max` on the element override all of this. When a body's tile set is found, its zoom range is raised to what the tiles allow (and the control bar follows). Otherwise it keeps the range that its 2048-pixel picture allows.

## The tiles

A tile set is the body's map cut into 512-pixel WebP squares at several resolutions. Level `L` is `2048 × 2^L` pixels wide, with `2^(L+2)` columns and `2^(L+1)` rows. Column 0 is at longitude -180 and row 0 at latitude 90, and a tile is `<body>/<level>/<column>/<row>.webp`. Level 0 is the package's own 2048 picture and is not cut into tiles. `manifest.json` lists what each body has.

| Body | Top level | Source |
|---|---|---|
| Mars | 3 (16384) | Viking Mars Digital Image Mosaic 2.1, colour, 1 km a pixel. The same mosaic at 232 m a pixel is cut to level 4 (32768 across) by `pnpm tiles:mars` only when `WAKUSEI_SHARP_TILES=1` |
| The Moon | 3 (16384) | LRO Camera colour map (NASA SVS, CGI Moon Kit), with LOLA polar slope shading on close views. The LROC WAC morphology mosaic at 100 m a pixel is cut to level 4 by `pnpm tiles:moon`, under the same switch |
| Earth | 3 (16384) | Blue Marble Next Generation with topography and bathymetry |
| Mercury | 2 (8192) | MESSENGER MDIS global basemap |
| Venus | 3 (16384) | Magellan first-cycle radar mosaics (NASA, JPL, PDS), with detail feathered at observation boundaries |
| Europa, Ganymede | 3 (16384) | Voyager and Galileo SSI global mosaics (NASA, JPL, USGS), with detail feathered at observation boundaries |
| Io, Callisto | 2 | Galileo and Voyager mosaics (NASA, USGS) |
| Rhea, Enceladus, Tethys, Dione, Iapetus | 2 | Cassini global colour maps (NASA, JPL, SSI, LPI) |
| Triton | 2 | Voyager 2 mosaic (Paul Schenk, LPI) |
| Pluto, Charon, Mimas | 1 (4096) | New Horizons and Cassini mosaics |

A tile is **the package's 2048 picture enlarged, plus the fine detail from the source**. The source is mapped onto the sphere in the same way as the 2048 picture (the same rotation, strip projection and desaturation), and the detail it has beyond the 2048 picture is added only where it has real data, not in unimaged black areas at the poles. So at every level the colour, grading and filled poles match the 2048 picture, and only the sharpness is new. `NOTICE.md` gives the sources' licences and credits.

The resolution of the Europa and Ganymede mosaics varies between observations. At the joins and in gaps, the tiles use the bundled map. Titan, Ceres, the gas giants and the Sun also use their bundled maps.

### How the element uses tiles

- **Reads the tile set once** (`manifest.json`, shared by every element on the page), the first time a zoom needs more than the 2048 picture. Nothing else is downloaded until a tile is needed.
- **Finds the part in view** from the camera's frame and the body's pole and meridian (if a pole is in view, every longitude is needed). It picks the **level** from the zoom and pixel ratio: the lowest level whose texels are no more than a quarter wider than a device pixel, or else the finest available.
- **Builds a window** from whole tiles of one level, at most 16 (a 2048-pixel square, or a strip such as 4096 by 1024 around a pole), and lays it over the map in the shader. The edges of the window fade into the map, a window may cross longitude 180, and a window on a pole has no edge there. A view that would need more than 16 tiles (at low zoom on a wide picture, or with a pole in view) keeps the 2048 picture until you zoom further.
- **Waits for the view to settle** (140 ms) before downloading, so a drag or pinch does not download what it passes over. It downloads at most 6 tiles at once and keeps the window while the view stays inside it.
- **Draws only on demand.** A finished window requests one draw, within the limit of 30 a second. Nothing is drawn at rest, out of view or in a hidden tab, and it causes no motion for readers who prefer reduced motion.
- **Frees memory.** An unused window is kept for 4 seconds in case the view comes straight back, then its image and all decoded tiles are released. While in use, at most 48 decoded tiles are kept, with the window's tiles taking priority.
- **Falls back silently.** With no `tiles` address, an unreadable manifest or a tile that fails to download, the body is drawn from its own picture, and a failed tile is not requested again until the view changes. `element.stats.tiles` reports the state (`ready`, `level`, `shown`, `held`, `loading`, `failed`, `requested`, `pixels`), and `element.stats.zoomMax` the zoom range.

### What it costs

| | |
|---|---|
| Graphics memory | One window is at most a 2048-pixel square with 8 bits per channel and mipmaps, **about 22 MB**, plus a second one briefly while a new window is built. The package's 2048 map remains underneath (about 22 MB, as before). |
| Decoded tiles | At most 48 of about 1 MB each, so **48 MB** of page memory, released with the window. |
| Network | Only the tiles in view: a window is at most 16 tiles of about 20 to 50 KB each. A page that never zooms in downloads only `manifest.json` (a few kB). |
| Canvas | No change. The canvas is the size of the picture, within the renderer's limit of 4096 pixels per side and 6 million pixels, and zooming does not add pixels. |
| Devices | Devices reporting 2 GB of memory or less (`navigator.deviceMemory`) use no tiles. |

## Where the tiles are

Close views of the Moon drawn from its map can also show measured relief near the poles. The slopes come from the [LOLA elevation grids](https://pds-geosciences.wustl.edu/lro/lro-l-lola-3-rdr-v1/lrolol_1xxx/data/lola_gdr/polar/img/) and the colour from the CGI Moon Kit. Crater walls brighten and darken as the Sun's direction changes. The relief fades in from 75.25° latitude to 82° in each hemisphere. Lighting uses the local slope only, with no cast shadows. The elevation data is credited to the LOLA Team (NASA/GSFC), via the NASA Planetary Data System.

The Pages build serves the elevation files at `tiles/moon/polar/north.webp` and `tiles/moon/polar/south.webp`. To serve a copy, run `.cache/venv/bin/python -I scripts/make-moon-polar.py` and copy `.cache/moon-polar-out` to `moon/polar/` under your tile folder.

The tiles are **not in the npm package or the repository**: the 18 bodies, at up to 16384 pixels, total about 97 MB, and a repository keeps every version of every file for ever. `scripts/make-body-tiles.py` makes them from the sources, and the Pages workflow builds them and serves them with the demo at https://johnmorrisdotca.github.io/wakusei-planets/tiles/ (GitHub Pages sends `access-control-allow-origin: *`, and it is free for a public repository).

Level 4 for the Moon and Mars (32768 pixels wide, 2048 tiles each) is only built when the repository variable `WAKUSEI_SHARP_TILES` is `1`; otherwise the Pages build does not download those two mosaics. Measured on 2026-11-13, with the files already downloaded: the Moon's level is 72.79 MB and took 96 seconds to cut from the 5.5 GB mosaic, and Mars's is 66.02 MB and took 107 seconds from the 12 GB mosaic. Together they add about 139 MB to the tile folder. With the roughly 97 MB of ordinary tiles for all 18 bodies, the folder stays under the 1 GB Pages limit. With `WAKUSEI_SHARP_TILES=1` set, `pnpm tiles:moon` and `pnpm tiles:mars` cut them.

Elements use this location by default. A page that serves its own pictures (with `texture-base`) gets no tiles unless it says where they are, so it never downloads from an address it did not choose:

```html
<wakusei-body body="mars" look="realistic" texture-base="/pictures/" tiles="/tiles/"></wakusei-body>
<wakusei-body body="mars" look="realistic" tiles="off"></wakusei-body>
```

To serve your own, make them and copy the folder:

```sh
python3 -m venv .cache/venv && .cache/venv/bin/pip install pillow numpy
.cache/venv/bin/python -I scripts/make-body-tiles.py build
```

`pnpm tiles` runs the second command. The script downloads each source once into `.cache/body-tiles/` (ignored by git), rejects a file whose SHA-256 does not match the one in the script, checks that the source lines up with the 2048 picture (by correlating brightness, also at quarter, half and three-quarter turns) and writes `.cache/body-tiles-out/` (in a few minutes). Each level is made from the whole source at once, not tile by tile, so neighbouring tiles match along their edges and there is no seam at longitude 180. `pnpm test:tiles` cuts a synthetic map and checks the shape of the pyramid, that each level has the base map's colour and the source's detail (and none where the source has none), and that the tiles join.

## Generated detail

This applies when map texels are enlarged. Once a texel is more than about a quarter wider than a pixel, the shader adds octaves of value noise to the colour. Each octave is half the size of the previous one and is only added while its cells are at least two pixels wide, so nothing is finer than the screen can show and nothing shimmers. Rocky and icy bodies get grain; gas giants, Venus and Titan get faint noise stretched along lines of latitude (streaks, not spots). It is **noise, not a measured feature**: it is the same for every body of a kind, it is not a crater or a storm, and it only appears where the map has run out of detail. A body with a finer map shows less of it. Glowing bodies (the Sun and stars) show none, as does a body whose map is sharp at the current zoom.

Where the shader alone draws a body (the `illustrated` look, and moons with no map), craters and bands are generated at any size, but only to a limited fineness, so such a body counts as having a 4096-pixel map.

## Saturn's rings

The rings are a strip of 2048 samples from the inner edge of the C ring to the outer edge of the A ring (30 km each), from a Cassini mosaic. It stays sharp until a sample is wider than a pixel and a quarter. Beyond that, the shader adds octaves of noise along the radius, finer than the strip, which look like ringlets. The gaps (the Cassini Division and the Encke gap), the colour, the planet's shadow on the rings and the rings' shadow on the planet come from the strip and the geometry as before. The ring shader changes nothing while a texel is smaller than a pixel.

## In the portrait and space views

`<wakusei-portrait>` and `<wakusei-space>` draw their bodies with the painter, which now uses the same tiles, window and table. To do this, the painter has to find which part of each body the camera sees. It is given the camera (`PaintInfo.view`) and intersects a grid of rays through the view, and a ring of points around the edge of the near side, with the body in the body's own frame. The same calculation works for an orthographic camera (the portrait) and a perspective one (the space view), with a body in the centre or to one side. A caller that gives no camera, such as chikyu-earth's space view, gets the bodies' own pictures as before.

- **A distant view downloads nothing.** A body with a disc radius under 150 device pixels is ignored, and `manifest.json` is only read when the 2048-pixel map is not sharp enough for what the camera sees. A portrait or space view that is never zoomed in reads no tile set and no tiles.
- **The portrait zooms as far as whichever of its bodies reaches furthest.** Each body is measured like a body on its own: by `extent` (the radii from the middle of the view's shorter side to its edge at zoom 1), its widest map (the finest tile level once tiles are found) and whether its surface is soft. The range is the largest of these, at least 8. So a scene with only the Earth goes to the Earth's limit, a moon beside its planet goes as far as the moon does, and a scene of bodies with no finer maps stays at 8. A line portrait goes to 50, the same limit as a body's line drawing, and the range follows the look. Before the tiles are found the range is 8, as before.
- **The space view still stops at 3, but shows more at 3.** The camera stays at least 1.05 radii from the centre of the body, and at zoom 3 it is at 1.13 radii, 0.13 radii above the ground. There a 35-degree view shows a patch about 8 percent of a radius across (about 530 km on the Earth). A texel of the finest level (16384 around) is then about two pixels wide in a view 420 pixels high, which is where the table says the detail of the Earth, Mars and the Moon runs out, so the space view has no reason to zoom further. What used to be a 2048-pixel map enlarged eight times is now level 3 tiles at their native size, four to nine of them in a view as wide as the demo's and fewer in a square one. Tiles are used where a body is drawn from its map: the Earth in both looks, and Mars, the Moon and the rest in the `painted` look (the space view's `realistic` look draws these from the shader, which has no tiles). Mercury, Pluto and the moons with tiles get what they have (a coarser level and a softer picture). Jupiter, Venus, Titan and other bodies with no finer map are as soft at 3 as before.
- **Only the body the camera is at gets a window.** A window is at most 16 tiles and about 22 MB of graphics memory (above). The other bodies in a space view are dots or discs far smaller than 150 pixels, and a body that leaves the view releases its window after 4 seconds.
- **The window follows rotation.** A body that rotates over time (in a space view at a day per second) moves under its window. The window is kept while the part in view is inside it and replaced, once the view has settled for 140 ms, when it is not. Each tile is downloaded once, and a tile that fails is not requested again until the view changes.

`element.stats.tiles` on the portrait and space view combines what their bodies' windows are doing (`requested`, `loading`, `failed`, and `shown`, the finest level now on a body, or `null`), and `element.stats.zoomMax` on the portrait is its current range. A page that uses the painter in its own scene passes the camera in `info.view` and sets the tile location with `createPainter({ tiles })`; see [In your own three.js scene](in-your-own-scene.md).

## What has not changed

- Panning keeps the body in the picture (the middle of the picture can be at most half a radius beyond the body's edge), so at deep zoom you cannot centre the parts of the rings outside the disc. The parts that cross the disc can be centred.
- The renderer's limits (4096 pixels per side, 6 million pixels), drawing on demand at no more than 30 frames a second and not drawing when out of view are all as before. `pnpm test:freeze` checks the same limits.
- The `<wakusei-space>` zoom range is still from a millionth to 3x, and the camera still stays at least 1.05 radii from the centre.
