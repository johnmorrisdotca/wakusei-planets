---
title: Colouring sheets for children
section: how-to
order: 20
description: Printable colouring sheets of the Sun, the planets and the large moons, with thick lines, real colours and three facts, on A4 or US Letter, in English and Japanese, with ready-made PDFs.
---

`/sheets` makes a printable sheet for each of the Sun, the eight planets, Pluto, the Moon, Io, Europa, Ganymede, Callisto, Titan, Triton and Charon, plus one with all the planets in a row at one scale. Each is for a child to colour: a large picture in thick black lines (outline 1.2 mm, inner lines 1 mm), a row of squares in the body's real colours with their names, and three facts in large type. The picture is drawn from the package's own data (size, tilt, rings, features), never traced or copied, and the facts are calculated from the same data.

The page around the picture (a header with the "Space Program X" brand, the package, the title and a "Name:" box, and a footer with credits, version, date and a QR code to the demo) uses kazoku-ui's print component in its `kid` type: 28 pt names, 18 pt body text and 1.2 mm lines.

## The ready-made PDFs

Every sheet is available as a one-page PDF on A4 and US Letter, in English and Japanese, built in CI from the demo and published with it: [English list](https://johnmorrisdotca.github.io/wakusei-planets/pdf/) and [Japanese list](https://johnmorrisdotca.github.io/wakusei-planets/pdf/ja.html).

## The demo

[The colouring sheets page](https://johnmorrisdotca.github.io/wakusei-planets/kids.html) shows each sheet as it prints. Pick a body (or all the planets) and a paper size, then press Print / save PDF. The browser's print dialog can save a PDF, so no PDF library is needed. The sheet uses the page's language (set with the language button in the header).

Below the preview, enter your weight on Earth and your birthday to compare scale readings, ages and next birthdays on planets and moons. Choose a host to see its moons. The [fact sheets guide](fact-sheets.md) explains how the readings are calculated.

## In your own page

```ts
import { KIDS_SHEETS, kidsFacts, kidsRoom, kidsSvg } from "@johnmorrisdotca/wakusei-planets/sheets";

console.log(KIDS_SHEETS.length, "sheets:", KIDS_SHEETS.slice(0, 4).join(", "), "...");
console.log(kidsFacts("saturn", "en").join(" "));

const room = kidsRoom("letter");
const svg = kidsSvg("saturn", { ...room, lang: "ja" });
console.log(svg.length > 1000, svg.includes("ぬってね！"));
```

`kidsSvg(id, { widthMm, heightMm, lang })` returns the sheet's picture as one SVG measured in millimetres, so it prints at true size. It needs no browser. `kidsRoom(page, orientation)` gives the space available in the page body, estimated for A4 and Letter.

To print, build the whole page with `kidsSheet`, which measures the space actually available (by briefly laying the sheet out off screen) so that the picture is drawn at its printed size:

```ts no-run
import { printCss, printSheet } from "@johnmorrisdotca/kazoku-ui/print";
import { kidsLayout, kidsSheet } from "@johnmorrisdotca/wakusei-planets/sheets";

const options = { page: "letter", language: "en" } as const;
const style = document.createElement("style");
style.textContent = printCss(kidsLayout("mars", options));
document.head.append(style);

const sheet = kidsSheet("mars", options);
document.body.append(sheet);
document.querySelector("#print")?.addEventListener("click", () => printSheet(sheet));
```

`kidsLayout` gives `printCss` the paper size, orientation (the line-up prints in landscape) and type. `page` is `a4`, `letter`, `a3` or `tabloid`.

## What's on a sheet

- **The picture.** The body's outline and main features: bands (Jupiter, Saturn, Neptune), dark regions (Moon, Mars), craters, cracks (Europa), the Earth's continents, Pluto's heart and the rings of Saturn and Uranus. Features too small to colour are enlarged or left out, and no two overlap. The Sun has rays.
- **Colour me!** Two to four squares of the body's real colours, each with its name.
- **Three facts.** For a planet: its width compared with the Earth, its rotation period and its orbital period. For a moon: its width, its orbital period and which face it turns to its planet. For the Sun: its width, rotation period and distance. Widths have three significant figures; orbital periods are calculated from the size of the orbit (Kepler's third law).
- **The line-up.** The eight planets in a row at one scale, numbered, with names listed below and three facts, including how wide the Sun would be at this scale.

The Japanese is simple and mostly hiragana, with a name's kanji in brackets after its reading.

## Tested

The sheets are tested without a browser (every sheet on every paper size in both languages: line widths, facts against the data, text fit and the line-up's scale) and in Chromium and WebKit (the page, the print copy and the printed picture size). In Chromium every sheet is also printed to PDF on A4, Letter, A3 and Tabloid, and each PDF is checked for paper size and a single page.
