---
title: Moons and time
section: how-to
order: 8
description: A planet with its moons where they are at a given date and time, and fast-forwarding time.
---

Add `moons` to a planet with a `time` to draw its moons on their orbits where they are then, as seen from the Earth. The orbits are fitted to JPL Horizons positions and are within a degree or two along the orbit for almost every moon, about the width of a moon's picture on screen. [Accuracy](accuracy.md) lists each moon.

![Saturn with its moons on their orbits at a chosen date and time.](../images/moons-saturn.png)

```html
<wakusei-body body="jupiter" look="line" moons time="2026-11-02T12:00:00Z"></wakusei-body>
```

`rate` is the number of simulated seconds per real second: `rate="3600"` is an hour a second. `rate="0"` stops the clock, and a stopped picture draws nothing. The demo uses the family's replay bar (kazoku-ui's `<kazoku-replay-bar>`): Play runs the clock from the date shown, Pause stops it, Back returns to the chosen date, and the speeds are `1 3600 86400`, as multiples of real time (see "Showing the date while time runs" below). Its Turn button offers 0.5×, 1× and 2× of 14 degrees a second. A moving system computes the sky in full about once a second and extrapolates the moons in between, so each frame costs a few vector rotations rather than an ephemeris calculation. `range` is how far the picture extends, in planet radii; moons beyond it are omitted.

`time="now"` follows the real clock. A planet with a `time` but no `moons` is drawn as it looks then: its ring opening, phase and the face toward us.

## Show the full moon catalogue

`moons="major"` is the same as the bare `moons` attribute. With `moons="all"`, the smaller moons that have a catalogue orbit appear as points. The view fits the planet's moon system when `range` is omitted. Add `moon-orbits="off"` to show positions without the paths. The line look draws SVG. The shaded looks draw all small moons together in a single batch. A custom three.js subset needs `Points` and `PointsMaterial` for that batch.

```html
<wakusei-body body="jupiter" look="line" moons="all" moon-group="himalia"
  moon-discovered="1900..2026" time="2026-11-02T12:00:00Z" rate="0"></wakusei-body>
```

Set `body.moonFilter = { group: "himalia", discovered: { from: 1900, to: 2026 } }` to make the same choice from JavaScript. [Moon catalogue](moon-catalogue.md#filtering-the-catalogue) lists every filter. Clicking a moon sends `wakusei-moon-select` with `detail: { id, host }`. The demo opens the moon's card, and the Moon details selector offers the same cards by keyboard. The [code builder](https://johnmorrisdotca.github.io/wakusei-planets/builder.html) and [iframe](embed-in-an-iframe.md) carry the filters into the page you embed.

## Showing the date while time runs

The giant-planet moon pages start at the current time and advance one simulated hour per second, so the inner moons move while the reference orbit lines stay fixed. The caption shows UTC. Pause writes a dated link, and a link with only a date, or a reduced-motion setting, starts paused.

A page with a date box needs to know the date the clock has reached. `<wakusei-body>` (with `time` or `moons`) and `<wakusei-space>` fire `wakusei-timechange` with `detail: { time, running }`, where `time` is the time shown in milliseconds since 1970:

- While the clock runs (`rate` or `speed` not 0), the event fires at most four times a second however fast the picture redraws (once a second at real time), and only while the tab is visible (the picture itself need not be on screen, since the date box is often below it).
- When the clock stops, it fires once with `running: false`, so a page can save the stop date in its URL.
- It does not fire when the page sets `time` itself, and `wakusei-body`'s `time` property returns the time currently shown.
- The speed holds on slow machines. Time follows the page's clock, not the number of frames: at `86400`, a day passes every real second whether the machine draws 60 frames a second or 5, `<wakusei-space>`'s `time` returns the current moment, and a late frame shows the time it is drawn at. On a slow machine the event fires later and the date moves in bigger steps, but the clock never runs slow. Long gaps are not capped: after a hidden tab or a sleeping laptop, the date is where the speed would have taken it.

```ts no-run
import "@johnmorrisdotca/wakusei-planets/element";

const body = document.querySelector("wakusei-body")!;
const box = document.querySelector<HTMLInputElement>("#when")!;
body.addEventListener("wakusei-timechange", (event) => {
  const { time, running } = (event as CustomEvent<{ time: number; running: boolean }>).detail;
  // the box follows the clock, but never while the reader is typing in it. A datetime-local box is the device's own time, not UTC digits.
  const shown = new Date(time - new Date(time).getTimezoneOffset() * 60_000);
  if (document.activeElement !== box) box.value = shown.toISOString().slice(0, 16);
  if (!running) history.replaceState(null, "", `?t=${new Date(time).toISOString()}`);
});
```

Play, Pause and Back are kazoku-ui's `<kazoku-replay-bar>`. Play sets `rate` (or `speed`) to the chosen speed. Pause writes the date reached into `time`, so the clock later resumes from there, and sets the speed to 0. Back sets `time` to the reader's chosen date and stops. The demo keeps `play=on` and `speed` in its URL, plus the date (`t`) when the clock stops or the reader leaves. With reduced motion, Play starts off.
