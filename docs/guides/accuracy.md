---
title: Accuracy
section: explanation
order: 12
description: How far the planet and moon positions are from JPL Horizons, body by body, and how each one is computed.
---

The positions are checked against NASA's JPL Horizons, the standard reference for positions in the solar system. Three tests compare the planets, the Moon and the other moons with Horizons, and fail if any body is off by more than its limit (below):

- `test/accuracy.test.ts` uses the few reference dates in `test/data/horizons.json`.
- `test/accuracy-dense.test.ts` uses 60 dates spread from 1800 to 2200 (`test/data/horizons-dense.json`; the dates are 2437 days apart, so that the step does not match any planet's period).
- `test/accuracy-fine.test.ts` checks the finer planet series.

Each figure is the worst error over those dates. It is an angle between the package's direction and Horizons' direction, not a distance: the direction from the Sun for a planet, and from the planet for a moon.

To put this in terms of a picture: one degree of a moon's orbit is about the width of the moon's own disc on screen, and an arc-minute is a fraction of a pixel.

## Planets

Mercury to Neptune use the VSOP87B series (Bretagnon and Francou, IMCCE), evaluated in terrestrial time (TT), the time scale of the theory. TT is UTC plus the leap seconds and 32.184 seconds. Before 1972, the difference is delta T from the polynomials of Espenak and Meeus (NASA); from 1972 on it is exact. VSOP87 does not include Pluto, so Pluto uses a table of 20 segments fitted to Horizons for 1800 to 2200 (outside those years, JPL's approximate Keplerian elements are used).

The series comes in two sizes, so that a page only downloads the accuracy it needs:

- **The default**: 995 of the 35,080 terms (13.8 kB gzipped for all eight planets). Every caller gets this series with no code change.
- **`tables/vsop`** (optional): 2,584 terms (about 32 kB gzipped). Importing it, separately from `tables`, makes `heliocentric` use the finer series.

The body and space views use the default series at every zoom level. Over the same 60 dates and eight planets, the finer series would change apparent orientation and diameter by less than 0.20 pixels on a planet disc 4,096 pixels wide. The space view centres the scene on the focused body, so a small change in that body's position does not move its disc on screen. Import the finer series when your own calculation needs more precise positions.

```ts
import { heliocentric } from "@johnmorrisdotca/wakusei-planets";
import "@johnmorrisdotca/wakusei-planets/tables/vsop"; // the finer VSOP87B series: about 32 kB gzipped

const [x, y, z] = heliocentric("saturn", Date.UTC(2026, 10, 7, 12));
console.log(Math.hypot(x, y, z).toFixed(1));
```

VSOP87 was fitted to JPL's DE200. Compared with today's Horizons, the mean longitudes of Jupiter and Neptune drift linearly with time (Neptune by 1.2 arc-seconds in 2000, plus 13 more per thousand years). `scripts/make-vsop-data.py` fits that line to Horizons on 80 dates that the test does not use, and removes it with two extra terms in the two series. Without this correction, the 60-date errors were 5.7 arc-seconds for Neptune and 3.1 for Jupiter.

The finer Uranus series adds three longitude terms: an offset, a drift and one periodic term at Uranus's mean motion. They were fitted to 768 Horizons dates. On 192 separate dates from 1800 to 2199, the maximum error in the direction from the Sun fell from 2.03″ to 1.39″. A drift term alone made the default series' maximum error worse, so the default series keeps its published coefficients.

| Body | JPL approximate elements (before) | Default, 5 dates 1800 to 2050 | Default, 60 dates 1800 to 2200 | Limit | `tables/vsop`, 60 dates | Limit | astronomy-engine, 60 dates |
|---|---|---|---|---|---|---|---|
| Mercury | 41″ | 2.3″ | 3.4″ | 4.5″ | 1.3″ | 1.7″ | 74.5″ |
| Venus | 14″ | 0.5″ | 2.0″ | 2.6″ | 0.4″ | 0.6″ | 24.0″ |
| Earth | 8″ | 1.5″ | 3.1″ | 4″ | 0.5″ | 0.7″ | 14.1″ |
| Mars | 58″ | 1.4″ | 4.8″ | 6″ | 0.7″ | 0.95″ | 11.4″ |
| Jupiter | 309″ | 1.0″ | 2.8″ | 3.6″ | 0.5″ | 0.7″ | 13.7″ |
| Saturn | 545″ | 3.7″ | 4.4″ | 5.7″ | 0.8″ | 1.1″ | 19.8″ |
| Uranus | 79″ | 3.8″ | 3.9″ | 5″ | 1.24″ | 1.6″ | 17.3″ |
| Neptune | 45″ | 1.6″ | 2.6″ | 3.4″ | 0.7″ | 0.95″ | 19.9″ |
| Pluto | 39″ | 0.05″ | 0.06″ | 0.2″ | the same | the same | 26.3″ |

An arc-second is 1/3600 of a degree. The first data column shows where the package started (JPL's approximate elements, measured on the five reference dates). The next two show the current code on those five dates and on the 60. The 60-date column is the more reliable one: the five dates are a fixed set for catching regressions, and a planet can be worse on the dates between them. The last column is [astronomy-engine](https://github.com/cosinekitty/astronomy) (MIT) on the same 60 dates (`node scripts/compare/dense.ts` prints it); its worst dates are mostly near the two ends of the 400 years. Before the longitude corrections, the full VSOP87B series was off from Horizons by 2.2 arc-seconds for Uranus and 3.7 for Neptune.

The series is accurate from 1750 to 2250 and slowly degrades beyond those years.

## The dwarf planets

Ceres, Orcus, Haumea, Quaoar, Makemake, Gonggong, Eris and Sedna use tables fitted to Horizons, like Pluto. The tables are Chebyshev segments (4 years each for Ceres, 50 to 200 years for the slow ones) of the position relative to the solar system's barycentre, where a distant body's path is smooth. Seen from the Sun, the path also includes the Sun's own twelve-year wobble around the barycentre (caused mainly by Jupiter, about a million kilometres), which no short polynomial can follow. The package therefore computes the wobble from the planets' masses and adds it back.

Ceres is tabulated for 1900 to 2100 and the others for 1800 to 2200. Outside those years the package uses osculating elements (the orbit as it is at one moment), which are good for a few years either side of June 2026. The tables were checked on six dates from 1900 to 2099 that were not used in the fit.

The tables are optional, so a page that only draws the Earth does not download them. The web component loads them itself; a server or script that calls `heliocentric` imports the ones it needs. Without a table, the osculating elements are used.

```ts
import { heliocentric } from "@johnmorrisdotca/wakusei-planets";
import "@johnmorrisdotca/wakusei-planets/tables/dwarfs"; // Orcus, Haumea, Quaoar, Makemake, Gonggong, Eris, Sedna: about 5 kB gzipped
import "@johnmorrisdotca/wakusei-planets/tables/ceres"; // Ceres, 1900 to 2100: about 14 kB gzipped

const [x, y, z] = heliocentric("ceres", Date.UTC(2000, 0, 1));
console.log(Math.hypot(x, y, z).toFixed(2));
```

`@johnmorrisdotca/wakusei-planets/tables` loads both.

| Body | Worst measured | Limit | Years |
|---|---|---|---|
| Ceres | 0.16″ | 0.3″ | 1900 to 2100 |
| Orcus | 0.04″ | 0.1″ | 1800 to 2200 |
| Haumea | 0.03″ | 0.1″ | 1800 to 2200 |
| Quaoar | 0.08″ | 0.15″ | 1800 to 2200 |
| Makemake | 0.08″ | 0.15″ | 1800 to 2200 |
| Gonggong | under 0.01″ | 0.1″ | 1800 to 2200 |
| Eris | 0.02″ | 0.1″ | 1800 to 2200 |
| Sedna | under 0.01″ | 0.1″ | 1800 to 2200 |

Before these tables, each dwarf planet was a simple ellipse that was only right around 2026: Ceres was off by 2° in 2000 and 9° in 1900, and the others by a few arc-minutes.

## The minor bodies

Vesta, Pallas, Chiron, Pholus and Halley's comet use tables fitted to Horizons in the same way as the dwarf planets (Chebyshev segments relative to the barycentre, with the Sun's wobble added back), generated by `scripts/make-minor-data.py`. The segments vary in length. Each is as long as it can be while the fit stays within an arc-second of samples not used in the fit: 2 to 4 years for Vesta and Pallas, up to 10 years for Chiron and Pholus, and for Halley 43 days near the Sun and 16 years far from it. A table lists its segment boundaries in `edges`. For Halley the source is Horizons record 90000030, the orbit solution for the 1986 apparition. Beyond the observations it was fitted to (1835 to 1994), a comet's orbit is a prediction; the planets' pull is included in that solution, not computed by this package.

```ts
import { heliocentric } from "@johnmorrisdotca/wakusei-planets";
import "@johnmorrisdotca/wakusei-planets/tables/minor"; // Vesta, Pallas, Chiron, Pholus, Halley: about 48 kB gzipped

const [x, y, z] = heliocentric("halley", Date.UTC(1986, 1, 9, 12));
console.log(Math.hypot(x, y, z).toFixed(3)); // its perihelion: 0.587 au from the Sun
```

`@johnmorrisdotca/wakusei-planets/tables` loads these along with the others, and `<wakusei-space>` loads them itself (`<wakusei-body>` fetches them when a minor body is given a date). The errors below are measured from the Sun against Horizons on 12 dates, with one request per date. (For a list of times, Horizons applies the difference between terrestrial and universal time of the list's *first* date to all of them. A list starting in 1835 is therefore a minute off in 2026, which is 6 arc-seconds for Halley at perihelion.)

| Body | Worst measured | Limit | Years |
|---|---|---|---|
| Vesta | 0.18″ | 1″ | 1900 to 2100 |
| Pallas | 0.13″ | 1″ | 1900 to 2100 |
| Chiron | 0.21″ | 1″ | 1800 to 2200 |
| Pholus | 0.10″ | 1″ | 1800 to 2200 |
| Halley | 0.53″ | 1″ | 1800 to 2200 |

Outside those years each body is a simple ellipse from Horizons' osculating elements at one moment, and the planets' pull moves the real orbit away from it: Vesta is off by 2.5° in 1835 and 1.9° in 2134, Pallas by 8° in 1835, and Halley, whose elements date from 1968, by 31° in 2026 without its table. `heliocentricModel` reports which source was used.

## The Moon and the moons

The Moon uses ELP2000-82B (Chapront-Touzé and Chapront, IMCCE), reduced to its 540 largest terms and evaluated in terrestrial time. The first three coefficients of its mean longitude were refitted to 768 Horizons dates. On 192 separate dates from 1800 to 2199, the maximum direction error fell from 5.31″ to 0.90″, and the test requires 1.1″ or better on those dates. Using all 37,872 original terms changed the worst error on the regular 60 dates by only 0.13″, so the fit keeps the 540 terms.

Mars, Jupiter and Saturn have optional tables based on published orbit models, and `tables` loads all three. With code splitting, the web component fetches each one only when it draws that planet's moons.

- **Phobos and Deimos** use [Jacobson’s mean elements](https://doi.org/10.1088/0004-6256/139/2/668) and longitude corrections (`tables/mars-moons`). The published model supplies the position between 1960 and 2040, and the package's fitted orbit supplies it outside the paper's 1950–2050 range. Over the first and last ten years of that range the two are blended, so that position and velocity stay continuous.
- **Io, Europa, Ganymede and Callisto** use L1.2 (Lainey, Duriez and Vienne 2006, IMCCE), reduced to 140 terms, with a Chebyshev polynomial for the slowest variations (`tables/galilean`, about 5 kB gzipped). It is valid from 1130 to 2760.
- **Mimas, Enceladus, Tethys, Dione, Rhea, Titan, Hyperion and Iapetus** use TASS1.7 (`tables/saturn-moons`, about 11 kB gzipped). The seven coupled orbits use 316 terms from Vienne and Duriez (1995, IMCCE). Hyperion has its own series, with 230 terms.

```ts
import { system } from "@johnmorrisdotca/wakusei-planets";
import "@johnmorrisdotca/wakusei-planets/tables/saturn-moons"; // Eight TASS1.7 orbits, about 11 kB gzipped

const titan = system("saturn", Date.UTC(2026, 10, 7, 12)).moons.find((moon) => moon.id === "titan");
console.log(Math.round(titan?.distance ?? 0));
```

All other moons, and all moons before you import those tables, use orbits fitted to Horizons positions and velocities for 1800 to 2199: a mean orbital plane, a mean longitude that advances at a steady rate, and a periapsis (closest point) and node (where the orbit crosses the reference plane) that rotate at steady rates. Where steady rates are not enough, a moon gets one more term. Phobos, whose orbit is shrinking, has an acceleration term. Mimas and Tethys, which pull on each other, oscillate with a period of about 70 years. The fit used to cover only 1950 to 2050, which left Phobos off by 4 degrees in 1800 and Ariel by 1.4 degrees in 2194; those errors are now 0.41 and 0.22 degrees. The moons of Uranus and Neptune use fitted orbits.

On 192 separate dates within the 100 years that Jacobson's model covers, the largest angular error seen from Mars fell from 0.22° to 0.14° for Phobos and from 0.38° to 0.17° for Deimos, including the blended periods. On the 154 dates where the Jacobson model alone supplies the position, the largest errors were 0.042° and 0.091°. The regular 60-date comparison below also includes dates outside the paper's range.

| Body | Theory | Before, 7 dates 1900 to 2100 | Now, the same 7 dates | Now, 60 dates 1800 to 2200 | Limit (60 dates) |
|---|---|---|---|---|---|
| The Moon | ELP2000-82B with refitted mean longitude | 0.0005° | 0.46″ | 2.47″ | 3.24″ |
| Phobos | Jacobson (1950–2050 blend), fitted orbit outside that range | 0.57° | 0.34° | 0.41° | 0.55° |
| Deimos | Jacobson (1950–2050 blend), fitted outside | 0.32° | 0.28° | 0.39° | 0.55° |
| Io | L1.2 | 0.08° | 0.056° | 0.11° | 0.15° |
| Europa | L1.2 | 0.09° | 0.022° | 0.037° | 0.05° |
| Ganymede | L1.2 | 0.21° | 0.016° | 0.026° | 0.03° |
| Callisto | L1.2 | 0.07° | 0.006° | 0.014° | 0.02° |
| Mimas | TASS1.7 with phase correction | 1.07° | 0.164° | 0.345° | 0.5° |
| Enceladus | TASS1.7 with phase correction | 0.42° | 0.020° | 0.038° | 0.05° |
| Tethys | TASS1.7 | 0.22° | 0.040° | 0.21° | 0.27° |
| Dione | TASS1.7 | 0.08° | 0.086° | 0.18° | 0.23° |
| Rhea | TASS1.7 | 0.09° | 0.081° | 0.22° | 0.27° |
| Titan | TASS1.7 | 0.05° | 0.017° | 0.044° | 0.06° |
| Iapetus | TASS1.7 | 0.23° | 0.016° | 0.032° | 0.04° |
| Miranda | fitted | 1.76° | 0.115° | 0.173° | 0.4° |
| Ariel | fitted | 0.38° | 0.20° | 0.22° | 0.3° |
| Umbriel | fitted | 0.14° | 0.084° | 0.20° | 0.28° |
| Titania | fitted | 0.40° | 0.18° | 0.39° | 0.52° |
| Oberon | fitted | 0.38° | 0.43° | 0.44° | 0.6° |
| Triton | fitted | 0.03° | 0.054° | 0.12° | 0.17° |
| Nereid | fitted | 6.05° | 0.973° | 1.72° | 2.6° |
| Proteus | fitted | 0.13° | 0.10° | 0.12° | 0.17° |
| Charon | fitted | 0.02° | 0.02° | 0.02° | 0.06° |
| Nix | fitted | 1.93° | 0.287° | 0.358° | 0.46° |
| Hydra | fitted | 1.54° | 0.584° | 0.667° | 0.86° |

On the 60 dates, the errors for the Galilean moons are 6 to 11 times smaller than astronomy-engine's (`node scripts/compare/dense.ts`: Io 411″ against 2,626″, Europa 132″ against 1,403″, Ganymede 92″ against 814″, Callisto 52″ against 379″), and for the Moon 2.47″ against 207″.

- **Hyperion** is in a 4:3 orbital resonance with Titan. On 192 separate Horizons dates from 1800 to 2199, the maximum error in its direction from Saturn's centre fell from 14.40° with the fitted orbit to 0.82° with TASS1.7. The test requires the loaded table to be within 1° on these dates. The reduced series differs from the full Orbiter series by at most 0.015° on the same dates. The fitted orbit is used until the optional table loads.
- **Mimas, Enceladus, Miranda and Nereid** have corrections to the phase (the moon's position along its orbit): a drift plus a few periodic terms, fitted to 768 Horizons dates from 1800 to 2199. On a separate set of 192 dates, the maximum errors were 0.395°, 0.036°, 0.306° and 2.08° respectively. Nereid's orbit has an eccentricity of 0.75, so a small timing error near periapsis still causes a large angular error.
- **Nix and Hydra** orbit the barycentre of the Pluto system, but their positions in a moon system are given relative to Pluto's centre. The conversion uses Charon's share of the system's mass and its current position relative to Pluto. The new fits and the previous models were compared with the same Pluto-centred Horizons vectors: on 192 separate dates, the maximum error fell from 2.01° to 0.363° for Nix and from 1.68° to 0.686° for Hydra. The **Before** figures in the table are the older measurements relative to the barycentre.
- **Styx and Kerberos** use the mean elements from the moon catalogue (JPL Planetary Satellite Mean Elements, ephemeris PLU060, epoch 2026-01-01). They are not part of this Horizons check. [Nearest and conjunction results](nearest.md) assume an error of 5° for them.
- The moons of the dwarf planets other than Pluto (Eris, Haumea, Makemake, Orcus, Quaoar and the rest) use orbits from the papers named in `src/data/dwarf.ts`, and are not part of this check.

### Moons added with their shape models

Fifteen more moons are drawn in full, each with the shape measured by a spacecraft: Amalthea and Thebe (Jupiter); Pan, Daphnis, Atlas, Prometheus, Pandora, Epimetheus, Janus, Telesto, Calypso, Helene, Hyperion and Phoebe (Saturn); and Larissa (Neptune). Each orbit is fitted in the same way, to Horizons positions for the years in which Horizons has an ephemeris for that moon. The table shows which: Janus, Epimetheus, Atlas, Prometheus, Pandora and Pan only from 1949-12-27 to 2050-01-06, and Daphnis only from 1990-06-15 to 2018-01-14. Outside those years the orbit is extrapolated and not checked. Some moons cannot be described well by a mean orbit; their worst errors are large, and so are their limits.

| Body | Fitted to Horizons for | Worst fitted error on the test dates | Limit for the fitted orbit |
|---|---|---|---|
| Amalthea | 1800 to 2199 | 0.82° | 1.2° |
| Thebe | 1800 to 2199 | 0.15° | 0.25° |
| Hyperion | 1800 to 2199 | 12.9° | 20° |
| Phoebe | 1800 to 2199 | 1.85° | 2.8° |
| Janus | 1949 to 2050 | 5.9° | 9° |
| Epimetheus | 1949 to 2050 | 20.5° | 31° |
| Helene | 1800 to 2199 | 14.4° | 22° |
| Telesto | 1800 to 2199 | 2.3° | 3.5° |
| Calypso | 1800 to 2199 | 4.9° | 7.5° |
| Atlas | 1949 to 2050 | 7.9° | 12° |
| Prometheus | 1949 to 2050 | 14.1° | 22° |
| Pandora | 1949 to 2050 | 26.3° | 40° |
| Pan | 1949 to 2050 | 0.58° | 0.9° |
| Daphnis | 1990 to 2018 | 0.54° | 0.8° |
| Larissa | 1800 to 2199 | 0.25° | 0.4° |

These were measured on 5 to 7 dates within each moon's range (`test/data/horizons-more-moons.json`, generated by `scripts/fetch-horizons-reference.py more-moons`), not on 60, and each limit is about 1.5 times the worst error. At Saturn, an error of 10° is about 25,000 km. The large errors belong to moons whose motion cannot be described by a steady rate and one periodic term:

- **Janus and Epimetheus** swap orbits every four years (one moves out a little as the other moves in), so neither orbits at a constant rate.
- **Prometheus, Pandora and Atlas** pull on each other and on Saturn's rings and are in resonances with Mimas. The fit leaves 4 to 7° of scatter.
- **Helene** librates (oscillates) over tens of degrees around Dione's leading Trojan point, and **Telesto and Calypso** do the same around Tethys's Trojan points, over about 10 degrees.
- **Pan, Daphnis, Amalthea, Thebe, Phoebe and Larissa** are close: within a degree or two.

## What this accuracy is good for

A planet is drawn within a few arc-seconds of its true direction, and a moon within a degree or two along its orbit (within a few hundredths of a degree for Jupiter's four large moons and Saturn's Titan and Iapetus). That is accurate enough for a picture, a chart or an account of what is in the sky. It is not an ephemeris for pointing a telescope or planning a spaceflight; use JPL Horizons for that.

## Check it yourself

`pnpm test` runs the accuracy tests. `python3 -I scripts/fetch-horizons-reference.py` and `python3 -I scripts/fetch-horizons-dense.py` download the Horizons positions again into `test/data/horizons.json` and `test/data/horizons-dense.json`. `python3 -I scripts/make-vsop-data.py` (also with `fine`), `make-lunar-data.py`, `make-galilean-data.py`, `make-tass17-data.py` and `make-moon-data.py` generate the series and orbits in `src/data`. These scripts need network access; the tests do not run them.

<!-- comparison:start -->
## Compared with other packages

Each package was given the same moments in time, and its direction error was measured against JPL Horizons. The results show **how closely each agrees on this small sample**. They do not guarantee accuracy over a whole date range, and they are not checked against physical observations. Smaller is better. A dash means unsupported or not measured, never zero error.

The wakusei code measured is package.json version 1.5.2, **source revision [dc779a6](https://github.com/johnmorrisdotca/wakusei-planets/tree/dc779a6b4b78fd64645cf5d0e5854052da95762a)**, the last commit that changed src/. These results do not cover a later release that has the same version number but a different src/.

### Shared samples from 1950–2050

Over the full range, the largest errors can come from dates a package does not support or from calendar bugs, so start with the dates that all the packages support, from 1950 to 2050-01-01T12:00:00Z. The number of dates depends on the body: 3 for planets, 4 for dwarf planets, 5 for moons and 6 for horizon positions.

| Body | wakusei (arcsec) | Limit | astronomy-engine | solarsystem | suncalc |
|---|---:|---:|---:|---:|---:|
| mercury | 2.323 | 3.500 | 10.369 | 36.760 | — |
| venus | 0.538 | 1.000 | 6.579 | 11.172 | — |
| earth | 1.464 | 2.200 | 1.149 | 10.375 | — |
| mars | 1.414 | 2.200 | 2.750 | 55.795 | — |
| jupiter | 1.039 | 1.600 | 6.426 | 61.115 | — |
| saturn | 3.730 | 5.600 | 9.941 | 75.064 | — |
| uranus | 3.839 | 5.800 | 12.503 | 74.782 | — |
| neptune | 1.643 | 2.500 | 14.934 | 44.883 | — |
| pluto | 0.037 | 0.300 | 4.869 | 52.455 | — |
| ceres | 0.159 | 0.300 | — | 2665.961† | — |
| eris | 0.010 | 0.100 | — | 129.397† | — |
| moon | 0.385 | 2.880 | 10.497 | 165.958 | — |
| io | 129.160 | 288.000 | 96.969 | — | — |
| europa | 79.052 | 108.000 | 97.804 | — | — |
| ganymede | 56.424 | 79.200 | 86.120 | — | — |
| callisto | 19.976 | 28.800 | 61.012 | — | — |
| sun | 1.464 | 2.200 | 1.149 | 10.375 | — |
| sun (horizon) | 3.925 | 6.000 | 4.502 | — | 30.927 |
| moon (horizon) | 4.720 | 8.000 | 10.560 | — | 34.195 |

**Astronomy Engine is more accurate for some bodies.** On these dates its maximum error is smaller for the Earth, the geocentric Sun and Io. Over all the reference dates it is smaller only for the Earth and the geocentric Sun, by less than 0.05 arc-second. Wakusei's maximum error is smaller for eight other rows (Pluto and the planets other than the Earth), and for the Moon, Europa, Ganymede and Callisto (and Io over all the dates), though not on every single date. Wakusei is not the smallest package either.

### Geometric positions: all reference dates

All errors are in arcseconds. Planets use 5 dates from 1800 to 2050, dwarf planets 6 from 1900 to 2099, and moons 7 from 1900 to 2100. The geocentric Sun uses the same 5 dates as the Earth. Its vector is the Earth's vector reversed, so its error repeats the Earth's and is not independent evidence. Not every package claims to be valid over all of these years.

| Body | wakusei (arcsec) | Limit | astronomy-engine | solarsystem | suncalc |
|---|---:|---:|---:|---:|---:|
| mercury | 2.323 | 3.500 | 10.369 | 37992.132 | — |
| venus | 0.538 | 1.000 | 6.579 | 11670.162 | — |
| earth | 1.464 | 2.200 | 1.418 | 7344.329 | — |
| mars | 1.414 | 2.200 | 2.750 | 3563.521 | — |
| jupiter | 1.039 | 1.600 | 6.426 | 612.646 | — |
| saturn | 3.730 | 5.600 | 9.941 | 331.634 | — |
| uranus | 3.839 | 5.800 | 12.503 | 225.545 | — |
| neptune | 1.643 | 2.500 | 15.911 | 44.883 | — |
| pluto | 0.045 | 0.300 | 18.930 | 2052.754 | — |
| ceres | 0.159 | 0.300 | — | 3184.163† | — |
| orcus | 0.042 | 0.100 | — | — | — |
| haumea | 0.027 | 0.100 | — | — | — |
| quaoar | 0.081 | 0.150 | — | — | — |
| makemake | 0.081 | 0.150 | — | — | — |
| gonggong | 0.007 | 0.100 | — | — | — |
| eris | 0.020 | 0.100 | — | 345.847† | — |
| sedna | 0.003 | 0.100 | — | — | — |
| moon | 0.462 | 2.880 | 78.289 | 53144.774 | — |
| phobos | 1237.289 | 1800.000 | — | — | — |
| deimos | 1025.915 | 1620.000 | — | — | — |
| io | 201.808 | 288.000 | 901.772 | — | — |
| europa | 79.052 | 108.000 | 504.853 | — | — |
| ganymede | 56.797 | 79.200 | 339.079 | — | — |
| callisto | 19.976 | 28.800 | 129.411 | — | — |
| mimas | 588.662 | 3600.000 | — | — | — |
| enceladus | 73.493 | 1152.000 | — | — | — |
| tethys | 144.408 | 216.000 | — | — | — |
| dione | 308.090 | 540.000 | — | — | — |
| rhea | 290.012 | 540.000 | — | — | — |
| titan | 61.695 | 90.000 | — | — | — |
| iapetus | 56.637 | 90.000 | — | — | — |
| miranda | 415.474 | 5760.000 | — | — | — |
| ariel | 728.735 | 1080.000 | — | — | — |
| umbriel | 302.326 | 468.000 | — | — | — |
| titania | 641.514 | 900.000 | — | — | — |
| oberon | 1541.954 | 2160.000 | — | — | — |
| triton | 192.912 | 360.000 | — | — | — |
| nereid | 3502.591 | 12960.000 | — | — | — |
| proteus | 370.863 | 540.000 | — | — | — |
| charon | 70.477 | 180.000 | — | — | — |
| nix | 994.582 | 8640.000 | — | — | — |
| hydra | 2144.372 | 8640.000 | — | — | — |
| sun | 1.464 | 2.200 | 1.418 | 7344.329 | — |

Planets and dwarfs are heliocentric; moons are relative to their parent (Nix/Hydra to the Pluto-system barycentre); the Sun is geocentric. The reference is geometric J2000 mean ecliptic. For Jupiter to Pluto, the Horizons target is the barycentre of the planet and its moons, not the centre of the planet. The packages do not document which centre they use, which may account for small differences. Distance errors are not compared. Wakusei loads every optional table except tables/vsop (the finer planet series). Astronomy Engine's HelioVector, GeoMoon and JupiterMoons are rotated from J2000 equatorial axes by the fixed obliquity. Python solarsystem uses precession=False; mean ecliptic-of-date directions are rotated to J2000 with IAU 1976 precession and mean obliquity. The error is the angle between the normalized 3D vectors, computed with atan2 for numerical stability, not just the difference in longitude, which would ignore latitude.

† The Python Ceres/Eris values interpret the epoch-based orbital elements as fixed J2000 axes. The public API does not say clearly which frame it uses for these two bodies, so do not treat these figures as a ranking. Interpreting them as ecliptic of date gives full-range maxima of ceres: 3066.112; eris: 4665.214 arcsec instead. The result JSON has both sets.

The Python package's internal Julian date is two days early at the 1800 sample and one day early at the January 1900 sample. The input date is not corrected. This adds to the large full-range errors, so they do not show the accuracy of its orbit models alone within the years it is meant for. The Python package also has Chiron, but it is not scored because this comparison has no reference data or wakusei result for it.

### Observer Sun/Moon directions: a separate quantity

SunCalc's public API returns apparent directions above the horizon, so it is not included in the geometric planet table. For all the planet and Moon dates together (9 moments), a separate Horizons request gives the apparent azimuth and elevation without atmosphere (AIRLESS) at latitude 35°, longitude −105°, ellipsoidal height 0 m. Only each package's atmospheric refraction is removed, numerically; its own models for parallax, aberration, light time and sidereal time are kept. Positions below the horizon are included. This does not measure the effect of weather or the accuracy of any refraction model.

| Body | wakusei (arcsec) | Limit | astronomy-engine | solarsystem | suncalc |
|---|---:|---:|---:|---:|---:|
| sun (horizon) | 3.925 | 6.000 | 4.502 | — | 1140.685 |
| moon (horizon) | 4.720 | 8.000 | 77.952 | — | 13159.151 |

SunCalc 2.1.2's TT−UT polynomial targets approximately 1900–2150; 1800 is outside it. Its full-range values above include extrapolation, so do not quote them as its normal accuracy. The results for 1950–2050 are in the first table. Only directions are tested, so these numbers say nothing about the accuracy of rise and set times, eclipses or phases.

### Size, licences and reproduction

| Package/version | Measured code | Gzip bytes | Licence |
|---|---|---:|---|
| wakusei 1.5.2 | All main exports + all /suncalc exports + every optional table (not the finer planet series, tables/vsop) | 163,501 | MIT |
| astronomy-engine 2.1.19 | All ESM entry exports | 43,912 | MIT |
| solarsystem 0.1.8 | All Python module source (see caveat) | 11,351 | MIT |
| suncalc 2.1.2 | All ESM entry exports | 3,908 | BSD-2-Clause |

For JavaScript packages, every export is bundled as ESM with esbuild 0.25.12, minified, then gzipped at level 9. The wakusei profile includes the optional data used by these rows, /suncalc, and the main entry's SVG/facts API. The Python figure is all the .py source, concatenated in filename order and gzipped, so it cannot be compared directly with a JavaScript bundle. No size includes language runtimes, installation metadata or images. Gzip can vary slightly with Python/Node versions. Sizes were recorded with Node v26.15.1 (zlib 1.4-02826db) and Python 3.15.3 (zlib 1.2.12). A rerun reproduces the results only when its minified byte counts and code hashes are identical to these. Differences in compressed size are reported but do not count as a failure.

Each package receives the same UTC instant. Wakusei runs its theories in TT; Astronomy Engine uses its own Delta-T model; SunCalc uses its TT−UT polynomial; Python solarsystem uses UT day counts directly in its theory. For past dates, Horizons' UT differs from modern UTC, and the handling of UT1, the Earth's orientation and future Delta T also affects the errors. No input time is adjusted to improve another package's score. The same UTC input does not mean that every package assumes the same TT.

Run from the repository root (Node 24+, Python 3.12+). Only the installation needs network access; the comparison itself uses the reference data in the repository and runs offline.

~~~sh
pnpm install --frozen-lockfile
pnpm --dir scripts/compare install --frozen-lockfile --ignore-scripts
python3 -m venv scripts/compare/.venv
scripts/compare/.venv/bin/python -m pip install --require-hashes --only-binary=:all: --no-deps -r scripts/compare/requirements.txt
node scripts/compare/run.ts
node scripts/compare/run.ts --check
pnpm check
pnpm docs:check
~~~

On Windows use Scripts/python.exe in the virtual environment; set COMPARE_PYTHON to use a specific interpreter. run.ts writes results.json and these English/Japanese sections. --check verifies the stored results and the generated documentation. test/comparison.test.ts recomputes wakusei's column on the same dates without installing third-party comparators; published limits are never raised automatically.

scripts/compare/ contains the reference vectors, request parameters, errors for each date and the worst dates. To download the horizon reference data again, and only that, run python3 -I scripts/compare/fetch-observer.py. Small angles are computed with atan2 rather than acos, which would round them to zero. The geometric Horizons vectors are rounded to 0.1 km. The fitted tables were built from Horizons too, so this measures agreement with the ephemeris they came from. A small sample cannot prove accuracy over a whole range or on other dates, or that one package is better overall.

Sources: [Astronomy Engine API](https://github.com/cosinekitty/astronomy/blob/master/source/js/README.md), [solarsystem](https://github.com/IoannisNasios/solarsystem/blob/master/README.md), [SunCalc](https://github.com/mourner/suncalc/blob/master/README.md), [Schlyter’s mean-of-date conventions and calendar range](https://stjarnhimlen.se/comp/ppcomp.html), [Horizons definitions](https://ssd.jpl.nasa.gov/horizons/manual.html).

### Not executed: README claims only

[Caelis Engine](https://github.com/HermeticaLabs/caelis-engine/blob/main/README.md) is AGPL-3.0 and advertises VSOP87B plus ELP/MPP02-LLR. [Pyswisseph](https://github.com/astrorigin/pyswisseph/blob/master/README.rst) is AGPL-3.0 and describes a high-precision ephemeris based on JPL DE431. [ephemeris](https://github.com/hemantgoswami/ephemeris/blob/master/README.md) describes a Moshier-derived implementation; its upstream [README](https://github.com/mivion/ephemeris/blob/master/README.md) declares GPL-2. These are **claims from the publishers' READMEs**, read on 2026-11-07, not measurements from this run. None was installed or run. Their READMEs give no error bounds under these conditions, so they have no scores here.
<!-- comparison:end -->
