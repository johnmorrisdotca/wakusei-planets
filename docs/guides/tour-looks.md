---
title: Looks, cutaways and stars
section: explanation
order: 14
description: The looks, cutaways, a star from its numbers, the size line-up, a name on the body, the two packages and the sky as the Earth sees it.
---

[日本語](ja/tour-looks.md)

## Looks

| Look | What it is | Needs |
|---|---|---|
| `line` | A clean outline drawing with the body's key features: bands, craters, rings and their gaps, polar caps, and a dashed dark side. An SVG. | nothing |
| `realistic` | The photo maps, lit from the Sun's side, with the rings casting shadows. `painted` is the same maps, kept so older pages still work. The maps are public-domain NASA, USGS and JPL imagery, except for Mercury, Jupiter, Saturn, Uranus, Neptune and the Sun, which use CC BY 4.0 maps (`picturesCredit` gives each body's credit). The package's pictures take 2.36 MB (66 of them). A sharper one is fetched when you zoom in, and finer map tiles for the visible area when you zoom in very close, for a body, portrait or space view (Mars, the Moon, the Earth and ten moons: [close zoom](close-zoom.md)). | `three`, the body's entry point |
| `painted` | The same photo maps as `realistic`. | `three`, the body's entry point |
| `illustrated` | A shaded drawing computed in a shader from the body's colours and features, with no surface picture. Never the default. | `three`, the body's entry point |

Every body has its real size relative to the others (`scale-to="jupiter"`), its axial tilt and its rotation. These bodies are drawn:

- The Sun, Mercury, Venus, Mars, Jupiter, Saturn, Uranus, Neptune and Pluto.
- The four other recognized dwarf planets (Ceres, Haumea, Makemake and Eris) and four candidates (Orcus, Quaoar, Gonggong and Sedna).
- Eight minor bodies: Bennu, Eros and Arrokoth (drawn with NASA's published meshes and pictures), Vesta (with Dawn's map), and Pallas, Chiron, Pholus and Halley's comet (each with its own shape, size and spin).
- 46 moons: the Moon, Phobos and Deimos, Amalthea, Thebe and the four Galilean moons, Saturn's seven larger moons plus Hyperion, Phoebe and ten small ones (Pan, Daphnis, Atlas, Prometheus, Pandora, Epimetheus, Janus, Telesto, Calypso and Helene), Uranus's five, Larissa, Proteus, Triton and Nereid, Charon, Styx, Nix, Kerberos and Hydra, and Vanth, Hiʻiaka, Namaka and Dysnomia (the dwarf planets' moons whose orbits have been published with an epoch).

In the realistic and painted looks the Earth uses NASA's Blue Marble, and its line look is an outline. If you import `/earth` and [chikyu-earth's element](two-packages.md), chikyu-earth's globe with countries replaces the outline. The [surface map guide](surface-maps.md) lists the mapped bodies, sources and coverage. Saturn's rings use a Cassini image.

## Cutaways

Show an interior in 2D with `look="line" cutaway="quarter"`, or cut away half or a quarter of the 3D globe with `cutaway="half"` or `cutaway="quarter"`. Add `cutaway-flow` to animate the liquid outer core of the Earth or Moon, or Jupiter's metallic hydrogen. Ten Solar System bodies have interiors based on published sources, and the star page offers four named stellar models. [A cutaway of the interior](cutaway.md)

