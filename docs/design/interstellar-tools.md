# interstellar-tools: what this package takes

Ticket: MODULES-530. The upstream catalogue was consulted as a checklist. See the acknowledgement in `NOTICE.md` and the disposition of each area below.

The package is MIT, one maintainer, and still on 0.x versions (read 2026-11-07; the licence line was read again on 2026-11-17, in `docs/design/ephemeris-survey.md`). A dependency would need a yes, and would be an optional peer or a dev tool, never the core. That yes is not given. Its own README calls the equations not yet battle-tested. Its Sun and Moon series is a short series, coarser than the positions this package already computes, so it is not an accuracy source.

Each piece:

| Piece | Decision |
|---|---|
| Shared types | Leave. They are tuples and result shapes, not data. |
| Body tables (planets, moons, asteroids, comets, belts, stars, galaxies) | Do not copy. The names are a checklist for the small-body work (MODULES-529). Every number is regenerated from JPL's Small-Body Database, or left out. |
| Time scales and the leap-second table | Use the package's own time conversion and IERS leap-second table for positions (MODULES-528, MODULES-538). |
| Equations (atmosphere, gravity, third body, entry, transfers) | Leave for the uchusen-rockets flight-physics comparison (MODULES-511b). |
| Tracking (SGP4, TLE, passes, look angles, ground tracks) | Leave for chikyu-earth to compare with its satellite.js implementation. |
| Maps and projections | Leave general cartography to chizu. Use the package's own maths for body maps (MODULES-546). |
| Sun and Moon position series | Leave. Coarser than what we already ship. |

This disposition covers catalogue scope and ownership. See [the upstream repository](https://github.com/phun-ky/interstellar-tools) and the [licence survey](ephemeris-survey.md).

カタログの収録対象を確認するために参照しました。軌道要素は JPL、うるう秒は IERS を出典とします。飛行力学は uchusen-rockets、人工衛星追跡は chikyu-earth、地図投影は chizu が担当します。
