---
title: Upgrading
section: upgrading
order: 11
description: What changed in each version that you must act on, and what is new that you may want.
---

Read [CHANGELOG.md](../../CHANGELOG.md) for the full list; this page says what to act on. Before 1.0.0 the package was at 0.x, and a minor version could change behaviour.

## 1.0: ids and versions

A body id is a promise: from 1.0.0 no id is removed, and none is renamed so that it stops working. If a body is renamed, its old id still gives the same body, and `RENAMED_IDS` lists it.

The package follows semantic versioning:

- Patch (1.0.1): fixes that do not change any drawing.
- Minor (1.1.0): new bodies, bodies redrawn, and new options.
- Major (2.0.0): removing an id or an export, or a breaking change to the API.

A body's line drawing changes only in a minor version, and the changelog names it. Each time it does, the body's `revision` goes up by one and `revisedIn` says the version. Every revision is listed in `@johnmorrisdotca/wakusei-planets/revisions.json`. The shaded and painted looks are not counted as revisions, but the changelog names a change to them.

```ts
import { BODIES } from "@johnmorrisdotca/wakusei-planets";

console.log(BODIES.mars.revision, BODIES.mars.revisedIn);
```

To keep a body looking exactly as it does now, pin one exact version of the package. Old versions stay on npm and on the CDN, and the package does not carry old drawings.

## 0.55: a drag in the rover's chase view turns your head

In the rover's chase view (`<wakusei-surface drive="on">`) a drag used to take the camera round the rover; now it turns the view where the camera is, like turning your head, and the rover leaves the picture as you look away. Nothing to change unless you want the old look-around: set `drive-drag="orbit"` on the element (property `driveDrag`). If you call `driveView` yourself it works as before; pass `"head"` as its last argument for the new look.

## Unreleased: every view zooms by itself

`<wakusei-body>`, `<wakusei-portrait>` and `<wakusei-space>` now carry the shared view controls, so a plain tag takes a drag, a pinch, Ctrl and the wheel, and the keys. Nothing to change for a page with no controls, except that a tag is now a tab stop and a drag on it turns the body; `controls="none"` brings back the old still tag. A page that adds `<kazoku-view-controls>` should point its `for` at the element itself (not at a box round it), or the element's hands and the bar's both handle a drag, and it can drop the `zoom-min` and `zoom-max` it used to write: the bar reads the element's range, now 0.1x to 8x for a shaded body (it was 1x to 5x on the bar's default), 0.1x to 50x for a line drawing and a millionth to 3x for the space view. The [zoom and pan](zoom-and-pan.md) guide has the reason for each end. This needs kazoku-ui 0.21.1 or later.

## From 0.4 to 0.5

Nothing to change. 0.5 adds `@johnmorrisdotca/wakusei-planets/painter`: `painter.make(three, "Jupiter", { look, invalidate, ratio })` makes the Sun, a planet, Pluto or a moon as an object of radius 1 for a perspective-camera scene of your own, in the realistic or the painted look. `orientation(id, ms)` and `moonOffset(id, ms)` give a body's pole and prime meridian, and a moon's place from its planet, in the same axes. See [In your own three.js scene](in-your-own-scene.md).

## From 0.3 to 0.4

Nothing to change in what you wrote. 0.4 adds `embedCode(options, kind, settings)` and `embedCredit(options)`, which write the code that puts a body in a page (`EMBED_KINDS`: `html`, `module`, `react`, `vue`, `angular`, `svelte`, `iframe`), and moves to kazoku-ui 0.11. If you use the shared view controls, the Centre button appears once the body is dragged away, and a pan keeps a quarter of the body in sight.

```ts
import { EMBED_KINDS, embedCode } from "@johnmorrisdotca/wakusei-planets";

console.log(EMBED_KINDS.join(", "));
console.log(embedCode({ body: "mars", look: "line", size: 240 }, "html").split("\n")[0]);
```

## From 0.3.0 to 0.3.1

- **The Earth draws in every look.** In the realistic and painted looks it used to be handed to chikyu-earth's own live element and showed an empty view. It is now drawn by this package like every other body, from NASA's Blue Marble picture. If you had worked round an empty Earth, remove the workaround.
- **"To scale"** is a lineup: every body at one scale, a magnified picture joined by a line for each body too small to see. The new attribute `span-km` is the half-width of a picture in kilometres.
- **Every moon is a `body`**: `body="io"` works in every look.
- **A body cannot be dragged out of its view**: a quarter of it always stays in, and Fit centres it.

## From 0.2 to 0.3.0

- **A drag up now moves the surface up**, in every look. It moved it down. If you drove the view yourself and turned the tilt's sign to compensate, take that out.
- **The Moon is in `/all`**: it was left out, so the Moon was drawn as a plain ball.
- **Painted moons**: nine moons have painted maps, and Saturn's rings in the painted look are a Cassini picture.
- **The package's pictures grew** from 0.53 MB to 1.31 MB. If you serve the pictures yourself, copy the new ones.

## From 0.1 to 0.2.0

0.2 adds `look="painted"`: real surface maps of the planets and the Sun from public-domain imagery, small pictures first and a sharper one fetched when you zoom in (`texture-far-base` to serve it yourself). A picture that fails to load leaves the shaded look drawn.

## 0.1.0

The first release: line drawings, shaded drawings, the sky for a date and time, and one WebGL context per page. Each shaded body is its own optional entry point. Nothing to change.

## Before you move

1. Read the CHANGELOG between your version and the new one.
2. Run your pages in a browser: a shaded body needs `three` (an optional peer, `>=0.160.0`) and its own entry point, or `/all`.
3. If you store embed code, write it again: `embedCode` writes the version of the package it was made with.
