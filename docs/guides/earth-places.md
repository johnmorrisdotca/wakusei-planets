---
title: You are here, and places on the Earth
section: how-to
order: 21
description: "Mark the reader's location and saved places on the Earth in the space view, with a beam, pin or ring that turns with the Earth, hides on the far side and dims at night. Names never overlap, layers can be turned on and off, and pressing a place fires an event. The layout comes from chikyu-earth, an optional peer dependency. Your page asks for the reader's location; the package stores and sends nothing."
---

[日本語](ja/earth-places.md)

`<wakusei-space>` can mark places on its Earth, such as the reader's location and saved places. Each is a small marker standing on the ground that turns with the Earth, is hidden on the far side and keeps the same pixel size at any zoom. The list format, looks and layout are the same as chikyu-earth's `places`. The layout code is chikyu-earth's own (`/markers`), imported through an optional peer dependency rather than copied.

```js no-check
import "@johnmorrisdotca/wakusei-planets/space/element";
import "@johnmorrisdotca/wakusei-planets/earth-places";

const space = document.querySelector("wakusei-space");
space.earthPlaces = [
  { id: "me", lon: -79.4, lat: 43.7, label: "You are here", kind: "here" },
  { id: "tokyo", lon: 139.69, lat: 35.69, label: "Tokyo" },
];
```

```html
<wakusei-space
  earth-places='[{"id":"me","lon":-79.4,"lat":43.7,"label":"You are here","kind":"here"},{"id":"tokyo","lon":139.69,"lat":35.69,"label":"Tokyo"}]'
  earth-places-look="beam"
  style="width: 420px; height: 420px"
></wakusei-space>
```

| Attribute | Property | Meaning |
|---|---|---|
| `earth-places` | `earthPlaces` | A JSON array of places, each `{ id, lon, lat, label, kind, color }`, and optionally `layer`, `size`, `look` and `namePriority` (below). Setting the property sets the attribute; an empty list removes it. |
| `earth-place-layers` | `earthPlaceLayers` | A JSON object mapping layer names to true or false, such as `{"harbours":false}`, to show or hide layers of places on the Earth and other bodies (see "Layers of places"). |
| `earth-places-look` | `earthPlacesLook` | `beam` (the default): a beam of light rising from the ground with a ring at its base. `pin`: a thin stick with a round head. `ring`: just the ring on the ground. Any other value means `beam`. |

The attribute is `earth-places`, not `places`, because `places` on this element already selects the marker layers on the body being viewed (`landing crash planned feature`; see [Places on the Moon, Mars and 31 more bodies](places.md)). The two work together: `places` marks the Moon and `earth-places` marks the Earth.

## Install

```sh
npm install @johnmorrisdotca/wakusei-planets @johnmorrisdotca/chikyu-earth
```

`import "@johnmorrisdotca/wakusei-planets/earth-places"` adds chikyu-earth's place parsing and layout (version 0.36.0 or later) to every `<wakusei-space>` on the page. It has its own entry point, so a page that marks no places downloads none of it. Nothing else in the package imports chikyu-earth, so projects without it still build. Without this import, the attribute draws nothing and `earthPlaces` is empty.

## What is drawn

- **Kinds.** `kind: "here"` marks the reader's location: taller, brighter and with a larger ring. Any other place is a `favourite`: shorter, thinner and fainter. The colours come from `--wakusei-place-here` and `--wakusei-place-favourite` on the element or page. `color` sets one place's colour (a hex colour, `rgb()` or `hsl()` with numbers, or a colour name; anything else is ignored).
- **Drawn whichever body the camera looks at.** The markers stay with the Earth's surface, so if the camera is over longitude 10, latitude 20, a place there is in the middle of the picture. They are drawn while the Earth has a radius of at least 40 CSS pixels on screen, whichever body the camera looks at. In the view of the whole solar system the Earth is a dot and nothing is drawn on it.
- **Names.** A place's `label` is shown at the top of its marker when there is room, `here` first and then in list order. Names never overlap other place names or body names (the Moon's or the Earth's). A name with no room is hidden, but its marker is still drawn. Names are measured in the page's font (`--wakusei-place-font`).
- **Dimmed at night.** A place on the night side is drawn at half strength and its name slightly dimmer, so it is still readable. With `light="lit"` nothing is dimmed.
- **At most 32 markers.** The first 32 visible places are drawn: `here` first, then list order, with places whose `namePriority` is `low` last. The other visible places are counted in `earthPlacesShown.omitted` but not drawn, so put the most important places first. A list is limited to 5,000 places, and places with a longitude outside -180 to 180 or a latitude outside -90 to 90 are dropped.
- **Nothing drawn at rest.** The markers are positioned only when the picture is redrawn (the camera moved, the clock stepped or a setting changed). They are a few SVG shapes and labels that are reused between draws and just moved. There is no animation: the reader's location is the tallest and brightest, not a pulsing marker. Markers are not buttons and do not capture the pointer, so presses pass through to the view. Only a tap without dragging on a visible name or base ring fires `wakusei-body-place` (below).
- **What is reported.** `space.earthPlacesShown` describes the last draw: `{ marks: [{ id, kind, x, y, named }], omitted, hidden }`, with each marker's base in CSS pixels from the view's top left, and `hidden` counting places left out because their layer is off.

