---
title: Which face of a body the view looks at
section: how-to
order: 21
description: "Find which longitude and latitude of the centred body are under the camera, and turn the view to bring a point there, in the space view or on a body picture, for example to keep a card picture in step with the main view."
---

`<wakusei-space>` and `<wakusei-body>` rotate the centred body with a yaw and a tilt. Those two numbers do not tell you which part of the surface you are seeing, because a camera fixed relative to the stars sees the
body turn beneath it. `subCameraPoint()` returns that point as a longitude (east) and latitude (north) in the body's own fixed frame, and `faceTo({ lon, lat })` does the reverse.

```ts no-run
import type { WakuseiSpace } from "@johnmorrisdotca/wakusei-planets/space/element";

const space = document.querySelector<WakuseiSpace>("wakusei-space")!;
space.goTo("moon", { smooth: false });
space.faceTo({ lon: 30.8, lat: 20.2 }, { smooth: false });
console.log(space.subCameraPoint(), space.stats.camera.sub);
```

| Call | On | Means |
|---|---|---|
| `subCameraPoint()` | `<wakusei-space>` | The point of the centred body under the camera, `{ lon, lat }`, at the time shown. Beside a moon (how moons are visited), it is the point under the line from the moon's centre to the camera. `null` while riding along with anything else. |
| `faceTo(point, { smooth })` | `<wakusei-space>` | Rotates the view around the body to put the point under the camera, keeping the zoom, with a glide (instant with `smooth: false` or reduced motion). Beside a moon, the camera must stay beyond the moon and off the line to its planet, so it gets as close to the point as the view allows. The angle off that line grows in one-degree steps, so a point can be missed by a degree or so, and points on the planet-facing side by much more. Returns `false` while riding along with anything else. |
| `stats.camera.sub` | `<wakusei-space>` | The same point as of the last draw, for tests and readouts. |
| `subCameraPoint()` | `<wakusei-body>` | The point at the centre of the picture, taking into account the date's pose (or the portrait pose) and the view's turn, tilt and roll. `undefined` for a star. |
| `faceTo(point, { smooth })` | `<wakusei-body>` | Turns the body to put the point in the middle, as `goToPlace` does for a named place. |

The pure functions `subCameraPoint(body, view, centre, anchor, time)` and `faceView(body, face, centre, anchor, time, from)` in `/space` are for pages or servers that work with the numbers directly.

## How it is calculated

The view aims the camera along the Earth-fixed direction of the `center` minus the yaw and tilt, as oriented against the stars when the camera was last pointed (the anchor). That direction is then converted into
the body's frame, using its pole and prime meridian at the time shown, which account for its rotation and, for the Moon, the fact that its prime meridian is defined by the line to the Earth. So the Moon seen from the Earth's side
has its sub-Earth point at longitude 0, while Mars turns 14.6 degrees an hour under a camera fixed to the stars.

## Keeping a card picture in step with the view

Read the view with `subCameraPoint()` and pass it to the picture with `faceTo`; when the reader drags the picture, read its `subCameraPoint()` and pass it back to the view. Keep a flag for which side
started the change so the two do not loop, and update the other only when the point has moved by about half a degree, so that nothing is drawn at rest.

## Performance

Both calls are a few vector operations. `faceTo` performs the same glide as `goToPlace` and draws nothing extra. Nothing runs on a timer.
