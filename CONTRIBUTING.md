# Contributing

Wakusei Planets is a small TypeScript package: the Sun, the planets and their moons as line drawings and, as optional entry points, shaded drawings with three.js. These are the rules and the commands.

## Set up

```sh
pnpm install
pnpm check        # Biome, strict TypeScript, Vitest coverage, build and package checks
```

Work in a git worktree from `origin/main`, one branch per change. Ports: this package owns **8225–8249**, its own block (8225 the demo, 8226 the tests, 8227 the picture scripts); check a port is free before you use it, and stop only your own processes by PID.

## The rules

- **Draw from public facts, and cite them.** Sizes, tilt, poles and rotation are the IAU's and NASA's; positions are JPL's and Meeus's. Never copy or trace artwork, a logo or any official mark. No SPX, SPXN or SPXIS marks in this MIT package.
- **Pictures only from public-domain sources.** Check each file's licence, record it in `NOTICE.md`, keep the originals out of the repository, and say what a change adds in bytes.
- **Keep it small.** The runtime dependency is kazoku-ui (the shared renderer); three.js is an optional peer. Do not add another without saying so. The main entry stays pure: the same arguments give the same markup.
- **Performance is not optional.** Live 3D goes through the shared renderer, draws only when something changes, at most thirty times a second, within 4096 pixels a side and 6 million pixels, and frees what it takes. Any change to drawing runs `pnpm test:freeze`. Tests draw in software and one browser at a time.
- **Look at what you change.** Render it, screenshot it, compare it with a real picture of the body, and fix what is off.
- **A fact with no source is left out, never guessed.**

## Checks

```sh
pnpm check        # Biome, strict TypeScript, Vitest coverage, build and package checks
pnpm test:coverage  # report Vitest coverage; floors only rise
pnpm test:readme  # every ts block of the README, type-checked and run against the packed package
pnpm test:usage   # every way of using it in the README and the guides, built and opened
pnpm test:usage --no-browser  # run packed examples and builds that can run without opening a page
pnpm docs:check   # the reference site's checks: every export documented with a running example, every guide with its Japanese twin
pnpm test:demo    # Playwright, including axe and screenshot checks (needs: pnpm exec playwright install chromium webkit)
pnpm test:demo:one --project=webkit-phone  # one of the four (chromium-desk, chromium-phone, webkit-desk, webkit-phone): CI runs them as four jobs
pnpm test:freeze  # draws, frames, contexts and GPU objects at rest and over a run of changes
pnpm revisions    # counts each body's revision from its line drawing, and keeps scripts/revisions.json and src/data/revisions.data.ts
pnpm revisions --release  # at a release only: as pnpm revisions, and stamps the revisions marked next with package.json's new version
```

The demo runs at `pnpm dev` → http://127.0.0.1:8225/wakusei-planets/.

Use `TEST_PORT` to select a free port in the package's block for Playwright and `SERVE_TEST_PORT` for the self-hosted example test in Vitest. Generate and compare the screenshot baselines with Chromium in the Linux x64 Playwright image used by CI. Run `pnpm test:demo:one --project=chromium-desk --project=chromium-phone e2e/quality.demo.ts --update-snapshots` there after a deliberate visual change and review the resulting images.

The tile script's self-test runs when Python has Pillow and NumPy. Install them with `python3 -m venv .cache/venv && .cache/venv/bin/pip install pillow numpy`.

## Refreshing data

```sh
pnpm orbiters:refresh  # refit the orbiters of the Moon and Mars from JPL Horizons: one line a craft (needs the network)
```

Run by hand from the Mac about once a month, then a patch release; no workflow runs it. [The orbiters of the Moon and Mars](docs/guides/orbiters.md) says what it asks for and what it writes.

## Release

Do not tag and do not publish. A release is prepared by bumping `package.json` (and `src/version.ts`), moving the CHANGELOG's unreleased notes under the new version, and pushing; when CI is green the coordinating session starts the Release workflow, which publishes to npm by trusted publishing. Ask first before a new package name, a first publish, a major version, a deprecation or a licence change.

## Versions, revisions and ids

From 1.0.0 the package follows [semantic versioning](https://semver.org/):

- **Patch**: fixes that do not change any drawing.
- **Minor**: new bodies, bodies redrawn (always listed in `CHANGELOG.md` and in `revisions.json`), and new options.
- **Major**: removing an id or an export, or a breaking change to the API.

Anyone who needs a frozen look pins an exact version. Old versions stay on npm and on the CDN, and old drawings are not kept inside the package.

- **A body id is permanent.** Never remove one or rename one away. To rename a body, change its id and add the old id and the new one to `RENAMED_IDS` in `src/revisions.ts`. `BODIES` then gives the old id the new body's facts. `BODY_IDS` lists only the new id. Its entry in `scripts/revisions.json` moves to the new id (`pnpm revisions` does it) and `pnpm revisions` refuses a released id that is neither a body nor in that map. Check by hand the places that compare an id with a name.
- **Revisions are counted, not typed.** `scripts/revisions.json` is the ledger: for each body id, a list of `{ revision, version, hash }`, where the hash is a fingerprint of `lineSvg(id)` with its default options. `pnpm revisions` adds a revision when a line drawing's hash changes, marked `next`, and a drawing changed again before the release is still the one revision. Commit the ledger and `src/data/revisions.data.ts` with the redraw, never edit them by hand, and list the redrawn body in the changelog. A change that leaves the SVG as it was (a doc, a word, the shaded look, a painted map) changes no revision; name it in the changelog all the same.
- **At a release**, after the version is bumped and *Unreleased* is moved in `CHANGELOG.md`, run `pnpm revisions --release`: it stamps each revision marked `next` with the new version, and a test fails until it is done. `pnpm build` writes the ledger into the package as `revisions.json`, with each body's current revision, the version it first shipped in, and its history.
