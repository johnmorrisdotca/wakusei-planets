---
title: Troubleshooting
section: troubleshooting
order: 10
description: What to check when a body does not appear, looks plain or does not move.
---

## Nothing appears

Open the console. A line drawing needs only the element's script. Check that the tag is `<wakusei-body>` (not `wakusei-planets`) and that `body` is a name in `BODIES`.

## The shaded look is a plain ball

The body's entry point was not imported. Import `@johnmorrisdotca/wakusei-planets/jupiter` (or `/all`) beside the element.

## It shows a line drawing when I asked for shaded

The browser has no WebGL. The element sets `data-state="unavailable"` and keeps the line drawing.

## It does not move

This is by design: a picture is redrawn only when something changes. A portrait without `turn` rotates at 12 degrees a second, and a dated picture adds that rotation to its orientation. `turn="0"` keeps it still. With reduced motion turned on, rotation slows to a quarter speed.

## Two shaded bodies, one is a picture

The page has one WebGL context. The body in focus is rendered live. Use `live="hover"` to give the context to whichever body the pointer is over.

## three.js does not load from a CDN page

Use jsDelivr's `/+esm` addresses, or an import map for `three`.
