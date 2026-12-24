---
title: Upgrading
section: upgrading
order: 11
description: The changes in each version that need action, and new features you may want.
---

[CHANGELOG.md](../../CHANGELOG.md) has the full list; this page covers what you need to act on. Before 1.0.0 the package was at 0.x, and a minor version could change behaviour.

## 1.0: ids and versions

Body ids are permanent: from 1.0.0, no id is removed or renamed in a way that breaks it. If a body is renamed, its old id still returns the same body, and `RENAMED_IDS` lists it.

The package follows semantic versioning:

- Patch (1.0.1): fixes that do not change any drawing.
- Minor (1.1.0): new bodies, bodies redrawn, and new options.
- Major (2.0.0): removing an id or an export, or a breaking change to the API.

A body's line drawing changes only in a minor version, and the changelog names it. Each change raises the body's `revision` by one, and `revisedIn` gives the version. `@johnmorrisdotca/wakusei-planets/revisions.json` lists every revision. Changes to the shaded and painted looks are listed in the changelog but are not counted as revisions.

```ts
import { BODIES } from "@johnmorrisdotca/wakusei-planets";

console.log(BODIES.mars.revision, BODIES.mars.revisedIn);
```

To keep a body looking exactly as it does now, pin an exact version of the package. Old versions stay on npm and the CDN; the package does not include old drawings.

## 0.55: dragging in the rover's chase view turns the camera

In the rover's chase view (`<wakusei-surface drive="on">`), dragging used to orbit the camera around the rover. Now it turns the camera in place, like turning your head, and the rover leaves the picture as you look away. To get the old behaviour, set `drive-drag="orbit"` on the element (property `driveDrag`). Direct calls to `driveView` work as before; pass `"head"` as the last argument for the new behaviour.

## 0.24: every view has built-in zoom

`<wakusei-body>`, `<wakusei-portrait>` and `<wakusei-space>` now include the shared view controls, so a plain tag responds to dragging, pinching, Ctrl+wheel and keys. A page without controls needs no changes, except that the tag is now a tab stop and dragging it rotates the body; `controls="none"` restores the old static tag. A page that adds `<kazoku-view-controls>` should point its `for` at the element itself, not a box around it, or both the element's built-in controls and the bar handle each drag. It can also drop the `zoom-min` and `zoom-max` it used to set: the bar now reads the element's range (0.1x to 8x for a shaded body, previously 1x to 5x from the bar's default; 0.1x to 50x for a line drawing; and a millionth to 3x for the space view at the time). The [zoom and pan](zoom-and-pan.md) guide explains each limit. This needs kazoku-ui 0.21.1 or later.

## From 0.4 to 0.5

No changes needed. 0.5 adds `@johnmorrisdotca/wakusei-planets/painter`: `painter.make(three, "Jupiter", { look, invalidate, ratio })` creates the Sun, a planet, Pluto or a moon as an object of radius 1 for your own perspective-camera scene, in the realistic or painted look. `orientation(id, ms)` and `moonOffset(id, ms)` give a body's pole and prime meridian, and a moon's position relative to its planet, in the same axes. See [In your own three.js scene](in-your-own-scene.md).

## From 0.3 to 0.4

No changes needed. 0.4 adds `embedCode(options, kind, settings)` and `embedCredit(options)`, which generate the code that puts a body in a page (`EMBED_KINDS`: `html`, `module`, `react`, `vue`, `angular`, `svelte`, `iframe`), and moves to kazoku-ui 0.11. With the shared view controls, the Centre button appears once you drag the body away, and panning keeps at least a quarter of the body in view.

```ts
import { EMBED_KINDS, embedCode } from "@johnmorrisdotca/wakusei-planets";

console.log(EMBED_KINDS.join(", "));
console.log(embedCode({ body: "mars", look: "line", size: 240 }, "html").split("\n")[0]);
```

## From 0.3.0 to 0.3.1

- **The Earth is drawn in every look.** In the realistic and painted looks it used to be passed to chikyu-earth's live element, which showed an empty view. This package now draws it like every other body, from NASA's Blue Marble picture. If you worked around an empty Earth, remove the workaround.
- **"To scale"** is a line-up: every body at one scale, with a magnified picture, joined by a line, for each body too small to see. The new `span-km` attribute is the half-width of a picture in kilometres.
- **Every moon works as a `body`**: `body="io"` works in every look.
- **A body cannot be dragged out of view**: at least a quarter of it stays visible, and Fit centres it.

## From 0.2 to 0.3.0

- **Dragging up now moves the surface up** in every look; before, it moved down. If you drove the view yourself and negated the tilt to compensate, remove that.
- **The Moon is now in `/all`.** It was missing, so the Moon was drawn as a plain ball.
- **Painted moons**: nine moons have painted maps, and Saturn's rings in the painted look are a Cassini picture.
- **The package's pictures grew** from 0.53 MB to 1.31 MB. If you serve the pictures yourself, copy the new ones.

## From 0.1 to 0.2.0

0.2 adds `look="painted"`: real surface maps of the planets and the Sun from public-domain imagery, small pictures first and a sharper one fetched when you zoom in (`texture-far-base` to serve it yourself). A picture that fails to load leaves the shaded look drawn.

## 0.1.0

The first release: line drawings, shaded drawings, the sky for a date and time, and one WebGL context per page. Each shaded body is its own optional entry point. Nothing to change.

## Before you upgrade

1. Read the CHANGELOG entries between your version and the new one.
2. Run your pages in a browser: a shaded body needs `three` (an optional peer, `>=0.160.0`) and its own entry point, or `/all`.
3. If you store embed code, regenerate it: `embedCode` includes the package version that generated it.
