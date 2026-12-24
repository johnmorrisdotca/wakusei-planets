---
title: Close approaches to the Earth
section: how-to
order: 21
description: "Every near-Earth object approach within 0.05 au of the Earth from 2026 to 2036, and the close ones since 1900, from JPL's close-approach data: dates, distances, speeds and sizes. The 134 kB table is included only by /approaches."
---

`/approaches` lists 4,183 close approaches of near-Earth objects: every one within 0.05 au (7.5 million km, 19 lunar distances) from 2026-01-01 to 2036-12-31 (3,013 approaches), and those within 0.002 au (0.8 lunar distances) from 1900 to the end of 2025 (1,170). The data is JPL's close-approach table, read on 2026-11-11. It runs anywhere, with no DOM or three.js, and reads no clock. The table (about 134 kB gzipped) belongs to this entry point only, so a page that does not import `/approaches` does not download it.

```ts
import { APPROACH_NOTE, nearestApproaches, nextApproach } from "@johnmorrisdotca/wakusei-planets/approaches";

const apophis = nextApproach("Apophis", Date.UTC(2026, 10, 11))!;
console.log(apophis.fullName, "passes on", new Date(apophis.date).toISOString(), "at", Math.round(apophis.distanceKm), "km,", apophis.distanceLunar.toFixed(3), "lunar distances, at", apophis.speedKmS.toFixed(1), "km/s");
for (const a of nearestApproaches(3, { from: Date.UTC(2026, 10, 11) })) console.log(a.fullName, new Date(a.date).toISOString().slice(0, 10), Math.round(a.distanceKm), "km");
console.log(APPROACH_NOTE.text);
```

## These are predictions

Each approach is a prediction from the orbit JPL had on the day the data was read. It changes as new observations refine the orbit, and objects discovered after that day are missing (nearly all small ones are found only days before they pass). `APPROACH_NOTE` says this, with the fetch date and the two parts of the table (`coverage.wide` and `coverage.close`), and each record has a `predicted` flag, which is true for dates after the fetch. Show the note wherever you show the table. To refresh the table, run `scripts/make-approaches-data.py --refresh`, which queries JPL again.

## Record fields

`designation`, `number`, `name` and `fullName`; `date` (milliseconds since 1970, UTC) and `jdTdb`, with `timeSigma` (JPL's 3-sigma time uncertainty in minutes, with `lessThan` where JPL gives only "under a minute"); `distanceAu`, `distanceKm` and `distanceLunar` (nominal, centre to centre), with `minDistanceAu` and `maxDistanceAu` (the 3-sigma range); `speedKmS` relative to the Earth; and the size. JPL's calendar strings are in TDB, about a minute ahead of UTC: Apophis' pass is 21:46 TDB on JPL's page and 21:45 UTC here.

Size is given two ways. `H` is the absolute magnitude, and `sizeRange` is the diameter it implies for albedos of 0.25 (bright, stony, smaller) and 0.05 (dark, larger), `APPROACH_ALBEDO`. The two differ by a factor of 2.2, so treat this as a range. Where JPL has a measured diameter (39 records), `diameterKm` and `diameterSigmaKm` give it, and it is the better figure. The close-approach table's H can differ from the orbit database's: Apophis is 19.09 here and 19.7 in `/asteroids`.

## Functions

| Function | Gives |
|---|---|
| `approachList()` | every approach, oldest first |
| `approachesBetween(from, to)` | those in a range of dates |
| `nearestApproaches(count, filter?)` | the closest, nearest first |
| `nextApproach(object, after)` | the next approach of a number, designation or name after a given time (you pass the time, since the module reads no clock) |
| `approachesOf(object)` | every approach of one object |
| `approachesWhere(filter)` | by date, distance (`maxAu`, `maxLunar`), size (`minDiameterKm`, `maxDiameterKm`), object or prediction |
| `approachSizeRange(H)` and `approachDiameterKm(approach)` | the size range from H, and the best single diameter |

```ts
import { approachesWhere } from "@johnmorrisdotca/wakusei-planets/approaches";

const near = approachesWhere({ from: Date.UTC(2026, 10, 11), to: Date.UTC(2030, 0, 1), maxLunar: 5, minDiameterKm: 0.1 });
for (const a of near) console.log(new Date(a.date).toISOString().slice(0, 10), a.fullName, a.distanceLunar.toFixed(2), "lunar distances");
```

For size filters, the diameter is the measured one, or otherwise the geometric mean of the size range.

## Data sources

`scripts/make-approaches-data.py` made two list requests to JPL's Close-Approach Data API (version 1.5), asking for diameter and full name, on 2026-11-11. NASA data is a US government work in the public domain, as [NOTICE.md](../../NOTICE.md) notes. Distances are between the centres of the object and the Earth. Unlike `/asteroids` and `/nearest`, which compute positions from orbits, this table is JPL's own result.
