---
title: A name on the body
section: how-to
order: 7
description: Write a body's name on its globe, like a title laid over it, either turning with the body or facing you. Four looks, once or repeated, at the equator or near a pole, in the page's language and font.
---

`body-label="painted"` on `<wakusei-body>` or `<wakusei-space>` writes the body's name across its globe in the shaded looks: large letters that lie on the surface, let it show through and turn with the body, like a title laid over its subject in a film. It is off by default (the floating name beside a body remains), and nothing is drawn on a body that is too small on screen. It uses the family's shared drawing code, `@johnmorrisdotca/kazoku-ui/body-label`, so a name looks the same on this package's Earth and on chikyu-earth's.

```html
<wakusei-body body="mars" look="realistic" body-label="painted"></wakusei-body>

<wakusei-space time="2026-11-02T14:00Z" body-label="etched" body-label-repeat="both" lang="ja"></wakusei-space>
```

When enabled, the label uses **Microma JP** in the `painted` look at half strength, written once along the equator and turning with the body. A name that would run off the limb slides around the pole just far enough to keep every letter on the near side. On a lumpy moon, the band sits on a shell that clears the shape's highest point, so no letter is hidden inside the surface.

## Attributes

The attribute names are shared across the family, identical on both elements and on chikyu-earth:

| Attribute | Value |
|---|---|
| `body-label` | the look: `painted` (pale letters over the surface), `etched` (the letters lighten the surface), `outline` (only the letters' edges) or `burned` (darker letters). Absent, or anything else: no name on the body. |
| `body-label-strength` | how strongly it shows, 0 to 1; `0.5` by default |
| `body-label-repeat` | `once` (the default), `both` (two, on opposite sides, so one is always in view while the body turns) or `around` (as many as fit all round) |
| `body-label-latitude` | the band's latitude in degrees: `0` (the default) is the equator, `55` or `-55` a band near the north or the south pole; within 70 of the equator |
| `body-label-facing` | when present, the name stays facing you while the body turns beneath it |
| `body-label-font` | a CSS font family your page has loaded, instead of Microma JP |
| `body-label-fallback-font` | the family for characters missing from the font, such as kanji in Microma JP (`"Noto Sans JP"`) |
| `body-label-tone` | the colour of the letters: `auto` (the default: dark letters on a light body, pale ones on a dark body), or `light` or `dark` to force one |

The `bodyLabel` property takes the same settings as one object (`space.bodyLabel = { look: "painted", strength: 0.5, repeat: "once", latitude: 0, facing: false, font: "Microma JP", fallbackFont: "", tone: "auto" }`), or `null` for no label. When set, it overrides the attributes (the element reads them with `readNameLabel(el)` from `/painter`).

## Readable letters on every body

Pale letters disappear on pale bodies (Uranus, Venus, Saturn, the Sun, the icy moons) and dark letters on dark ones, so by default the letters take whichever tone contrasts: `body-label-tone="auto"` uses the body's mean colour (`BODIES[id].colour`), or the mean colour of Venus's Magellan map when that is drawn. Surfaces with a relative luminance above 0.5 get dark letters and darker surfaces get pale ones. Venus has dark letters over its pale clouds and pale letters over its Magellan radar map. Saturn, Uranus, the Sun, Io, Europa, Enceladus, Tethys, Dione, Rhea, Triton, Hydra, Eris and Haumea also get dark letters; Mars, the Moon, the Earth, Mercury, Jupiter, Neptune, Pluto, Ganymede, Callisto, Titan and the rest get pale ones. Strength means the same everywhere: 0.5 stands out as much on Uranus as on Mars.

Dark letters use the `burned` look and pale letters the `painted` look, so on a light body `auto` turns `painted` into `burned`. A look you name (`etched`, `burned`, `outline`) is drawn as asked, and `tone="light"` or `"dark"` forces one tone on any look (except `outline`, which has only one). For the same tone on every body, set `body-label-tone="light"` or `"dark"` (the `tone` property in `bodyLabel`). `nameTone(colour)` and `nameLabelLook(options, colour)` from `/painter` apply the same rule to plain values, and `stats.label.look` and `stats.bodyLabels.focus.look` report which look is drawn.

## Text

The text is the body's name in the element's `lang`: `EARTH` in capitals in English, `地球` in Japanese. Microma JP covers Latin letters, hiragana, katakana and Japanese punctuation; kanji use `body-label-fallback-font`, or the page's sans-serif font if none is set. When drawing through the painter yourself (`painter.make(three, "Mars", { label: { look: "painted", text: "HOME" } })`), you can use any text.

## Font

Microma JP (SIL Open Font License 1.1) is fetched once (46 kB, from kazoku-ui's copy) the first time a name is written in it, and the view redraws when it is ready. A custom `body-label-font` uses a font your page has loaded. The label looks for `fonts/MicromaJP-Regular.woff2` next to kazoku-ui's module. If your bundler leaves the font out, call `setBodyLabelFontUrl("/fonts/MicromaJP-Regular.woff2")` from `/painter` before the first name is written. Keep `OFL-Michroma.txt` and `OFL-M-PLUS-2.txt` beside the font. [NOTICE.md](../../NOTICE.md) has both credits.

## Behaviour

- The name is lit like the body, by the Sun, so a name on the night side is dark too (`light="lit"` on the space view lights it from your side, like the bodies).
- A body drawn smaller than 24 CSS pixels in radius has no name (`minRadiusPx` in `bodyLabel`), so distant dwarf planets, small moons and the whole solar system view stay unlabelled until you zoom in. Saturn's rings are outside the band. The Sun's name is drawn on its disc, fully lit.
- In the space view, a body with a painted name drops its floating name and dot: they fade out (instantly under reduced motion) and fade back when the body shrinks below the size above. `labels-always` keeps both.
- A name written once is on the far side half the time. `body-label-repeat="both"` keeps one visible, and `body-label-facing` keeps it facing you.
- Nothing is redrawn at rest, and changing a setting redraws only the one texture that holds the name. `pnpm test:freeze` covers this.
- `stats.label` on `<wakusei-body>` and `stats.bodyLabels` on `<wakusei-space>` (the number drawn, and the one on the body in view) report what is drawn: the text and, when it faces you, its rotation around the pole.

## In your own scene

With the painter, pass `label` in the context given to `make`; `setLabel` on the painting changes or removes it later, and `painting.label` reads it back. The painter lights the name from the same direction as the body, so no three.js light is needed. If you give it a subset of three.js (`setThreeLoader`), include `CanvasTexture`, `SRGBColorSpace` and `NormalBlending`; without them the body is drawn without its name, with one console warning.

```ts no-run
import * as THREE from "three";
import { painter } from "@johnmorrisdotca/wakusei-planets/painter";

const mars = painter.make(THREE, "Mars", { look: "painted", label: { look: "painted", lang: "en" } });
mars.setLabel({ look: "etched", repeat: "both", strength: 0.8 });
console.log(mars.label?.text);
```
