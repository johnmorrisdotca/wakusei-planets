# Ecliptic ephemeris results

Draft for MODULES-536. The decision for houses and ayanamsa is a separate, low-priority package.

```ts no-run
planetMotion("mars", Date.UTC(2022, 10, 15)); // { longitudeDeg, longitudeRateDegPerDay, retrograde }
lunarMeanNode(Date.UTC(2026, 0, 1)); // { ascendingLongitudeDeg, descendingLongitudeDeg }
```

Use the apparent longitude of date for positions, signed speeds and stations. The model is the same planetary theory and TT conversion as the positions entry. The mean node uses the Meeus/ELP polynomial in TT and the mean ecliptic. Lunar crossings and apsides use the optional sky engine; small-body data come from JPL. Compare Mars station times with extrema in Horizons observer quantity 31 and true lunar crossings with its latitude zeros. For the mean node, test the published polynomial at a known epoch. The mean orbit is an analytical reference distinct from the physical crossing.
