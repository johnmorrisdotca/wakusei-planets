# Small bodies and fact sheets

Draft for MODULES-529. See the [comets guide](../guides/comets.md) and the [accuracy guide](../guides/accuracy.md).

```ts no-run
const comets = listComets();
comets[0]?.id; // A stable catalogue id, such as "halley"
```

Keep the JPL source epoch and units with the catalogue elements. The Kepler positions from osculating elements have a useful span around that epoch. Measure drift at dates on both sides against Horizons and keep the measured range next to the result. For physical facts use the source body radius and mass or GM, retaining missing values. Existing comet–shower links are source-specific. A standalone shower list needs the IAU Meteor Data Center or IMO identification, designation and activity window, plus an identified source revision.
