---
title: Standing on the Moon and Mars
section: how-to
order: 33
description: Stand at a landing site on ground drawn from real elevation measurements, with the Sun and Earth in their true positions, hard shadows, and added detail that is labelled as made up.
---

`<wakusei-surface>` puts the viewer at a landing site on the Moon or Mars. The ground is drawn from a model of the real surface and lit by the Sun where it really is at the chosen moment, with shadows cast by the ground itself, under a black sky with the Earth in its true position and phase.

There are seven sites (`SURFACE_SITES`):

- **Apollo 17**, in Taurus-Littrow, a valley a few kilometres wide between mountains two kilometres high, has **measured** elevations.
- **Perseverance** (Jezero) and **Curiosity** (Gale) on Mars, and **Apollo 15**, **Apollo 16**, **Chang'e 3** (with Yutu) and **Chang'e 4** (with Yutu-2) on the Moon, have the real Sun, sky and gravity for their place and time, but **flat placeholder** ground until elevation data is added (see "More sites, Mars and the flat ground").

```ts no-run
import "@johnmorrisdotca/wakusei-planets/surface/element";

const view = document.createElement("wakusei-surface");
view.setAttribute("site", "apollo-17");
view.setAttribute("time", "1972-12-11T19:54Z"); // the landing: the Sun 13 degrees up, long shadows
view.setAttribute("tiles", "https://johnmorrisdotca.github.io/wakusei-planets/tiles/");
document.body.append(view);
```

## Controls

Drag to look around. Walk with W, A, S and D or the arrow keys at 1.4 metres a second; your eye height follows the ground, including craters. Q and E turn, + and - zoom, and Ctrl with the wheel or a pinch also zooms. Zoom changes the vertical field of view, from 8 to 100 degrees. Nothing is drawn while you are still, and no more than thirty frames a second while a key is held.

On a touch screen, one finger looks around and two fingers pinch to zoom. A walking stick at the bottom left (shown when the main pointer is a finger; force it with `stick="on"` or `"off"`) moves you: push up to go forward or sideways to step sideways. The harder you push, the faster you go, up to walking pace. The finger on the stick never turns the view. Since a touch screen has no keys, the stick is the only way to walk there. Nothing is drawn after you let go.

| Attribute | Meaning |
|---|---|
| `site` | The landing site |
| `time` | An ISO date and time, milliseconds since 1970 or `now`; the moment of landing if omitted |
| `heading`, `pitch`, `fov` | Direction (degrees clockwise from north), tilt and field of view |
| `tiles` | Where the elevation tiles are served from |
| `lang` | Language |
| `quality` | `auto` (default), `full`, `medium` or `fast` (see Performance) |
| `scale` | `auto` (default) or 0.25 to 1: the fraction of the picture's width and height at which the ground is drawn (see Performance) |
| `stick` | The walking stick |
| `objects` | `off` hides the objects at the site |
| `drive` | `on` drives the rover |
| `drive-camera` | `seat` starts in the seat |
| `drive-drag` | What dragging does in the chase view: `head` (default) or `orbit` (see below) |
| `watch`, `watch-camera`, `watch-from` | Watching the landing |
| `shadows="off"`, `detail="off"`, `exposure` | For experimenting |

## Where the elevation data comes from

`scripts/make-moon-terrain.py` makes the elevation tiles from public-domain NASA data (`NOTICE.md` lists each file, its source and its terms). Near the site it uses the 5 m elevation model from the Narrow Angle Camera on the Lunar Reconnaissance Orbiter, which is tied to the laser altimeter's measurements and accurate to about a metre in height and ten metres in position. Farther out it uses the altimeter's global map.

