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

Body ids are permanent: they are never removed or renamed in a way that breaks them. If a body is renamed, the old id still returns the same body, and `RENAMED_IDS` lists it.

Each body has a `revision` (1, 2, 3 and so on) and `revisedIn`, the version where its current line drawing first shipped. Both are in the body's facts, and `@johnmorrisdotca/wakusei-planets/revisions.json` has the full history. Revisions track the line drawing (`lineSvg(id)` with default options). Changes to the shaded look or painted maps are listed in the changelog but do not count as revisions.

```ts
import { BODIES } from "@johnmorrisdotca/wakusei-planets";

console.log(BODIES.mars.revision, BODIES.mars.revisedIn); // 1 0.1.0
```

If your pages need bodies to look exactly as they do now, pin an exact version (`"@johnmorrisdotca/wakusei-planets": "1.0.0"`, or `wakusei-planets@1.0.0` in a CDN URL) rather than a range. Old versions stay on npm and the CDN; the package does not include old drawings.

## Limits

```ts
import { BODIES } from "@johnmorrisdotca/wakusei-planets";

BODIES.pluto.kind; // "dwarf-planet"
```

- **Intended use.** Pictures, charts, teaching and stories about the sky. It is not an ephemeris for pointing a telescope or planning a flight; for that, use [JPL Horizons](https://ssd.jpl.nasa.gov/horizons/) itself, which every position here is checked against.
- **Planets** (Mercury to Neptune; VSOP87B truncated to 995 of its 35,080 terms) are within 5 arc-seconds of Horizons on 60 dates from 1800 to 2200 (the worst is Mars at 4.8), and the tests require 6 or less. The series is good from 1750 to 2250 and degrades slowly beyond. Pluto's table is within 0.2.
- **The Moon** (ELP2000-82B truncated to its 540 largest terms, with a refitted mean longitude) is within 2.47 arc-seconds on the same 60 dates; the limit is 3.24.
- **Moons** are less accurate: Jupiter's four large moons are within 0.15 degree, Saturn's seven inner ones within 2.1, Uranus's Miranda within 3 and Neptune's Nereid within 6.3. One degree of a moon's orbit is about the width of the moon on screen. [Accuracy](accuracy.md) lists each moon.
- **Minor bodies** (Vesta, Pallas, Chiron, Pholus, Halley) are within an arc-second of Horizons in the years their tables cover (Vesta and Pallas 1900 to 2100, the others 1800 to 2200; 0.5 at worst on the dates checked). Outside those years they are plain ellipses from one epoch's Horizons elements, a few degrees off a century away (and Halley is 31 degrees off in 2026 without its table, which the space view loads).
- **Dwarf planets** are within 0.2 arc-seconds of Horizons in the years their tables cover (1800 to 2200; Ceres 1900 to 2100). Outside them they are plain ellipses, good for a few years either side of June 2026. Their moons, other than Pluto's, are not checked against Horizons, and unmeasured poles are estimated (NOTICE.md says which).
- **Spacecraft** follow Horizons' record to within 1,000 km near a planet and a millionth of the distance from the Sun elsewhere. Paths after today are Horizons' predictions, not facts.
- **Star sizes** in the line-up each come from a peer-reviewed paper, with its error. WOH G64's and Stephenson 2-18's are estimates (from spectrum and brightness, and from a dust-shell fit), not measurements, and UY Scuti's distance is not a parallax. A star's surface (cells, spots, glow) is drawn for appearance and says so.
- **Nothing is guessed.** Facts without a source are omitted. [Accuracy](accuracy.md) gives each body's figure and how to run the check yourself.
- `realistic` and `painted` both use the photo maps (`painted` is kept so older pages still work). `illustrated` is the shaded drawing computed from numbers and is never the default. Saturn, Neptune and the Sun use Solar System Scope's maps (CC BY 4.0). Venus uses NASA/JPL's Magellan radar composite. Mercury uses the natural grey 8K map (Shady Tex and Solar System Scope, CC BY 4.0). Mars uses the Viking mosaic, graded toward a butterscotch ochre, with the frost in Hellas toned to the basin and the polar ice kept. Jupiter uses NASA's Cassini cylindrical map (public domain). Uranus uses Nestaeric's map (CC BY 4.0), and Saturn's poles use Nestaeric's caps (CC BY 4.0). The Earth and Moon keep their NASA maps until alternatives have been compared. The rest are the public-domain maps listed in `NOTICE.md`.
- Shaded looks need WebGL. Without it, the line drawing is shown.
- Jupiter, Saturn, Uranus and Neptune are drawn with rings, each band's opacity based on its sourced optical depth (`BodyFacts.rings[].tau`, NASA NSSDCA), so Jupiter's is a faint line and Saturn's is bold. [Looks and bodies](looks-and-bodies.md) explains the rule and its minimum.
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
