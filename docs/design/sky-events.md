# Events in the sky

Draft for MODULES-534. The [sky events guide](../guides/sky-events.md) records measured results by event.

```ts no-run
const events = riseSetTimes("moon", Date.UTC(2026, 5, 21, 12), {
  observer: { latitude: 35.69, longitude: 139.69 },
  timeZone: "Asia/Tokyo",
});
// { rise: Date | null, set: Date | null, transit: Date | null, horizon }
```

The optional astronomy-engine peer handles event searches. A local calendar day needs an explicit time zone. Preserve the start-inclusive interval rule where the function takes a range. Record the peer’s Earth-rotation model and the UTC conversion with the event measurements. Check normal and polar days, 23- and 25-hour days and the cases near the search boundaries. Compare rise, set and transit with Horizons and USNO, and eclipse type, times and geometry with NASA’s catalogue.
