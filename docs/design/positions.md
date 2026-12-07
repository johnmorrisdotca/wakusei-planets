# Planet and Moon positions

Draft for MODULES-528. The current measurements and date spans are in the [accuracy guide](../guides/accuracy.md).

```ts no-run
const venus = skyBody("venus", Date.UTC(2026, 5, 21, 12));
venus.eclipticDate; // { longitudeDeg, latitudeDeg }
```

Say whether the origin is the Sun, Earth’s centre or an observer. Keep geometry, apparent place and refraction explicit. The planets use VSOP87B in TT, the Moon uses ELP2000-82B in TT and Pluto uses its fitted table where available. Record the theory, scale and covered years with any future model metadata. Compare matched frames and instant conventions against Horizons before claiming any bound. The reference suite holds both full-range and modern samples independently.

## Additional comparisons

On the existing modern rows of `test/data/horizons.json`, the figures below are maximum directional differences in arcseconds against the JPL vectors. There are three heliocentric J2000 samples per planet and five geocentric lunar samples. Code ran directly from the published Astronomia 4.3.0 and Celestine 0.9.0 archives, with their MIT licences present.

| Body | Astronomia | Celestine |
|---|---:|---:|
| Mercury | 0.134 | 2.798 |
| Venus | 0.092 | 0.485 |
| Earth | 0.084 | — |
| Mars | 0.093 | 0.435 |
| Jupiter | 0.365 | 0.882 |
| Saturn | 0.335 | 0.948 |
| Uranus | 1.146 | 2.049 |
| Neptune | 2.097 | 2.049 |
| Moon | 4.964 | 2.356 |

For Astronomia, evaluate `new Planet(vsop87B<planet>).position2000(jdTt)` on each planet date, using `toJulianDate(toTerrestrialTime(ms))` for the TT Julian date. Its Moon uses `moonposition.position(jdTt)`. For Celestine, evaluate the heliocentric longitude and latitude exports at `(toTT(jdUtc) - 2451545) / 365250` and the Moon with `getMoonPosition(toTT(jdUtc), { includeSpeed: false })`. Use `dateEclipticToJ2000` from `scripts/compare/math.mjs` for both lunar results and for Celestine’s mean-of-date planet directions. Convert radians to degrees for `direction`. Use that module’s `arcsec` on each resulting unit vector and the corresponding Horizons vector. Retain dates from 1950 through 2050-01-01 12:00 UTC. The archives require no installed dependencies.

共通の JPL サンプルでの最大角度差を秒角で示します。惑星は各3時点、月は5時点です。この期間全体の誤差上限を示す表ではありません。
