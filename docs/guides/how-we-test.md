---
title: How we test
section: explanation
order: 13
description: "What each check measures and what it compares against: unit tests with a coverage floor, browser tests, freeze and soak tests, Horizons, usage, documentation examples and the size budget."
---

Each section says what a check measures and what it compares against. Any failing check blocks the change; none is advisory.

## Unit tests and the coverage floor

`pnpm test` runs `test/*.test.ts` with Node's test runner, covering the maths, data tables, pure entry points and element logic, without a browser. `pnpm test:coverage` runs the same tests with Node's built-in coverage over `src/` and fails if a figure falls below its floor. `pnpm check` runs it, and CI runs `pnpm check`.

The floors are set just under the values measured on 2026-11-17 (96.28 per cent of lines, 93.48 of branches, 95.86 of functions): **96 per cent of lines, 93 of branches, 95 of functions**. They are in the `test:coverage` script in `package.json`. Floors only go up: when a change raises a figure by a whole point, raise the floor in the same change, and never lower one to get a change through.

## Browser tests: demo and docs site

`pnpm test:demo` builds the demo and docs site and runs Playwright tests in Chromium and WebKit at desktop and phone widths. They check what a user sees and does: pictures draw, controls work and pages link to each other.

## Freeze and soak tests

`pnpm test:freeze` loads each page that draws with WebGL or a canvas and checks that drawing stops: none at rest, out of view or in a hidden tab, with the canvas and graphics objects within budget. `pnpm test:soak` runs a page for a minute (set `SOAK_MINUTES` to change it) and checks that memory and object counts do not grow.

## Accuracy against Horizons

Positions are measured against NASA's JPL Horizons. The tests in `test/` require every planet, the Moon and every moon, the comets, asteroids and close approaches to be within a stated distance of Horizons, and fail otherwise. [Accuracy](accuracy.md) lists the figures.

## Usage tests

`pnpm test:usage` builds each way of using the package shown in the README and guides (script tag, bundler, React, Vue, Svelte, Angular, iframe) and opens it in a browser. A method that stops working fails here.

`pnpm test:readme` runs the README's code checks against the packed package without a browser. `pnpm test:usage --no-browser` also runs the standalone examples, available builds and guide comparisons, and reports each skipped browser check.

## Documentation examples

`pnpm docs:check` type-checks every TypeScript example in the docs and doc comments against the built package, runs each in Node, and fails on broken links or front matter.

## The size budget

`pnpm size:budget` bundles and minifies each published entry point as a user's bundler would, gzips it and compares the size with `scripts/size-baseline.json`. An entry fails if it grows by more than **5 per cent** and more than 256 bytes over its baseline, if it has no baseline, or if the baseline lists an entry that no longer exists. `pnpm check` runs it after the build.

To record intentional growth, run `pnpm size:budget:update`, commit the new `scripts/size-baseline.json` with the change and explain why in the changelog.