## Performance with many places

A list can have up to 5,000 places (longer lists are truncated). The cost is in positioning them: at each draw the view reads the list (reusing the parsed list while the text is unchanged), drops hidden layers, computes each place's position on the Earth and moves the 32 markers. `e2e/earth-places-load.demo.ts` times this step in desktop Chromium, with 100, 1,000 and 5,000 named places spread over the globe and the Earth in the middle of the view:

| Places in the list | Median step time | Share of a frame at 60 fps (16.7 ms) | With the CPU at a quarter speed (like a phone) | With a quarter of them in a hidden layer |
|---|---|---|---|---|
| 100 | 0.2 ms | 1% | 1.2 ms (7%) | 0.2 ms |
| 1,000 | 0.7 ms | 4% | 3.7 ms (22%) | 0.5 ms |
| 5,000 | 2.7 ms | 16% | 16.4 ms (98%) | 2.0 ms |

- **Recommended limit: 1,000 places at 60 frames a second.** The test enforces this (under a third of a frame at full speed and with the CPU slowed to a quarter). The list limit of 5,000 fits within a frame on a desktop (a sixth of one) but takes a whole frame at a quarter speed. For slower devices, pass fewer places (only those in view, for instance) or put some in a layer and switch it off, which saves about a quarter.
- **What the timings include.** The view draws at most 30 frames a second (33 ms per frame) and nothing at rest. The positioning step runs inside a draw that happens anyway, and with no places it adds nothing. The times are for this step alone, not the 3D drawing, which places do not affect: the markers are SVG shapes and labels, not part of the 3D picture.
- **The number of markers does not grow with the list.** At most 32 are drawn, whatever the list's length (`earthPlacesShown.omitted` counts the other visible places), so drawing costs the same for 100 places as for 5,000; only positioning gets slower. Unlike chikyu-earth, this view does not group crowded places: a place beyond the 32 is counted, not drawn.
- **Put important places first,** and give the others a `layer`, so that the reader can switch a whole set off at once.

## Layers of places

Give places a `layer` (your own name, up to 40 letters) and switch layers with `earth-place-layers`, so you pass the list once instead of rebuilding it for each switch. This is chikyu-earth's `place-layers` under a name specific to this element (`place-layers` is not used because `places` here means the marker layers on the body being viewed):

```js no-check
space.earthPlaces = [...spaceports.map((p) => ({ ...p, layer: "spaceports" })), ...harbours.map((p) => ({ ...p, layer: "harbours", size: "small" }))];
space.earthPlaceLayers = { harbours: false };
space.setEarthPlaceLayer("harbours", true);
```

- **Shown unless switched off.** Places with no layer are always shown, as are layers that `earth-place-layers` does not mention. Only `false` hides a layer. `earthPlaceLayers` returns the switches, and `setEarthPlaceLayer(name, shown)` changes one and keeps the rest.
- **Hidden completely.** A place in a hidden layer is not drawn, named or pressable, and does not count towards the 32 markers. `earthPlacesShown.hidden` counts these, and `earthPlaces` still returns the full list. The same switches apply to `bodyPlaces`. There are no groups. `readEarthPlaceLayers` and `shownEarthPlaces` in `/earth-places` apply the same rules in your own page or on a server.
- **Nothing is downloaded.** The package loads nothing for a layer. If your page downloads a layer's places when its switch is turned on, pass them in however you like.

## Size and style for each place

A place can be drawn differently from the others, so that a harbour can be a short mark beside a city while "You are here" stays the tall beam:

```js no-check
space.earthPlaces = [
  { id: "me", lon: -79.4, lat: 43.7, label: "You are here", kind: "here" },
  { id: "cavan", lon: -123.1, lat: 49.29, label: "Vancouver harbour", size: "small", look: "ring" },
  { id: "cape-canaveral", lon: -80.58, lat: 28.39, label: "Cape Canaveral", layer: "spaceports", namePriority: "low" },
];
```

- **`size: "small"`** makes the stick about half as long and the ring about 30 per cent smaller than normal for the kind. The default is the kind's normal size.
- **`look`** is `beam`, `pin` or `ring`, and overrides `earth-places-look` for this place. If omitted, the place uses `earth-places-look`.
- **`namePriority: "low"`** puts this place's name (and, when more than 32 are visible, its marker) after all the others, so its name is the one hidden where space is short. In chikyu-earth, `low` also gives way to city names; this view has none, so the other names are those of places and bodies.
- **No newer chikyu-earth is needed.** `layer`, `size`, `look` and `namePriority` are read and drawn by this package, with any chikyu-earth from version 0.36.0.

## The reader's location

The package never asks the browser for the reader's location. Your page does, and only when the reader asks:

