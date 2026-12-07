# Space view

Draft for MODULES-518. See the [space view guide](../guides/space-view.md).

```ts no-run
const place = view.placeOf("mars"); // BodyPlace | null
if (place) view.goTo("mars");
```

The renderer uses the selected ephemeris, evaluated in its own time scale, at the UTC view clock. A screen result states the projection and pixel units. Test baked positions against the pure entry points and those against Horizons. Independently check body picking, scale and framing in wide views, reduced motion, and one frame at a time with the existing software WebGL freeze gate.
