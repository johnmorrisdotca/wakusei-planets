---
title: Riding along
section: how-to
order: 17
description: Attach the camera to a moving point (a moon, a planet or your own) and look at the body it orbits, straight down or toward the horizon, for a body of any radius.
---

`space.ride(target, options)` on `<wakusei-space>` puts the camera at a moving point, at its real position for the time shown, looking at the body it orbits. The camera calculation is the pure function `ridePose` in `@johnmorrisdotca/wakusei-planets/space`, so a page or test can use it too.

```ts no-run
import "@johnmorrisdotca/wakusei-planets/space/element";

const space = document.querySelector("wakusei-space")!;
space.ride("moon", { look: "horizon" });
space.ride("io");
space.ride({ at: (ms) => ({ position: [6778, 0, 0], velocity: [0, 7.66, 0] }) }, { around: "earth" });
space.ride(null);
```

A ride follows the clock. At `speed="0"` the camera stays still, so the demo starts the clock (Play) when you choose a ride, and its date box follows along through `wakusei-timechange` (see [Moons and time](moons-and-time.md)).

## What you can ride

- **A body in the view** (`"moon"`, `"sun"`, `"mars"`, ...): treated as orbiting the Earth. The camera sits at its position in the view's scale and looks at the Earth.
- **A moon** (`"io"`, `"titan"`, `"phobos"`, ...): orbits its planet. The camera sits at the moon's real position relative to the planet, in planet radii, and looks at the planet.
- **Your own point**: `{ at(ms) }` returns `{ position, velocity }` in kilometres and kilometres per second from the centre of the body it orbits, in J2000 equatorial axes (x toward the vernal equinox, y north), or `null` when it has no position then. `around` names that body (the Earth by default). The view does not care what the point is: a satellite from your own SGP4 or a probe from your own table.

`look` is `down` (straight at the body's centre, with the ground passing beneath), `horizon` (tipped forward in the direction of travel until the horizon is just above the middle) or `ahead` (facing the direction of travel with ecliptic north up, like a pilot, for flights with no ground below; `space.enterBelt()` uses it, see [the belts](belts.md)). The direction of travel is the point's velocity minus its component toward the body; for a moon it is computed from positions a second apart. `view: "follow"` instead keeps the camera at a distance from the target, looking at it (`distanceKm` for your own point; a body or moon uses the distance set by the zoom).

## Viewing from beside a moon

`space.ride("moon", { view: "beside" })` (or `space.ride("io", { view: "beside" })`, for any moon of a planet in the view) puts the camera just beyond the moon, on the side away from its planet and slightly off the line to it:

- The moon fills the foreground, with an angular radius of about 20 degrees, and the planet appears behind it at its true angular size from there (from the Moon, the Earth is about two degrees across at true scale).
- The camera starts at least 25 degrees off the line and moves further until the two discs no longer overlap, so the moon never hides the planet. Where possible it is on the Sun's side of the line, so you see the lit face.
- North stays up (the planet's north pole projected across the line of sight), so the planet appears above, below or beside the moon accordingly.
- The field of view widens until both fit across the narrower side of the view, on phones and desktops.
- Dragging swings the camera around the planet-moon line (yaw) and changes the angle off it (tilt). Zoom moves closer or further (1 is 5.8 moon radii away).

The camera glides there from where it was, and `ride(null)` glides back to the body it was looking at. The calculation is `besideMoon` in `@johnmorrisdotca/wakusei-planets/space`:

```ts
import { besideMoon } from "@johnmorrisdotca/wakusei-planets/space";

const view = besideMoon({ moon: [60.3, 0, 0], moonRadius: 0.2724, host: [0, 0, 0], hostRadius: 1, sun: [-23_000, 5000, 9000], aspect: 1.6, zoom: 1, yaw: 0, tilt: 0 });
console.log(view.distance.toFixed(2), view.separation.toFixed(0));
```

This view only works for moons; `view: "beside"` is rejected for a planet or your own point. The demo's Ride along row offers it as "Beside the Moon", which also makes a good end point for an opening pull-back from the Moon out to the Earth.

## The camera

```ts
import { ridePose } from "@johnmorrisdotca/wakusei-planets/space";

const pose = ridePose({ position: [5.9, 0, 0], velocity: [0, 1, 0], radius: 1, look: "down", yaw: 0, tilt: 0, zoom: 1 });
console.log(pose.forward.map((n) => n.toFixed(2)).join(","), pose.bodyRadiusDegrees.toFixed(1));
```

`position` and `velocity` are in any unit, from the centre of the body, and `radius` is the body's radius in the same unit: radii of Jupiter and `radius: 1`, or kilometres and `radius: 69911`, make the same camera. The pose is the camera's place, the unit directions it looks and has up, the field of view (60 degrees at zoom 1, narrower with `zoom`), and the body's angular radius from there.

Dragging looks around from the camera's position, like turning your head: dragging right turns the camera left and dragging up tilts it down, so the ground follows the pointer, moving about one and a half pixels per pixel dragged at any zoom.

## Changing and stopping

Calling `ride` again glides from the old camera to the new one in just over a second (with `smooth: false` or reduced motion, it jumps). `ride(null)` ends the ride and returns the camera to the body it was looking at. While you ride, the ridden body and the body it orbits are not labelled. A point that cannot be positioned fires `wakusei-ride-lost` once, and the normal camera is used. `space.riding` says what is being ridden, and `stats.ride` reports `riding`, `lost` and `gliding`.

## When it redraws

The view redraws only when something changes, at most 30 times a second. During a ride the picture changes constantly, so the redraw rate follows how many pixels a second the picture moves (ground speed under the camera divided by height, times the focal length in pixels, times the clock speed), from 1 to 30 times a second. Nothing is drawn while paused or out of view. With reduced motion there is one update a second and no glide. `pnpm test:freeze` and `e2e/space.demo.ts` test each of these.
