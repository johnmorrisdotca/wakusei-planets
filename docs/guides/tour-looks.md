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
| `line` | A clean outline drawing with the body's key features: bands, craters, rings and their gaps, caps, the dark side dashed off. An SVG. | nothing |
| `realistic` | The photo maps, lit from the Sun's side, with the rings casting shadows. `painted` is the same maps, kept so an older page still works. Public-domain NASA, USGS and JPL imagery, or for Mercury, Jupiter, Saturn, Uranus, Neptune and the Sun a CC BY 4.0 map (`picturesCredit` writes each body's credit). The pictures in the package are 2.36 MB (66 of them). A sharper one is fetched when you zoom in, and finer map tiles for the part in view when you zoom right up, in a body, a portrait or the space view (Mars, the Moon, the Earth and ten moons: [close zoom](close-zoom.md)). | `three`, the body's entry point |
| `painted` | The same photo maps as `realistic`. | `three`, the body's entry point |
| `illustrated` | A shaded drawing from the body's colours and features, worked out in a shader. Not a default. No surface picture. | `three`, the body's entry point |

Every body has its real size relative to the others (`scale-to="jupiter"`), its axial tilt and its rotation. The Sun, Mercury, Venus, Mars, Jupiter, Saturn, Uranus, Neptune and Pluto are drawn, and so are the four other recognized dwarf planets (Ceres, Haumea, Makemake and Eris), four candidates (Orcus, Quaoar, Gonggong and Sedna), eight minor bodies (Bennu, Eros and Arrokoth, each drawn as NASA's published mesh and picture, Vesta, with Dawn's own map, Pallas, Chiron, Pholus and Halley's comet, each its own shape, size and spin) and 46 moons (the Moon, Phobos and Deimos, Amalthea, Thebe and the four Galilean moons, Saturn's seven larger moons with Hyperion, Phoebe and ten of its small ones (Pan, Daphnis, Atlas, Prometheus, Pandora, Epimetheus, Janus, Telesto, Calypso and Helene), Uranus's five, Larissa, Proteus, Triton and Nereid, Charon, Styx, Nix, Kerberos and Hydra, and Vanth, Hiʻiaka, Namaka and Dysnomia, the moons of the dwarf planets whose orbits are published with a date). The Earth is drawn like the rest in the realistic and painted looks (NASA's Blue Marble), and its line look is an outline. With `/earth` and [chikyu-earth's element](two-packages.md) imported, the outline gives way to chikyu-earth's globe with countries. The [surface-map guide](surface-maps.md) lists the mapped bodies, sources and coverage. Saturn's rings use a Cassini image.

## Cutaways

Show an interior in 2D with `look="line" cutaway="quarter"`, or open a half or a quarter of the 3D globe with `cutaway="half"` or `cutaway="quarter"`. Add `cutaway-flow` to animate the liquid outer core of Earth or the Moon, or the metallic hydrogen in Jupiter. Ten Solar System bodies have sourced interiors, and the star page offers four named stellar models. [A cutaway of the interior](cutaway.md)

![Earth in a 3D quarter cutaway](https://johnmorrisdotca.github.io/wakusei-planets/docs/images/cutaway/earth-quarter.webp)

## A star from its numbers

`<wakusei-body star="Betelgeuse" temperature-k="3650" radius-sun="1057" luminosity-class="Iab">` draws any star in 3D or as a line drawing, from a few numbers and with no catalogue: the temperature gives the colour, the radius the size beside the Sun, the luminosity class the grain of the surface, the rotation how it turns, and a flattened star such as Vega or Altair is squashed with hotter poles. Granulation boils, an active star has spots, prominences and flares, and a soft corona glows round it, all through the same shared renderer, with a cheaper `quality="low"` for weak devices. Every star says which parts are measured and which are drawn for looks: *drawn from its numbers, not a photo*. The Sun keeps its own look. See [A star from its numbers](star-look.md) and the [star page](https://johnmorrisdotca.github.io/wakusei-planets/star.html).

```ts
import { starLook } from "@johnmorrisdotca/wakusei-planets";

const vega = starLook({ name: "Vega", temperatureK: 9660, radiusSun: 2.726, oblateness: 0.113, rotationDays: 0.71 });
console.log(vega.colour, vega.parts.map((part) => part.status).join(", "));
```

## The size line-up

`<wakusei-lineup stars="bright" planets at="betelgeuse">` shows the Sun, Sirius A, Vega, Arcturus, Aldebaran, Rigel, Antares, Betelgeuse and the largest stars known (VY Canis Majoris, WOH G64, UY Scuti, Stephenson 2-18) side by side or one above the next at **true relative size**, each drawn with the star look and labelled with its radius in Suns and kilometres, its error and its paper. A slider zooms smoothly from the Sun (or the Earth, with `planets`) up to the largest star; each star turns slowly and a drag turns the one it takes hold of. Every radius is from a refereed paper that measured the star's angular diameter, or says it did not (WOH G64 and Stephenson 2-18 are estimated from brightness, UY Scuti's distance is not a parallax); where the papers disagree, the label and [the guide](size-lineup.md) say so. The demo's [size line-up page](https://johnmorrisdotca.github.io/wakusei-planets/lineup.html) saves the picture as a PNG or SVG, prints it as a poster on A4 or US Letter, and writes the code for every way of putting it in a page. The table needs no browser:

```ts
import { lineupBodies, lineupText } from "@johnmorrisdotca/wakusei-planets";

const largest = lineupBodies({ set: "largest" }).at(-1)!;
const text = lineupText(largest, "en");
console.log(`${text.name}: ${text.radius}, ${text.km}, ${text.source}`);
```

## A name on the body

`body-label="painted"` writes the body's name on its own globe, large and in capitals, lying on the surface and turning with it, as a film lays a title over the thing it names: on `<wakusei-body>` and on every body of `<wakusei-space>`, in the page's language, in Microma JP by default or a font of yours. Four looks (`painted`, `etched`, `outline`, `burned`), once or on both sides, at the equator or near a pole, turning with the body or always facing you; nothing on a body too small on the screen. Microma JP draws Latin letters and kana, with kanji drawn in the fallback font. If you host `MicromaJP-Regular.woff2` yourself, keep `OFL-Michroma.txt` and `OFL-M-PLUS-2.txt` beside it. [A name on the body](name-on-the-body.md) has the attributes.

## Two packages: this one and chikyu-earth

This package is the Sun, the planets, the dwarf planets and the moons, and where they are. [chikyu-earth](https://github.com/johnmorrisdotca/chikyu-earth) is the Earth in detail: its countries, day and night, places and satellites. Each works alone; install both and the Earth's line look becomes chikyu-earth's globe with the countries. The dependency runs one way: this package may use chikyu-earth, never the reverse. [Why two packages](two-packages.md) has the rule, a table of what lives where and how to use them together.

## As the Earth sees it

Give a body a `time` and it is drawn as the sky shows it then: its pole and rotation, how far the rings are open (Saturn's rings are edge-on in March 2025), the phase of the Moon or Venus, the Sun's direction.

The [sky events guide](sky-events.md) shows how to find the dates of the four principal lunar phases, get a phase name in English or Japanese, and calculate the Moon's age in days.

```html
<wakusei-body body="saturn" look="realistic" time="2026-11-02T12:00:00Z"></wakusei-body>
```
