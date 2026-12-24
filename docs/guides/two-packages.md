---
title: Why two packages
section: explanation
order: 8
description: What wakusei-planets does and what chikyu-earth does, which one to install, and how they work alone and together.
---

wakusei-planets covers the Sun, the planets and their moons. [chikyu-earth](https://github.com/johnmorrisdotca/chikyu-earth) covers the Earth as a place we live: countries, day and night, city lights, clouds, place markers and satellites. Each package works on its own, and they work together when a page wants both.

## The rule

- **chikyu-earth is for people who only care about the Earth.** Everything about the Earth in detail belongs there.
- **wakusei-planets is for every other body and the solar system.** The Sun, the eight planets, dwarf planets and moons, their positions on a date and the space between them. The Earth appears here too, as one body among the others: its size, tilt, rotation, orbital position and a picture from space.
- **The dependency goes one way.** wakusei-planets may use chikyu-earth (an optional peer dependency); chikyu-earth never needs wakusei-planets.

To decide where a new feature goes, ask whether someone would install just one of the packages and still want it. People who never think about Jupiter want a map of the world's countries, so that belongs in chikyu-earth. People who never draw a country want to know where Mars is tonight, so that belongs in wakusei-planets.

## What lives where

| You want | Package |
|---|---|
| A globe with the countries, turning at the Earth's own rate | chikyu-earth |
| Day and night on the Earth, city lights, clouds | chikyu-earth |
| Markers for places, a ride over the Earth | chikyu-earth |
| Satellites: the space stations and Starlink round the Earth | chikyu-earth |
| The Sun, the planets, the dwarf planets and the moons, in three looks | wakusei-planets |
| Where each body is on a date, its pole, its phase, its rings | wakusei-planets |
| The Sun and the Moon from a place: sunrise, moonrise, phases (`/suncalc`) | wakusei-planets |
| Time scales, calendars and sidereal time (`/time`) | wakusei-planets |
| The Earth as one planet among the others, in the same looks | wakusei-planets |
| The solar system as a scene you fly through | moving here from chikyu-earth's space view |

## Using wakusei-planets alone

Everything here works without chikyu-earth. The Earth is drawn like every other body: its realistic and painted looks use NASA's Blue Marble picture, and its line look is this package's own outline.

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@johnmorrisdotca/wakusei-planets/element/+esm"></script>
<script type="module" src="https://cdn.jsdelivr.net/npm/@johnmorrisdotca/wakusei-planets/earth/+esm"></script>
<wakusei-body body="earth" look="realistic"></wakusei-body>
```

With a bundler, you only need `npm install @johnmorrisdotca/wakusei-planets`. npm and pnpm do not install optional peers, and nothing here imports chikyu-earth, so the build never needs it (`pnpm test:usage` checks this by bundling `/earth` without chikyu-earth and drawing it).

## Using chikyu-earth alone

For the Earth in detail, install only `@johnmorrisdotca/chikyu-earth`. It does not import this package; see its README and guides.

## Using both

Install both:

```sh
npm install @johnmorrisdotca/wakusei-planets @johnmorrisdotca/chikyu-earth
```

- **The Earth's line look becomes chikyu-earth's globe with countries.** Import chikyu-earth's element alongside `/earth`, and every `<wakusei-body body="earth" look="line">` on the page draws it. Without the import, the line-look Earth is this package's outline; if the element is registered later, the Earth switches to it.

```js no-check
import "@johnmorrisdotca/chikyu-earth/element";
import "@johnmorrisdotca/wakusei-planets/element";
import "@johnmorrisdotca/wakusei-planets/earth";
```

- **The realistic and painted Earth remain this package's**, so the Earth matches the planets beside it.
- **Two WebGL contexts when both draw shaded bodies.** Each package creates its own kazoku-ui shared renderer (`createSharedRenderer`), so a page with a shaded `<wakusei-body>` and chikyu-earth's `<chikyu-earth-realistic>` (or `<chikyu-space>`) has two contexts, one per package, each with its own live view. All elements within a package share its context. chikyu-earth's line globe uses no WebGL. You can give chikyu-earth a renderer created elsewhere (`setSharedRenderer` from `@johnmorrisdotca/chikyu-earth/realistic/element`, called before its first element connects), giving the page one context, but a shared renderer keeps only one live view, so the other elements show still images. wakusei-planets does not yet export or accept a renderer, so its renderer cannot be the shared one.
- **"You are here" on the space view's Earth.** `import "@johnmorrisdotca/wakusei-planets/earth-places"` brings chikyu-earth's place layout (its `/markers`, 0.36.0 or later) to `<wakusei-space>`, whose `earth-places` attribute then marks the reader's location and favourites on the Earth ([guide](earth-places.md)). Without the import, the attribute draws nothing.
- **The space view.** Today chikyu-earth's `<chikyu-space>` draws the Sun and planets with this package's painter (`setBodyPainter`; see chikyu-earth's guide "The real Sun, planets, Pluto and moons"). That view is moving into this package so the solar system lives in one place. When it does, this guide and the upgrading notes will explain how to switch, and chikyu-earth will keep the Earth and its satellites.

## Why not one package

A page about a city's sunrise, a school page about Saturn's rings or a chart of tonight's sky should not have to download world country outlines and a satellite propagator, and a country map should not download planetary theories. Two packages keep each one small for people who only need it, while shared parts (renderer, view controls, theme and language) come from kazoku-ui, so using both costs no more than each alone.