```js no-check
import { nearby } from "@johnmorrisdotca/chikyu-earth/markers";

document.querySelector("#here").addEventListener("click", () => {
  navigator.geolocation.getCurrentPosition((position) => {
    const at = nearby({ lon: position.coords.longitude, lat: position.coords.latitude });
    space.earthPlaces = [{ id: "here", lon: at.lon, lat: at.lat, label: "You are here", kind: "here" }];
  });
});
```

- **Ask on a press.** Call `getCurrentPosition` from the reader's click, so that the browser's permission prompt appears after they have asked. Offer a way to remove the marker again (`space.earthPlaces = []`).
- **Round the location.** `nearby(point, km)` snaps a point to a grid about `km` kilometres across (10 by default), so the marker never shows a street. Round before drawing or storing it.
- **Keep it on the device.** The element stores and sends nothing. Do not put the reader's location in the page URL or send it to a server unless they choose to share it.
- **Favourites** are places without `kind: "here"`. The package has no list or picker of its own: your page maintains the reader's list and passes the whole list each time it changes.

## Places on the Moon, Mars and any other body

`bodyPlaces` (the attribute `body-places`) does the same for every other body in the view. It is a list of `{ body, id, lon, lat, label, kind, color }`, where `body` is the body's id (`moon`, `mars`, `ceres`, `io`) and the rest is as for `earthPlaces`. It needs the same import (`@johnmorrisdotca/wakusei-planets/earth-places`; no new peer dependency) and has the same looks (`earth-places-look`), colours, names, limits and parsing (`readBodyPlaces` in `/earth-places` groups the list by body and passes each group to `readEarthPlaces`).

Places are drawn on the body the camera is looking at, and on any planet, the Moon or catalogue moon in view with a radius of at least 40 CSS pixels. They are hidden on the far side and behind other bodies, never cover a body's name, and at most 32 are drawn in total, the reader's `here` first. An entry for `earth` is not drawn; use `earthPlaces` for the Earth. The surface view's sky does not show beams yet.

`space.bodyPlacesShown` reports what was drawn: `{ marks: [{ body, id, kind, x, y, named }], omitted, hidden }`.

You can use rows from `/places/search` as places. `loadPlaceHits(ids)` turns ids saved by a favourites page (from this release or from 0.66.0; old ids are updated) into rows, downloading only the lists it needs, and `hitToBodyPlace(hit, { lang, kind, color })` turns a row into a place:

```ts no-run
import "@johnmorrisdotca/wakusei-planets/space/element";
import "@johnmorrisdotca/wakusei-planets/earth-places";
import { hitToBodyPlace, loadPlaceHits } from "@johnmorrisdotca/wakusei-planets/places/search";

const saved = ["moon/tycho", "mars/olympus-mons", "moon/apollo-11-lunar-module"];
const space = document.querySelector("wakusei-space")!;
space.bodyPlaces = (await loadPlaceHits(saved)).map((hit) => hitToBodyPlace(hit, { lang: "en" }));
```

## Pressing a beam

Tapping (moving less than 6 pixels) on a visible name or base ring fires `wakusei-place-click` (bubbling, composed), the equivalent of chikyu-earth's `chikyu-place-click`, with the same detail plus one field:

```js no-check
space.addEventListener("wakusei-place-click", (event) => {
  const { body, id, kind, layer, label, lon, lat, x, y } = event.detail;
  console.log(body, id, kind, layer, label, lon, lat, x, y);
});
```

- **Detail.** `body` (`earth` for the Earth, otherwise the body's id), `id` and `kind` (`here` or `favourite`) are always present, plus the place's `layer`, `label`, `lon` and `lat`, and `x`, `y`, the press position in CSS pixels within the element. A place in a hidden layer cannot be pressed.
- **The older event still fires.** The same tap also fires `wakusei-body-place` (below), with the marker's base in `x` and `y`, so existing listeners need no change.

`wakusei-body-place` (bubbling, composed) works as before. A tap (moving less than 6 pixels) on a visible name or base ring fires it with `detail: { body, id, kind, x, y }`: the body (`earth` for the Earth), the place's `id` as you gave it, its `kind` (`here` or `favourite`) and its base in CSS pixels from the view's top left. Nothing else happens; your page decides what a press does (select first, go there on a second press, open the place). The marker layer does not capture the pointer, so dragging from a name still turns the view, and a tap on a beam is not also a press on the body below. If several markers are under a tap, the nearest wins, and a fading marker cannot be pressed. Beams cannot be pressed from the keyboard (they are visual only and hidden from assistive technology), so also offer the places as a list of buttons.

## Using it without a browser

`/earth-places` exports `readEarthPlaces` (turns the attribute's text into a validated list), `readEarthPlaceLayers` and `shownEarthPlaces` (the layers) and `layEarthPlaces(places, view, look, options)`, which is chikyu-earth's `layoutPlaces` applied to a body as a view draws it (with each place's `size` and `look`), for a page or server that draws places itself. `/places` has the underlying maths: `spotView` turns a `SurfaceView` (a body's centre and axes, the camera and the screen projection) into a picture that places can be positioned on, flat or in perspective, and `pointUnder` gives the longitude and latitude of the point below a direction, such as towards the Sun.
