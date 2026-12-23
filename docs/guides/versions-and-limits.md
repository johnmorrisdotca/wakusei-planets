---
title: Versions and limits
section: explanation
order: 16
description: Versions, limits, accessibility, browser and runtime support, languages and architecture.
---

[日本語](ja/versions-and-limits.md)

## Versions

From 1.0.0 the package follows [semantic versioning](https://semver.org/):

| Version | What changes in it |
| --- | --- |
| Patch (1.0.**1**) | Fixes that do not change any drawing. |
| Minor (1.**1**.0) | New bodies, bodies redrawn, and new options. A redrawn body is always named in the [changelog](../../CHANGELOG.md), and its `revision` goes up in `revisions.json`. |
| Major (**2**.0.0) | Removing a body id or an export, or a breaking change to the API. |

A body id is a promise: it is never removed, and never renamed so that it stops working. If a body is renamed, the old id still gives the same body, and `RENAMED_IDS` lists it.

Each body has a `revision` (1, 2, 3 and on) and `revisedIn`, the version where its current line drawing first shipped. Both are in the body's facts, and `@johnmorrisdotca/wakusei-planets/revisions.json` holds the whole history. A revision follows the line drawing (`lineSvg(id)` with its default options). A change to the shaded look or to the painted maps is named in the changelog, but is not counted as a revision.

```ts
import { BODIES } from "@johnmorrisdotca/wakusei-planets";

console.log(BODIES.mars.revision, BODIES.mars.revisedIn); // 1 0.1.0
```

If your pages need a body to look exactly as it does today, pin an exact version (`"@johnmorrisdotca/wakusei-planets": "1.0.0"`, or `wakusei-planets@1.0.0` in a CDN address) rather than a range. Old versions stay on npm and on the CDN. The package does not keep old drawings inside itself.

## Limits

```ts
import { BODIES } from "@johnmorrisdotca/wakusei-planets";

BODIES.pluto.kind; // "dwarf-planet"
```

- **What it is for.** Pictures, charts, teaching and stories about the sky. It is not an ephemeris for pointing a telescope or planning a flight: for that use [JPL Horizons](https://ssd.jpl.nasa.gov/horizons/) itself, which every position here is checked against.
- **The planets** (Mercury to Neptune, VSOP87B cut to 995 of its 35,080 terms) are within 5 arc-seconds of Horizons on 60 dates from 1800 to 2200, Mars the worst at 4.8, and the tests hold each to 6 or less; the series is good for the years 1750 to 2250 and slowly worse beyond. Pluto's table is within 0.2.
- **The Moon** (ELP2000-82B cut to its 540 largest terms, with a refitted mean longitude) is within 2.47 arc-seconds on the same 60 dates, held to 3.24.
- **The moons** are less exact: Jupiter's four big moons are within 0.15 degree and Saturn's seven inner ones within 2.1, Uranus's Miranda within 3 and Neptune's Nereid within 6.3; one degree on a moon's orbit is about the width of the moon on a screen. [Accuracy](accuracy.md) has each moon's number.
- **The minor bodies** (Vesta, Pallas, Chiron, Pholus, Halley) are within an arc-second of Horizons in the years their tables cover (Vesta and Pallas 1900 to 2100, the others 1800 to 2200; 0.5 at the worst on the dates checked); outside them they are plain ellipses from Horizons' elements of one epoch, a few degrees off a century away (and Halley's 31 degrees off in 2026 without its table: the space view loads it).
- **The dwarf planets** are within 0.2 arc-seconds of Horizons in the years their tables cover (1800 to 2200, Ceres 1900 to 2100); outside them the positions are plain ellipses, good for a few years either side of June 2026. Their moons other than Pluto's are not checked against Horizons, and a dwarf planet's pole is estimated where it is not measured (NOTICE.md says which).
- **The spacecraft** follow Horizons' own record, within 1,000 km near a planet and elsewhere a millionth of the distance from the Sun; a path after today is Horizons' prediction, not a fact.
- **Star sizes** in the line-up are each from a refereed paper, with the paper's error; WOH G64's and Stephenson 2-18's are estimated (from the spectrum and the brightness, and from a dust-shell fit) and not measured, and UY Scuti's distance is not a parallax. A star's surface (cells, spots, glow) is drawn for looks and says so.
- **Nothing is guessed.** A fact with no source is left out. [Accuracy](accuracy.md) has each body's number and how to run the check yourself.
- `realistic` and `painted` are the photo maps (`painted` is the same maps, so an older page still works). `illustrated` is the shaded drawing from the numbers, and it is not a default. Saturn, Neptune and the Sun use Solar System Scope's maps (CC BY 4.0). Venus uses NASA/JPL's Magellan radar composite. Mercury uses the natural grey 8K map (Shady Tex and Solar System Scope, CC BY 4.0). Mars stays on the Viking mosaic, graded toward a butterscotch ochre, with the frost in Hellas toned to the basin and the polar ice left. Jupiter uses NASA's Cassini cylindrical map (public domain). Uranus uses Nestaeric's map (CC BY 4.0), and Saturn's poles use Nestaeric's caps (CC BY 4.0). The Earth and the Moon stay on their NASA maps until those have been compared. The rest are the public-domain maps in `NOTICE.md`.
- A shaded look needs WebGL. Without it the line drawing is drawn.
- Jupiter, Saturn, Uranus and Neptune have their rings drawn, each band's opacity from its sourced optical depth (`BodyFacts.rings[].tau`, NASA NSSDCA): Jupiter's is a faint line, Saturn's is bold. [Looks and bodies](looks-and-bodies.md) has the rule and its floor.
- A portrait with no `turn` turns at 12 degrees a second, backwards when the body turns backwards. A picture with a date keeps that orientation and adds the same turn. `turn="0"` stays still.
- Pictures for the realistic and painted looks are 2.36 MB in the package (66 pictures); a sharper picture is fetched when you zoom in.

## Accessibility

- Every `<wakusei-body>` is an image with an accessible name from its body and look, such as "Saturn, line drawing", or the Japanese name with `lang="ja"`.
- A reader who prefers reduced motion gets a quarter of the turn. `turn="0"` is the only stop.
- A body can be turned, tipped, zoomed and panned with the keyboard, and the view controls are at least 48 pixels.
- Names and labels are in English, Japanese and French (`lang="ja"`, `lang="fr"`).

```html
<wakusei-body body="saturn" look="line" lang="ja" size="320"></wakusei-body>
```

## Browser and runtime support

- The package needs Node 24 or later. The pure side runs in Node and in any current browser; the element needs a current browser.
- The shaded looks need WebGL and `three` `>=0.160.0` (an optional peer).
- The tests run the demo in Chromium and WebKit, at a phone's width and a desk's, and draw WebGL in software.

## Languages

The names and labels in the element are in English, Japanese and French (`lang`), and the demo's words and every guide are in English and Japanese: each guide in [docs/guides](.) has a twin in [docs/guides/ja](ja/getting-started.md), one language to a page.

```ts
import { lineSvg } from "@johnmorrisdotca/wakusei-planets";

console.log(lineSvg("saturn", { size: 160, lang: "ja" }).includes("土星"));
```

Japanese and French names and labels need only the `lang` attribute (`fr` and `fr-CA` both give French); the SVG string takes the same option. A moon, comet, asteroid or place with no French name of its own keeps its English name in French.

## Architecture

The lowest layers are pure and import with no browser: the facts, the positions, the pose and the line drawing. The shaded looks are one entry point for each body, registered by name, and every `<wakusei-body>` shares one WebGL context through kazoku-ui. [Architecture](architecture.md) has the layers.

```ts
import { portrait } from "@johnmorrisdotca/wakusei-planets";

const pose = portrait("uranus");
console.log(pose.pole.length);
```
