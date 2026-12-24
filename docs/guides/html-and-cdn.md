---
title: In a plain HTML page, from a CDN
section: how-to
order: 2
description: Add a planet to any page with one script tag from jsDelivr or unpkg, including a shaded one.
---

A page with no build step can load the package from a CDN. The package's tests run each snippet below in a browser, with CDN responses generated from the built package.

## From jsDelivr

When a URL ends in `/+esm`, jsDelivr bundles the package and its dependencies into one module, so one tag is enough:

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

## From unpkg

unpkg serves the package's own files, and `?module` rewrites their bare imports to unpkg URLs:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Wakusei Planets from unpkg</title>
    <script type="module" src="https://unpkg.com/@johnmorrisdotca/wakusei-planets/dist/element.js?module"></script>
  </head>
  <body>
    <wakusei-body body="saturn" look="line" size="320"></wakusei-body>
  </body>
</html>
```

## A shaded body

The shaded looks use three.js, which jsDelivr's `/+esm` also includes (it is an optional peer dependency, so a page of line drawings never loads it). Each body's shaded look is a separate file, loaded alongside the element:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>A shaded Jupiter from jsDelivr</title>
    <script type="module" src="https://cdn.jsdelivr.net/npm/@johnmorrisdotca/wakusei-planets/element/+esm"></script>
    <script type="module" src="https://cdn.jsdelivr.net/npm/@johnmorrisdotca/wakusei-planets/jupiter/+esm"></script>
  </head>
  <body>
    <wakusei-body body="jupiter" look="realistic" size="360"></wakusei-body>
  </body>
</html>
```

Multiple bodies on a page share one WebGL context: the one in focus is rendered live and the others show still images. See [looks and bodies](looks-and-bodies.md).
