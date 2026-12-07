# Stars and constellations

Draft for MODULES-539. See the [star catalogue guide](../guides/stars.md).

```ts no-run
const sirius = starByName("Sirius");
if (sirius) starPosition(sirius, Date.UTC(2026, 0, 1)); // { rightAscension, declination }, degrees
```

Catalogue coordinates are in the J2000 frame. Advance them with the published proper-motion terms and a stated epoch. The resulting J2000 coordinates can be passed to hoshi-stars for the IAU constellation boundary lookup. Check catalogue precision against V/50 and name changes against the IAU working group. Compare future apparent positions against an independent astrometric reference with matched proper motion, parallax and frame, and test directions on either side of a boundary. Horizons is the reference for Solar System bodies.
