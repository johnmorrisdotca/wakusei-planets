---
title: The portrait builder
section: how-to
order: 7
description: Combine solar system bodies and stars in one picture, compare their sizes, and export the code or an image.
---

[The portrait builder](https://johnmorrisdotca.github.io/wakusei-planets/portrait.html) combines the Sun, planets, dwarf planets, moons and stars in one picture. All bodies are drawn in one WebGL scene, so the page uses one WebGL context however many there are.

![The Jupiter and the Galileans preset in the portrait builder.](../images/portrait-galileans.png)

A newly opened demo starts at the current time and advances 15 simulated minutes per second, enough to watch Jupiter rotate at about nine degrees per second. Pause keeps the displayed date in the link. A link with a scene date, or a reduced-motion setting, starts paused, and the clock at the top has a Play button.

## Choosing and arranging

Pick bodies on the **Bodies** tab (one button each; press it again to remove the body), or start from a preset: a family photo, the gas giants, Jupiter and the Galileans, the Earth and Moon to scale, a giant planet's limb with its main moons in an arc, or every drawn moon beside its planet. The selected body is drawn in front, with controls below the picture for its front-to-back order, size, tilt, viewing latitude and rotation.

On the **Bodies** tab, choose **Stars**. Enter a temperature in kelvin and a radius in solar radii, choose a luminosity class and optionally name the star, then press **Add star** for each star you want. Temperature sets the colour, radius the size and class the surface pattern; cells, spots and glow are illustrative. Add the Sun and choose **True scale** on the **Arrange** tab to compare the stars' radii. The **Remove** button under the picture removes the selected star.

The **Arrange** tab has two modes.

- **Auto-fit** places and sizes the bodies for you so they all fit. Layouts are a row, an arc (a gentle curve, like a group photo), a grid or **true orbit distance** (moons and planets at their real distances, with orbits drawn; with a date, at their positions then, seen from above). Sizes are **true scale** (correct relative to each other, so small bodies may be dots) or **readable** (compressed so the smallest remain visible). With moons set to **round their planet**, each planet's moons sit in a line beside it, nearest first, with their orbit rings. Dragging a body changes its place in the order.
- **Manual** keeps each body where you put it, at the size you set. Drag a body to move it; it snaps to the centres and edges of others, with a guide line (hold Alt to disable snapping). Drag empty space to pan; Centre and Fit all bring the bodies back. The mouse wheel pans vertically, and Shift+wheel horizontally. Ctrl, Command or Alt with the wheel zooms around the pointer, as in every package in the family. `[` and `]` resize the selected body, and on a touch screen you can pinch a body to resize it.

Switching to Manual keeps the positions Auto-fit chose. Switching back to Auto-fit restores the layout.

## Rotating a body

Choose the **Turn** tool (or hold Shift while dragging). The surface follows your pointer or finger: right when you drag right, up when you drag up. The arrow keys behave the same way. A body can also rotate by itself (off, slow or fast), always in its real direction (like the Earth's, a planet's surface moves from left to right).

## Light, sky and look

The **Look** tab sets the drawing style (line, realistic or painted), background (black, stars, a gradient or transparent) and the Sun's direction for the whole picture (a compass angle and how far toward you). Shadows let bodies eclipse one another, and are easiest to see with the Sun low and to the side. Names and orbit rings can be turned off. **Sky at a date** orients each body as seen from the Earth on that date, with its real pole.

Added stars keep their own orientation in a dated scene. They emit their own light and sit beside the Solar System bodies in the orbit layout.

## Keys

The arrow keys move the selected body, or rotate it with the Turn tool. `[` and `]` resize it, Page Up and Page Down move it forward and back, Home and End send it to the back and front, Delete removes it, Ctrl+Z (Command+Z) undoes and Ctrl+Shift+Z redoes. In Auto-fit, the left and right arrows change the order.

## Saving and sharing a scene

The scene is stored in the URL as `?scene=...`, so a link reproduces the picture. The **Share** tab is the family's embed panel ([Put it in your page](put-it-in-your-page.md)). It generates the code for the scene for every way of building a page (plain HTML, ES module, React, Vue, Angular, Svelte, iframe), with Copy code, Open the embed page, Read the docs and the credit line. It can also save a PNG or SVG and copy the link. A line-look scene exports as a pure vector SVG. For shaded looks, the bodies are an image inside the SVG, with the background, orbit rings and names as vectors.

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@johnmorrisdotca/wakusei-planets/portrait/+esm"></script>
<script type="module" src="https://cdn.jsdelivr.net/npm/@johnmorrisdotca/wakusei-planets/all/+esm"></script>

<wakusei-portrait scene="look:painted~jupiter_0_0_0.3_0~io_0_0_0.1_0"></wakusei-portrait>
```

`encodeScene` and `decodeScene` convert a scene to that text and back, `addBody` and `layoutPortrait` add and position bodies in code, and `portraitCode` generates the page code the builder shows.

```ts
import { addBody, addStar, defaultPortrait, encodeScene } from "@johnmorrisdotca/wakusei-planets";

const withSun = addBody({ ...defaultPortrait(), scale: "true" }, "sun");
const scene = addStar(withSun, { name: "Proxima Centauri", temperatureK: 3042, radiusSun: 0.154, luminosityClass: "V" });
console.log(encodeScene(scene));
```

`addStar` takes the same numbers as `starLook`, including optional rotation, flattening, inclination, activity, corona and variability. The encoded scene stores each star as `star:<x_y_r_spin_tilt_pitch_turn>!<percent-encoded JSON>`. Pass the whole scene text through your page's usual URL encoder when putting it in a query parameter.

## Performance

The whole scene uses one WebGL context, however many bodies it has. Nothing is drawn while the picture is at rest. While something moves, it is drawn at most thirty times a second, and nothing moves while it is out of view or in a hidden tab. With reduced motion, stars are still and Solar System bodies rotate at a quarter speed. A body's picture is fetched at the size needed and released when the body shrinks or is removed. The freeze test checks draws at rest, the shared context, graphics memory and canvas size.
