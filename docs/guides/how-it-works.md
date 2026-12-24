---
title: How it works
section: explanation
order: 9
description: Where the numbers come from, how a body is oriented toward you and why a page full of them stays light.
---

## Data

Sizes, flattening, poles and rotation come from the IAU (Archinal et al., 2018) and NASA's fact sheets. Mercury to Neptune use a truncated VSOP87B series (Bretagnon and Francou), computed in terrestrial time; Pluto uses a table fitted to Horizons; the Moon uses the ELP2000-82B lunar theory (Chapront-Touzé and Chapront, IMCCE) truncated to its 540 largest terms. Jupiter's four large moons use L1.2 and eight of Saturn's moons, including Hyperion, use TASS1.7 (both from IMCCE, as optional entry points). The other moons are fitted to JPL Horizons positions for 1800 to 2199. The tests compare every planet, the Moon and every moon with Horizons ([Accuracy](accuracy.md)), and check that Saturn's rings are edge-on in March 2025 and that the new and full Moon fall on the right days.

## Journey stops

`JOURNEY_STOPS` has one row per body: name, kind, a moon's parent, radius, mean distance from the Sun (`sunAu`; 0 for the Sun, and the parent's distance for a moon), gravitational parameter `gmKm3s2`, mass and escape speed `escapeKmS`. `stopPlaceAu(id, ms)` is its position relative to the Sun, in astronomical units, at a date: the Sun is the origin, planets and dwarf planets come from `heliocentric`, and a moon is its parent's position plus its offset. Where no source gives a mass, the gravity fields are empty. The only star included is the Sun.

## Orienting a body toward you

For a given date, the package computes the pole, prime meridian and Sun direction in the viewer's frame (x to the right, y up, z toward you). Both line drawings and shaders use that pose. Light travel time is included, so Jupiter shows the face it had when the light left it.

## The shaded look

The shaded look is a sphere with a shader. Bands, craters, spots and polar caps are computed from latitude and longitude and lit from the Sun's direction, with the terminator softened by the atmosphere and with rings and planet casting shadows on each other. Crater shading is based on height.

## Staying light

Nothing is drawn until something changes, moving pictures are drawn at most thirty times a second, the shared renderer owns the single WebGL context and textures start small. The tests count draws, animation frames, contexts and GPU objects at rest and across a series of changes.