The data is cut into 256-sample tiles at four levels (5 m, 20 m, 80 m and 480 m between samples), with 16-bit heights. The tiles are stored as lossless WebP images that are bit-for-bit identical to the source heights (each height's two bytes are stored as two colour channels, because a browser cannot read a 16-bit image at full precision). The tiles are not in any package or repository. The GitHub Pages workflow builds them and serves them beside the demo, and the element looks there by default.

The horizon uses the real terrain. The detailed model reaches 29 kilometres from the site and the global map covers the rest, so a mountain 80 kilometres away is where it really is. The Moon's curvature is taken into account: the ground falls 29 centimetres over a kilometre, and on flat ground the horizon at eye height is two and a half kilometres away.

The ground texture is the Narrow Angle Camera's mosaic with the shading from the terrain removed. The script works backwards to find the Sun's azimuth and elevation when the images were taken (from the heights they cover), divides out that shading and keeps the ground's own brightness. The view then lights it with the Sun at the chosen moment, so the two lightings never mix.

## Lighting and shadows

The Sun and Earth positions come from the package's own ephemeris. `moonSky(lat, lon, time)` returns their azimuth and altitude, their apparent sizes and the illuminated fraction of the Earth, which is nearly the opposite of the Moon's (at full Moon the Earth is new). The ground uses the Lommel-Seeliger reflection model, which suits lunar dust (bright toward the Sun and dark toward shadow), with no atmosphere: no haze and a black sky.

The view turns NASA's Blue Marble map to show the face of Earth visible from the landing site at the chosen time. NASA's Blue Marble clouds lie over it, one still picture, not the weather of that day. To serve `earth-512.webp` and `earth-clouds-512.webp` from the package's `dist/textures/` folder, set `texture-base` to that folder's URL. While the map loads or if it fails, the view draws a blue disc with made-up clouds.

```ts
import { moonSky } from "@johnmorrisdotca/wakusei-planets/surface";

const sky = moonSky(20.1911, 30.7723, Date.UTC(1972, 11, 11, 19, 54));
console.log(`the Sun ${sky.sun.altitude.toFixed(0)} degrees up, the Earth ${sky.earth.altitude.toFixed(0)} degrees up and ${(100 * sky.earthIllumination).toFixed(0)}% lit`);
```

Shadows are hard-edged and computed in two parts. Shadows from the measured terrain are precomputed: the script stores, for every point of the 5, 20 and 80 m levels, the height of the horizon in eighteen directions (a horizon map, an image of the same size, 4.4 MB for the site). The shader reads the horizon in the Sun's direction and compares it with the Sun's altitude, so a mountain's shadow costs a single lookup. Only the added detail is ray-marched, with a short fixed number of steps toward the Sun over the elevations and nearby made-up craters, so crater rims and rocks near your feet cast sharp shadows.

## Objects at the site

At Apollo 17, the equipment left behind stands at its published positions: the descent stage of the lunar module, the flag, the ALSEP central station (the experiment package), the Surface Electrical Properties transmitter and the rover, with the rover's nine traverses drawn as a faint pair of wheel tracks along the published route. The coordinates come from the map by Haase and others (2019), credited in `NOTICE.md`.

Each object has a small button (Lunar module, Rover, Flag, ALSEP, Transmitter) that moves you a few metres from it, looking at it, with a line saying what it is and that **it was placed by this package**. The shapes are simple models made for this package (an octagonal body on four legs, a floor on four wheels, a pole), not scans. The rover stands where its last traverse ends, facing along the route (its published parking position was not available), and the wheel tracks follow a published path. Made-up craters and rocks are kept clear of the objects, and their shadows follow the current Sun. `choose(id)` does the same as pressing a button, `objects` lists them, `wakusei-surface-object` reports which was chosen and `objects="off"` hides them.

## Driving the rover

With `drive="on"` you drive the rover. It starts where its last Apollo 17 traverse ended, seen from behind and above. **W** and **S** (or the arrow keys, or the walking stick up and down) control the throttle, **A** and **D** steer, **C** switches between the chase view and the commander's seat, and dragging turns the view.

In the chase view, `drive-drag="head"` (the default) turns the view from the camera's position, like turning your head. The camera stays 6.5 m behind and 2.8 m above the rover while the ground, horizon and sky turn around it, so the rover leaves the picture as you look away and returns when you look back. `drive-drag="orbit"` (the property `driveDrag`) behaves as versions up to 0.55 did: the camera circles the rover, which stays in the same place in the picture and is seen from every side. The seat view always turns in place, and driving is the same in both. `driveView` takes the same choice as its last argument (`"head"` or `"orbit"`; the default there is `orbit`, as before). The rover is the same simple model, now with four wheels that turn and steer (all four steer, the rear pair in the opposite direction, for a tight turning circle).

The driving uses a small physics model on the same ground you walk on (the measured elevations and the made-up craters). Each wheel reads the height where it touches the ground, the rover tilts to match the four wheels and rides on a spring above their average, and where the ground drops away it falls freely under lunar gravity (1.62 m/s2), so a crest launches it and it lands on its springs. Speed follows the throttle up to about 12 km/h (the design speed is 13), lunar gravity slows it uphill, it cannot climb slopes over 25 degrees, and large rocks, the lunar module, the flag and the central station stop it. The size, gravity and speed are real; the suspension, steering, limits and rock collisions are invented.

Each wheel on the ground throws dust up and back. With no air, the grains follow clean parabolas under lunar gravity and fall without forming a cloud (the grains and their number are invented). The wheels leave two faint tracks, like those of the published traverse. While a key or the stick is held, or the rover is still rolling or settling, the simulation steps by the real time between frames, at most thirty times a second, and nothing is drawn once the rover is at rest. For tests or a sequence of images, `driveFor(seconds, input)` drives for a set time instead. `vehicle` is the rover's state and `driveCamera` the view.

`drive-model` replaces the simple shapes with a real 3D model of a rover. Give it the URL of a GLB file: `drive-model="/models/perseverance.glb"`. The file, three.js's glTF loader and its meshopt decoder are downloaded only when the rover is being driven with this attribute set. (Using a model needs all of three.js, not just the subset that the bodies use.) The model's units are metres, with +Y up and the front towards +Z. These node names are used:

| Node | Motion |
|---|---|
| `wheel-fl`, `wheel-fr`, `wheel-ml`, `wheel-mr`, `wheel-rl`, `wheel-rr` | Rotate about X as the wheels turn (a middle wheel uses the average of the two beside it) |
| `steer-fl`, `steer-fr`, `steer-rl`, `steer-rr` | Rotate about Y with the steering (the rear ones in the opposite direction) |
| `eye` or `seat-commander` | The position of the seat view |

The drive uses the model's own dimensions: the wheel positions and sizes set the wheelbase, track width and how far each wheel turns per metre, so pitch and roll follow the model's wheels. A model without `wheel-fl`, `wheel-fr`, `wheel-rl` and `wheel-rr` is rejected. It is lit by the site's Sun and casts shadows from its own meshes. `wakusei-model` (`detail.url`, `detail.nodes`) fires when the model is drawn, and `wakusei-model-error` (`detail.url`, `detail.reason`) when it cannot be loaded, in which case the simple rover stays. `driveModel` reports the loaded model.

The demo site serves NASA's Perseverance and Curiosity models (public domain, 1.0 and 1.1 MB, one file each, not in any npm package) as `models/perseverance.glb` and `models/curiosity.glb`. You can pass any model's URL, and `loadVehicleModel` from `@johnmorrisdotca/wakusei-planets/surface/model` loads one for your own use.

The site also serves the Apollo lunar rover as `models/apollo-lrv.glb` (1.0 MB). It is a scan of the replica in the Deutsches Museum, "Mondfahrzeug (Lunar Rover)" by Deutsches Museum | Digital, **CC BY-SA 4.0**, modified for this package. It is not from NASA and not public domain. It is the only file in the repository under that licence, a deliberate exception, credited on the demo's surface page and in `NOTICE.md`. Anything that adapts it must be shared under the same licence. It is in no npm package, and the code around it remains MIT.

Each of its four wheels sits in a steering pivot (`steer-fl` contains `wheel-fl`, and so on), so they roll and steer with the drive, and `seat-commander` and `seat-pilot` are the two seat viewpoints (the seat view uses `seat-commander`). The model is 3.02 m long and 1.75 m wide, with a 1.92 m wheelbase; the published figures are 3.05 m by 2.13 m and 2.29 m. The replica's proportions were kept, not stretched, and the drive uses the model's own wheelbase and track. On an Apollo site, `drive-model="/models/apollo-lrv.glb"` draws it instead of the simple shapes.

## Watching the landing

`watch="landing"` replays Apollo 17's powered descent at its real time. The Sun, Earth and shadows are those of 19:42:52 to 19:54:57 UTC on 11 December 1972, and the clock shows the time from ignition (`T+04:00`) and the mission's ground elapsed time (110:13:53). From the space view, `land(site, { watch: "landing" })` does this on arrival.

| Setting | Meaning |
|---|---|
| `watch-camera` | `lander` (default): the commander's window, starting at T+4:00. `ground`: an observer, starting at T+9:00, when the lander is two and a half kilometres up |
| `watch-from="150 0"` | The ground camera's position, as metres from the touchdown point and a bearing. The default is 150 m north, looking south, with the field of view narrowed so that the descent stage fills about a tenth of the picture at touchdown |
| `playLanding()`, `pauseLanding()` | Start and stop |
| `landingRate` | Speed (1 is real time, 12 minutes 5 seconds) |
| `landingTime` | Time in seconds; set it to jump there |

`wakusei-landing-clock` reports the time, altitude, speed and the report event that has just passed. `wakusei-landing-state` fires when the replay starts or stops, or when the rate or camera changes, with `detail` `{ t, playing, rate, camera, ended }`, so a page can track the pause state (and put it in a URL) without polling `landing`. `wakusei-landing-ended`, with `detail` `{ t, rate, camera }`, fires once when the clock reaches touchdown (T+12:05), by playing or seeking, and again only after the clock has moved away and come back.

**What is real** comes from the Apollo 17 Mission Report (NASA, JSC-07904): the table of events (ignition at 110:09:53, radar lock at T+3:35, throttle down at T+7:26, high gate at T+9:22, the first of eight landing-point redesignations, low gate at T+10:58, touchdown at T+12:05), the state at ignition (19.13 N, 48.75 E, 8.7 nautical miles up, 5,550 ft/s, heading 276 degrees) and the altitudes it gives (30,000 ft, 13,000 ft, pitchover at about 7,500 ft, manual takeover just under 300 ft, dust first seen at 60 to 70 ft, touchdown at about 3 ft/s). These events are captioned on screen as they pass.

**What is made up**: the report has no complete table, so **the altitude and speed between the reported points are a smooth curve fitted for this package**. It passes through every altitude above, covers the real ground distance, and never climbs or speeds up. The straight ground path, the window's attitude, the throttle, the engine plume and the dust it throws up (grains in lunar-gravity parabolas, from the 60 to 70 ft call-out) are also made up, as are the times of the altitude call-outs, which are when the curve reaches those altitudes (each caption says so).

The first four minutes are 514 km up-range of the terrain the package has, so the view starts at T+4:00. The descent only draws while it is playing.

The camera glides to the new view rather than cutting when the watch ends (the `watch` attribute is removed), when you start driving the rover (`drive="on"`) or when the watch camera changes (`watch-camera`, or `watch-from` moving the ground camera). The glide takes 1.1 seconds, easing in and out, and keeps its height above the ground, so it never passes under a hill. `glide="off"` cuts instead, `glide="2000"` takes 2000 milliseconds, and readers who prefer reduced motion get a cut. Pressing the view or a key ends the glide at once. `stats.gliding` says whether a glide is in progress, and `camera` is the pose of the last draw (`east`, `north`, `up` and `look`), which during a glide is between the two views.

## More sites, Mars and the flat ground

`site` is `apollo-17`, `apollo-15`, `apollo-16`, `chang-e-3`, `chang-e-4`, `perseverance` or `curiosity`. Each is the `stand` of its record in `/landing-sites`, at the same point, place and landing time, and `land(space, "perseverance")` goes to Mars and descends there. A site has a `body` (`moon` or `mars`) and a `gravity`, 1.62 or 3.71 m/s2 (`MOON_GRAVITY`, `MARS_GRAVITY`; NASA's fact sheet gives a mean of 3.73 for Mars and 3.69 at its equator, and the standing view uses 3.71). The rover and the dust fall at that rate (`driveStep` and `DustField.step` take it as their last argument, lunar gravity by default).

The demo's Standing on the surface page shows the seven sites in a row and has a Drive button. Perseverance and Curiosity drive NASA's models, and the three Apollo sites a model based on the Deutsches Museum replica. Chang'e 3 and 4 drive shapes made for this package, because NASA's 3D catalogue has no model of Yutu or Yutu-2. Only Apollo 17's landing can be watched.

**What is real on Mars**: the Sun is where the package's ephemeris puts it for the place and time, at its size as seen from Mars (about a third of a degree, `standSky`). The sky has an atmosphere: butterscotch by day (NASA describes it as hazy and reddish from suspended dust), a pale blue glow around a low Sun, and a long twilight until the Sun is about 12 degrees below the horizon. **What is chosen, not measured**: those colours, the length of twilight (`marsAir`) and the reddish tone of the ground. The Earth is only a point of light from Mars, so it is not drawn. The Moon sites keep the black sky and the Earth.

**The ground at the other six sites is a flat placeholder**, flat at the site's reference elevation (`flatTerrain`, `flatManifest`; no terrain tiles are downloaded), with no relief, craters or rocks (`detail` is ignored, since made-up relief would be relief that is not there). The view says so: "The ground here is a flat placeholder until height data is added. Nothing on it is measured." `SurfaceSite.ground` is `"flat"` for these sites and `"measured"` for Apollo 17. Elevations for them will come from published data (HiRISE or CTX on Mars, LROC or LOLA on the Moon), which has to be downloaded, so a site changes from `flat` to `measured` when its tiles are made.

## Made-up detail

Below the 5 m resolution of the data, the package adds detail of its own:

- Small craters from half a metre to twenty metres across, following the lunar size-frequency law (many small, few large). Most are old: only about one in twenty-five is fresh, with a sharp rim and a depth a fifth of its width, and three in four are worn, shallow bowls with soft rims. The larger ones are placed at half the density, and may overlap, so the ground does not look like a tray of identical stamped circles.
- Fine roughness in the dust (in the surface normals).
- Rocks, mostly smaller than 30 centimetres and none larger than a metre and a half, rounded and partly buried, lit like the ground (with lit faces a little brighter than the dust), and fewer away from fresh crater rims.

All of this is seeded from the position, so a spot always looks the same, and it fades with distance to prevent shimmering. **It is made up, not measured**, and the view says so below the ground. `detail="off"` shows only the measured ground. Your eye height follows the made-up craters too.

## Performance

The view draws once when something changes (looking, stepping, a new time), at most thirty times a second while a key is held, and not at all while still or out of view. It uses the shared renderer's canvas: one WebGL context for the page, within 6 million pixels and 4096 per side.

Most of the cost is in the fragment shader, which has three levels set by `quality`:

| `quality` | Ray march for made-up detail | Made-up craters read to |
|---|---|---|
| `full` | 56 steps over 80 m | 36 m |
| `medium` | 28 steps over 40 m | 16 m |
| `fast` | 10 steps over 14 m | none in the march |

Made-up craters beyond about 60 m only change the surface normal, never cast shadows. The default, `auto`, draws the first picture and every picture while moving at `fast`, then draws one at `full` 160 ms after the last change. If a draw takes over 120 ms it drops one level, and over 250 ms two, and `stats.quality` reports this.

On a desktop graphics card (an Apple M1 Ultra through ANGLE and Metal), every level draws in about 2 ms at 1280 by 720 and at 780 by 438, which is just the card's fixed overhead, so the levels cannot be told apart. No phone has been measured. A recent one is likely to take 15 to 30 ms for a million pixels at `full` and a cheap one 100 ms or more, which is why `auto` steps down. With software rendering (as in the tests) a 640 by 360 picture takes about 30 s at `full` and 5 s at `fast`, so the tests use small pictures and `fast`.

While the view is moving, the first few draws are also timed. A device that takes more than 24 ms for one (as a phone might) draws the ground at half the width and height (a quarter of the pixels) into a smaller buffer that is stretched to the canvas, and returns to full size one draw after the view stops. The picture is just softer during movement; `stats.scale` and `stats.scaled` report it. If your three.js module has no `WebGLRenderTarget`, the view always draws at full size. `scale="0.5"` draws everything at half size, as a low-power mode.

The ground is downloaded in stages. The first view needs 4.2 MB: the whole coarse level (80 m between samples), the finest level (5 m) over the central 4 by 4 tiles around the landing site, their textures and the finest horizon map. Every level covers the whole area from the first draw: a tile that has not arrived is filled from the coarser level, so the ground sharpens in place as more arrives, nearest first. Next come the other 5 m and 20 m tiles and horizon maps, and last the terrain beyond 80 km, which only matters for the most distant mountains. The whole site is 12.9 MB (heights 7.0 MB, texture 2.0 MB, horizon maps 3.9 MB). The element's `data-loading` attribute is `more` while tiles are still loading, `done` when finished and `failed` if one could not be downloaded (the first view still works). `stats.tiles` counts them.

## Landing from orbit

`<wakusei-space>` can take the viewer down to a site in one step. Importing `@johnmorrisdotca/wakusei-planets/surface/land` adds `land(site)`, `leave()` and the `landed` and `standing` properties to the space element. A page that does not import it downloads none of the surface view.

```ts no-run
import "@johnmorrisdotca/wakusei-planets/space/element";
import "@johnmorrisdotca/wakusei-planets/surface/land";

const space = document.querySelector("wakusei-space")!;
space.addEventListener("wakusei-landed", (event) => console.log("down at", (event as CustomEvent).detail.site));
await space.land("apollo-17");
console.log(space.landed); // "apollo-17"
await space.leave();
```

The camera goes to the Moon if it is not already there, turns to face the site and zooms to the Moon's closest zoom. Meanwhile the surface view is prepared in the background: its first 4.2 MB of ground data is downloaded, without using the page's renderer. A page has one renderer, used by one view at a time, so once the ground has arrived, the orbit view fades to black (the colour of the lunar sky) as the surface view takes over the renderer, and the ground then fades in. Readers who prefer reduced motion get a cut.

`wakusei-landing` fires when the descent starts and `wakusei-landed`, with `detail.site`, when the viewer is standing. `leave()` (or Escape on the ground) fades to black, returns the renderer to the orbit view (`resume()` on the space element), rises to a view of the whole Moon, fades in and fires `wakusei-left`. `land` resolves to the `<wakusei-surface>` element. It rejects if there is no such site, the device cannot draw 3D, the ground does not load in time (`timeout`, 20 seconds by default) or `leave` is called first, and the orbit view stays as it was. Calling `land` again for the same site returns the same view; calling it for another site cancels the first.

## Adding it to an existing space view

If your page already has a `<wakusei-space>` (with the page driving the clock and other views beside it), five lines are enough:

```ts no-run
import "@johnmorrisdotca/wakusei-planets/surface/land"; // once: adds land(), leave(), landed and standing to <wakusei-space>
const space = document.querySelector("wakusei-space")!;
document.querySelector("#land")!.addEventListener("click", () => space.land("apollo-17").catch(() => alert("The ground did not come in."))); // the ground comes from the Pages tiles by default
document.querySelector("#leave")!.addEventListener("click", () => space.leave());
for (const type of ["wakusei-landed", "wakusei-left"]) space.addEventListener(type, () => console.log(type, space.landed));
```

- **The time.** The ground shows the orbit view's time (`space.time`), read once when `land` is called, so the Sun and Earth match what was shown. It does not follow the clock afterwards: `land` starts no clock, timer or loop, only the frames of the descent and fades. `{ time: "landing" }` shows the moment of the real landing instead (with the Sun 13 degrees up), and you can give any other time as an ISO date or milliseconds. If it is night at the site then, the ground is dark.
- **Where the view goes and how it is sized.** The `<wakusei-surface>` element is placed inside the space element's shadow root and covers it (`position: absolute; inset: 0`), so it takes the space element's size: your page sizes the space element and mounts nothing else. `space.standing` returns the element, so you can set its `heading`, `pitch` or `time`, or listen to it.
- **What `leave` removes.** `leave()` removes the element and its overlay from the shadow root and returns the renderer to the space view. Nothing is left in the page, and `landed` is `null`.
- **One renderer.** While the viewer is on the surface, any other live view on the page (an Earth beside the space view, say) shows a still image, because there is one renderer per page. Hide your own controls over the space view during this time, since the ground covers it.
- **The tiles.** The default location is `https://johnmorrisdotca.github.io/wakusei-planets/tiles/`, with the first file at `moon/apollo-17/manifest.json` under it (use `{ tiles: "..." }` for another location). The six flat sites have no tiles.

## Exports

| Exports | Purpose |
|---|---|
| `WakuseiSurface` (from `surface/element`), `SURFACE_SITES` | The element and the sites |
| `moonSky`, `standSky`, `marsAir`, `localFrame` | The sky |
| `flatTerrain`, `flatManifest` | The flat placeholder ground |
| `forward`, `viewProjection`, `clampLook`, `stepOver` | The camera |
| `loadTerrain`, `tileAddress`, `groundAt`, `sampleLevel`, `decodeHeight` | Elevation data |
| `loadPlan`, `fillFromCoarser` | The download order, and what fills a tile that has not arrived |
| `madeGround`, `craterIn`, `rocksAround`, `rockMesh` | The made-up detail, with the same formulas as the shader (written once, in `src/surface/detail.ts`, and checked against each other by the tests) |
