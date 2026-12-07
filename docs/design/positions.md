# Planet and Moon positions

Draft for MODULES-528. The current measurements and date spans are in the [accuracy guide](../guides/accuracy.md).

```ts no-run
const venus = skyBody("venus", Date.UTC(2026, 5, 21, 12));
venus.eclipticDate; // { longitudeDeg, latitudeDeg }
```

Say whether the origin is the Sun, Earth’s centre or an observer. Keep geometry, apparent place and refraction explicit. The planets use VSOP87B in TT, the Moon uses ELP2000-82B in TT and Pluto uses its fitted table where available. Record the theory, scale and covered years with any future model metadata. Compare matched frames and instant conventions against Horizons before claiming any bound. The reference suite holds both full-range and modern samples independently.
