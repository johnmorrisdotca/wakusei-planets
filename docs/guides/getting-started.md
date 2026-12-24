---
title: Getting started
section: tutorial
order: 1
description: Put a planet on a page, tilt it, and let the reader turn it, in about five minutes.
---

This guide puts Saturn on a page and lets the reader rotate, tilt and zoom it. You need a text editor and a browser. There is nothing to install: the page loads the package from a CDN.

![The documentation site: a search box, the entry points, the guides in sections and every export with its example.](../images/docs-site.png)

## 1. A page with a planet

Save this as `saturn.html` and open it. The `<wakusei-body>` tag is the body, and the script above it defines the tag.

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Wakusei Planets from jsDelivr</title>
    <script type="module" src="https://cdn.jsdelivr.net/npm/@johnmorrisdotca/wakusei-planets/element/+esm"></script>
  </head>
  <body>
    <wakusei-body body="saturn" look="line" size="320"></wakusei-body>
  </body>
</html>
```

`body` is the body's name: `sun`, `mercury`, `venus`, `earth`, `mars`, `jupiter`, `saturn`, `uranus`, `neptune`, `pluto`, the dwarf planets `ceres`, `orcus`, `haumea`, `quaoar`, `makemake`, `gonggong`, `eris` and `sedna`, the minor bodies `vesta`, `pallas`, `chiron`, `pholus` and `halley`, `moon` or another planet's moon. `look="line"` is a clean outline drawing, an SVG that needs nothing else. The disc is tilted at Saturn's axial tilt, 26.73 degrees, and the rings are open as seen by a viewer above the north pole. `size` is the width in pixels.

## 2. Let the reader rotate it

The tag already lets the reader rotate and zoom: drag to rotate; pinch, or Ctrl with the wheel, to zoom (the plain wheel still scrolls the page); and use the arrow, `+` and `-` keys when it has focus. [Zoom and pan](zoom-and-pan.md) explains the zoom range. To add buttons, a slider and a view saved in the URL, add the shared [kazoku-ui](https://github.com/johnmorrisdotca/kazoku-ui) view controls beside it, pointed at the tag, and pass their output to the body with one listener:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Wakusei Planets with the shared controls</title>
    <script type="module">
      import "https://cdn.jsdelivr.net/npm/@johnmorrisdotca/kazoku-ui/view-controls/define/+esm";
      import "https://cdn.jsdelivr.net/npm/@johnmorrisdotca/wakusei-planets/element/+esm";

      const body = document.querySelector("wakusei-body");
      document.querySelector("kazoku-view-controls").addEventListener("kazoku-viewchange", (event) => {
        body.setView(event.detail);
      });
    </script>
  </head>
  <body>
    <wakusei-body id="planet" body="saturn" look="line" size="420" tabindex="0"></wakusei-body>
    <kazoku-view-controls for="planet" address controls="advanced" speed="0"></kazoku-view-controls>
  </body>
</html>
```

`setView(view)` takes the controls' camera: `yaw` rotates the body about its own pole, `tilt` tips the pole toward or away from you, `roll` rotates the picture clockwise about the line of sight, `zoom` scales it, and `panX` and `panY` move it that many CSS pixels from the centre. A line drawing is redrawn immediately; a shaded one is redrawn by the shared renderer, at most thirty times a second and only while it moves. While the control bar is present it takes over the tag's own gestures and reads its zoom range (`zoom-min` and `zoom-max` on the tag).

The surface follows the pointer when you drag. To keep the exact point you touched under the pointer, give the bar the disc's radius in pixels: `controls.setAttribute("grab-radius", String(Math.round(body.discRadius)))`. `discRadius` is the radius of the body's disc on screen, which changes with the element's size and with `scale-to`. Without the bar, the tag does this itself.

## 3. Next steps

- Shade it, using real colours and features: [looks and bodies](looks-and-bodies.md).
- Show a planet's moons where they are on a date: [moons and time](moons-and-time.md).
- Use it from a bundler or a framework: [bundlers](bundlers.md) and [frameworks](frameworks.md).
- Add it to someone else's page without writing a script: [embed in an iframe](embed-in-an-iframe.md).
- Draw it on a server, or with types: [TypeScript and Node](typescript-and-node.md).
- If something does not appear: [troubleshooting](troubleshooting.md).
