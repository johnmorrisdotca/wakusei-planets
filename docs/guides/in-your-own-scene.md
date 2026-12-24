---
title: In your own three.js scene
section: how-to
order: 9
description: Put the real Sun, planets, Pluto and moons into a three.js scene you already have, lit from any direction, with chikyu-earth's space view as the example.
---

`@johnmorrisdotca/wakusei-planets/painter` makes each body as an object of radius 1 that you move, scale and light in a scene of your own. It draws nothing by itself: no renderer, no loop, no clock. It is a perspective-camera version of what `<wakusei-body>` draws, so the same shaded look and the same painted maps are there.

```ts
import * as THREE from "three";
import { painter } from "@johnmorrisdotca/wakusei-planets/painter";

const scene = new THREE.Scene();
const jupiter = painter.make(THREE, "Jupiter", { look: "realistic", invalidate: () => undefined });
scene.add(jupiter.object);
jupiter.object.position.set(40, 0, 0);
jupiter.object.scale.setScalar(2);
jupiter.update({ toSun: [-1, 0, 0], ms: Date.now(), radiusPx: 120 });
console.log(scene.children.length);
```

- `look` is `realistic` or `painted`. A painted body shows the shaded look until its map arrives, then calls `invalidate` so you can redraw.
- Position and scale the object first, then call `update` on each draw. `toSun` is the unit vector toward the Sun in your scene's axes, which are taken to be equatorial J2000 with y up (x toward the vernal equinox). The body is rotated around its real pole to its real orientation at `ms`.
- `radiusPx` is the body's radius on screen in CSS pixels. A sharper picture is fetched only when it would be visible, and the large one is released a few seconds after the body shrinks.
- The Sun is a globe like the others. Pass `view` (the camera) to `update` and its glow turns to face the camera, while the globe keeps the Sun's own pole and prime meridian (about 25 days per rotation at the equator), so what you see changes with your camera angle and with time. Do not rotate the object to face the camera: `billboard` is no longer set (it used to be `true` for the Sun, which showed the same face from every direction).
- `painter.moons("Jupiter", ms)` gives each moon's position relative to its planet in planet radii, and its size, nearest first. Make a moon the same way (`painter.make(THREE, "Io")`) and place it at the planet's position plus `offset` times the planet's drawn radius.
- Pictures come from jsDelivr by default. `createPainter({ textureBase, farBase })` points to your own folder instead.
- With `view` given, a body looks round wherever it is in the picture. A perspective camera draws a sphere near the edge of a wide view as an ellipse, stretched along the line toward the centre (by 1 / cos of its angle off the line of sight, a quarter longer at 37 degrees). `update` draws the body in the vertex shaders as the ellipsoid that projects to a circle, keeping its colours, lighting and map and squeezing its rings and name to match. `round: false` in `update` keeps the camera's stretch. Without `view`, or with an orthographic camera, nothing changes.
- For close views, pass the camera to `update`: `jupiter.update({ toSun, ms, radiusPx, view: { camera, width, height } })`, with the camera matrices up to date and the size in CSS pixels. A large body then gets finer map tiles for the visible area, from the demo site's `tiles/` folder or from `createPainter({ tiles: "/tiles/" })` (`"off"` disables them; a painter with its own `textureBase` has none until you set this). `painting.tiles` reports what is loaded, and `context.onLevels` reports the tile levels the body has. Without `view`, a body is drawn from its own pictures, as before. See [Close zoom and map tiles](close-zoom.md).

The three.js you pass in needs the classes the bodies use, plus `Group`. chikyu-earth's space view takes this painter with `setBodyPainter(painter)` and draws the Sun, planets, Pluto and their moons with it (see its guide "The real planets").

`painter.credit` is `{ en, ja }`, the picture credit for this painter. Before `make`, it lists every surface picture the painter can draw. After `make`, it lists only bodies made in a look that uses the map, so a shaded Jupiter without a map adds nothing, and the Moon and Mars add no CC BY 4.0 line. While finer tiles are on a body, it also names the tile source, and for Mercury it notes that the colour comes from the CC BY 4.0 map. `picturesCredit(bodies, lang)` produces the same line for a list of bodies, from `PICTURE_CREDITS` (the table in `NOTICE.md`). Show `painter.credit` under your picture.