![Earth in a 3D quarter cutaway](https://johnmorrisdotca.github.io/wakusei-planets/docs/images/cutaway/earth-quarter.webp)

## A star from its numbers

`<wakusei-body star="Betelgeuse" temperature-k="3650" radius-sun="1057" luminosity-class="Iab">` draws any star in 3D or as a line drawing from a few numbers, with no catalogue. Temperature sets the colour, radius the size relative to the Sun, luminosity class the surface grain and rotation the spin, and a flattened star such as Vega or Altair is drawn oblate with hotter poles. The granulation moves, an active star has spots, prominences and flares, and a soft corona surrounds it, all drawn by the same shared renderer, with a cheaper `quality="low"` for weak devices. Every star says which parts are measured and which are drawn for appearance: *drawn from its numbers, not a photo*. The Sun keeps its own look. See [A star from its numbers](star-look.md) and the [star page](https://johnmorrisdotca.github.io/wakusei-planets/star.html).

```ts
import { starLook } from "@johnmorrisdotca/wakusei-planets";

const vega = starLook({ name: "Vega", temperatureK: 9660, radiusSun: 2.726, oblateness: 0.113, rotationDays: 0.71 });
console.log(vega.colour, vega.parts.map((part) => part.status).join(", "));
```

## The size line-up

`<wakusei-lineup stars="bright" planets at="betelgeuse">` shows the Sun, Sirius A, Vega, Arcturus, Aldebaran, Rigel, Antares, Betelgeuse and the largest known stars (VY Canis Majoris, WOH G64, UY Scuti, Stephenson 2-18), in a row or a column at **true relative size**. Each is drawn with the star look and labelled with its radius in Suns and kilometres, its error and its source paper. A slider zooms smoothly from the Sun (or the Earth, with `planets`) to the largest star; the stars turn slowly, and dragging one turns it. Every radius comes from a peer-reviewed paper that measured the star's angular diameter, or the label says it was not measured (WOH G64 and Stephenson 2-18 are estimated from brightness, and UY Scuti's distance is not a parallax). Where the papers disagree, the label and [the guide](size-lineup.md) say so. The demo's [size line-up page](https://johnmorrisdotca.github.io/wakusei-planets/lineup.html) saves the picture as a PNG or SVG, prints it as a poster on A4 or US Letter and generates the code for every way of adding it to a page. The table needs no browser:

```ts
import { lineupBodies, lineupText } from "@johnmorrisdotca/wakusei-planets";

const largest = lineupBodies({ set: "largest" }).at(-1)!;
const text = lineupText(largest, "en");
console.log(`${text.name}: ${text.radius}, ${text.km}, ${text.source}`);
```

## A name on the body

`body-label="painted"` writes a body's name across its globe in large capitals that lie on the surface and turn with it, like a film title laid over its subject. It works on `<wakusei-body>` and on every body in `<wakusei-space>`, in the page's language, in Microma JP by default or your own font. There are four looks (`painted`, `etched`, `outline`, `burned`); the name can appear once or on both sides, at the equator or near a pole, turning with the body or always facing you. Bodies too small on screen get none. Microma JP covers Latin letters and kana; kanji use the fallback font. If you host `MicromaJP-Regular.woff2` yourself, keep `OFL-Michroma.txt` and `OFL-M-PLUS-2.txt` beside it. [A name on the body](name-on-the-body.md) lists the attributes.

## Two packages: this one and chikyu-earth

This package covers the Sun, planets, dwarf planets and moons, and where they are. [chikyu-earth](https://github.com/johnmorrisdotca/chikyu-earth) covers the Earth in detail: countries, day and night, places and satellites. Each works on its own; with both installed, the Earth's line look becomes chikyu-earth's globe with countries. The dependency goes one way: this package may use chikyu-earth, never the reverse. [Why two packages](two-packages.md) explains the rule, lists what lives where and shows how to use them together.

## As the Earth sees it

Give a body a `time` and it is drawn as seen from the Earth then: its pole and rotation, how far its rings are open (Saturn's are edge-on in March 2025), the phase of the Moon or Venus and the direction of the Sun.

The [sky events guide](sky-events.md) shows how to find the dates of the four principal lunar phases, get a phase name in English or Japanese, and calculate the Moon's age in days.

```html
<wakusei-body body="saturn" look="realistic" time="2026-11-02T12:00:00Z"></wakusei-body>
```
