---
title: Zoom and pan
section: how-to
order: 19
description: Every view zooms and pans with drag, pinch, wheel and keys, with no controls on the page. Covers each element's zoom range and why it ends there, and how to turn built-in gestures off or add the family's control bar.
---

`<wakusei-body>`, `<wakusei-portrait>` and `<wakusei-space>` include the shared [kazoku-ui](https://github.com/johnmorrisdotca/kazoku-ui) view controls, so readers can use them without a `<kazoku-view-controls>` element or any wiring.

```html
<wakusei-body body="jupiter" look="realistic" size="420"></wakusei-body>
```

## Gestures and keys

- **Drag.** At Fit, dragging rotates the body (in the portrait, it moves the picture); when zoomed in, it pans. The surface follows the pointer.
- **Pinch.** Two fingers zoom, move and twist.
- **Wheel.** At Fit, the plain wheel scrolls the page, so the picture never traps scrolling. Ctrl, Command or Alt with the wheel zooms about the pointer; once zoomed in, the plain wheel pans.
- **Keys.** With the element focused (it gets `tabindex="0"`), the arrows rotate, `+` and `-` zoom and `0` or Home returns to Fit. A double tap toggles 2x.
- **Phones.** `touch-action` is `pan-y` at Fit, so a finger can still scroll the page, and `none` when zoomed in.

## Zoom ranges

Zooming adds no pixels: the canvas has a fixed size, within the renderer's limit of 4096 pixels per side and 6 million pixels, and zoom only scales what is drawn. The lower limit is therefore arbitrary, and the upper limit is where the picture runs out of detail.

| Element | Range | Why |
|---|---|---|
| `<wakusei-body>`, line look | 0.1x to 50x | The lower limit leaves room to see the whole body small. The line drawing is a vector SVG with detail at any scale; at 50x a single band or crater rim appears large. |
| `<wakusei-body>`, `realistic` and `painted` | 0.1x to the limit of the body's detail: at least 8x, at most 1000x | The 2048-pixel map stays sharp to about twice the size at Fit. Finer map tiles (for Mars, the Moon, the Earth and ten moons) and the shader's generated detail go further, and each body has its own limit (see the table in [Close zoom and map tiles](close-zoom.md)). In a picture with moons, the planet is a small disc in a wide frame, so the same detail is a much larger zoom: Saturn goes to 1000x. |
| `<wakusei-portrait>` | 0.1x to the detail limit of its farthest-reaching body: at least 8x, at most 1000x | Uses the same table, body by body, laying finer tiles on each body that appears large ([Close zoom and map tiles](close-zoom.md)). A body's limit is measured in the radii its picture extends from the middle of the view's shorter side at Fit, so a large body in a plain scene zooms as far as a single body, a small one further, and a scene with no finer maps stays at 8x. The range is 8x until the tiles are found. A line portrait goes to 50x, like a body's line drawing, and the range follows the look. |
| `<wakusei-space>` | a millionth to 3.6x | The lower limit takes the camera beyond Neptune at true scale (at a millionth of the Earth's size, planets are specks). The camera stays at least 1.05 radii from the centre (it is `4.1 / zoom` radii away), so zooming past about 3.9 has no effect. The upper limit, 3.6x, is where detail runs out: 0.14 radii above the ground, the finest tiles of the Earth, Mars and the Moon are about two pixels per texel. The tiles keep the picture sharp where the 2048-pixel map would be enlarged eight times. |

Set your own range with `zoom-min` and `zoom-max` on the tag. `zoom-min` is capped at 1 and `zoom-max` is at least `zoom-min`, so Fit is always within range.

```html
<wakusei-body body="mars" look="realistic" zoom-max="4"></wakusei-body>
```

## Turning gestures off, or adding the bar

`controls="none"` turns off the built-in gestures. A body with `live="off"` (a thumbnail or still image) starts without them; `controls` with no value turns them on.

To add buttons, add the control bar, which takes over while present. Apply its events with `setView` as before. It reads the element's zoom range, so you only set that once, on the tag:

```html
<wakusei-body id="planet" body="saturn" look="line" tabindex="0"></wakusei-body>
<kazoku-view-controls for="planet" address controls="advanced" speed="0"></kazoku-view-controls>
```

Point `for` at the element itself, not a box around it, or both the built-in gestures and the bar handle each drag. The bar needs the element to have a `tabindex` for keyboard control.

## View events

Every view change, from gestures or `setView`, fires `wakusei-view` on the element with `yaw`, `tilt`, `roll`, `zoom`, `panX` and `panY` (the portrait sends `zoom`, `panX` and `panY`; the space view `yaw`, `tilt` and `zoom`). The space view's `controller` is the underlying shared controller: `space.controller.set({ zoom: space.zoomFor("moon") })` moves to that distance.

## Embed page and code builder

`embed.html` zooms with dragging, pinching, Ctrl+wheel, keys and + and - buttons and records the view in its URL (a frame under 240 pixels wide or high has no room for the control bar, so it has no buttons and does not update the URL, but gestures still work): `?body=saturn&look=realistic&zoom=2` opens at 2x. The view's tilt is `vtilt`, because `tilt` is the body's pose. The [code builder](https://johnmorrisdotca.github.io/wakusei-planets/builder.html) follows the zoom of its preview, and its iframe code includes `zoom=` once you have zoomed. The element code does not, because a tag always starts at Fit.
