---
title: Put it in your page
section: how-to
order: 3
description: Set up a body in the demo, then copy working code for plain HTML, an ES module, React, Vue, Angular, Svelte or an iframe.
---

The demo's "Put it in your page" section is a configurator built on the family's shared panel, kazoku-ui's `<kazoku-embed-panel>` ([its guide](https://github.com/johnmorrisdotca/kazoku-ui/blob/main/docs/guides/embed-panel.md)). It has a compact body picker, a size, a tab for each way of building a page, a preview, Copy code, Open the embed page, Read the docs and the credit line. Set up the body above it (body, look, sky and date, moons, rotation), choose a size and pick how your page is built. The code and preview update with each choice, with the picture's credits under the code.

The [code builder](https://johnmorrisdotca.github.io/wakusei-planets/builder.html) is the same panel with the body, look, sky and rotation choices built in. The Share tab of the [portrait builder](portrait-builder.md) is the same panel for a scene, without a size or preview (the portrait is on the page above it), with Save PNG, Save SVG and Copy link beside Copy code.

![The code builder: rows of bodies, looks, sizes, sky and turning, tabs for each way a page is made, a preview and the code to copy.](../images/builder-desk.png)

`embedCode` produces the same text, so your own page can offer the same choices:

```ts
import { embedCode, embedCredit, EMBED_KINDS } from "@johnmorrisdotca/wakusei-planets";

const choices = { body: "jupiter", look: "realistic", time: "now", moons: true, size: 320 } as const;
for (const kind of EMBED_KINDS) console.log(kind, embedCode(choices, kind).length);
console.log(embedCredit(choices));
```

- `html`: the element with script tags from jsDelivr (the element's, plus the body's shaded look unless it is a line drawing).
- `module`: the same imports and a few lines that create the element.
- `react`, `vue`, `angular`, `svelte`: a component that imports the element only in the browser, never on a server.
- `iframe`: the demo's `embed.html` with the choices in its URL, for pages without scripts.

Every snippet is tested: the tests build and render the React component, compile the Vue and Svelte components, parse the Angular template and ES module, and read the iframe's URL as the embed page does. Moons need a date, so `moons` is written only with a `time`. A moon's shaded look is in its planet's file (`moons-jupiter`), which the snippet imports for you.

`embedCredit(choices)` credits the body's surface picture when the look is `realistic` or `painted`, using `PICTURE_CREDITS`. A CC BY 4.0 map names its author, licence and changes; a public-domain map does not need to. `lang: "ja"` gives the line in Japanese. A line drawing uses no picture.
