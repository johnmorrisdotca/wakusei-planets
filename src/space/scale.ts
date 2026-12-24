// The two scales the space view can show. The true one is the Earth's radius for a unit and the real distances in it; the compressed one keeps every direction but squeezes the
// distances so that the Moon, the Sun and Neptune fit one view. Pure.
import { BODIES, MOONS_OF, type MoonId } from "../facts.ts";
import { meanSunAu } from "../ephemeris.ts";
import { moonOffset } from "../scene/orient.ts";
import type { Vec3 } from "../vec.ts";
import { AU_IN_EARTH_RADII, EARTH_RADIUS_KM, SPACE_DWARFS, SPACE_MINORS, type SpaceDwarf, type SpaceFrame, type SpaceMinor, type SpacePlanet } from "./frame.ts";

/**
 * The scale the space view is drawn in: `compressed` squeezes the distances so the Moon, the Sun and Neptune fit one view, and `true` keeps the real ones.
 *
 * @example
 * ```ts
 * import { placeMoon, type ScaleMode } from "@johnmorrisdotca/wakusei-planets/space";
 *
 * const mode: ScaleMode = "compressed";
 * console.log(placeMoon(mode, [0.00257, 0, 0]));
 * ```
 */
export type ScaleMode = "compressed" | "true";

const MOON_AU = 0.00257;
/**
 * The Moon's distance in a compressed view, in Earth radii (the true one is about 60). It is well inside the gap between the Earth's orbit and the next one in.
 *
 * @example
 * ```ts
 * import { MOON_COMPRESSED } from "@johnmorrisdotca/wakusei-planets/space";
 *
 * console.log(MOON_COMPRESSED);
 * ```
 */
export const MOON_COMPRESSED = 3.5;
/**
 * One astronomical unit in a compressed view, in Earth radii (the true one is about 23,500): the Sun is this far from the Earth, and each planet's distance from the Sun is this times its distance in astronomical units to the power 0.45.
 *
 * @example
 * ```ts
 * import { SUN_COMPRESSED } from "@johnmorrisdotca/wakusei-planets/space";
 *
 * console.log(SUN_COMPRESSED);
 * ```
 */
export const SUN_COMPRESSED = 70;
const SPREAD = 0.45;

const length = (v: Vec3): number => Math.hypot(v[0], v[1], v[2]);
const scaled = (v: Vec3, k: number): Vec3 => [v[0] * k, v[1] * k, v[2] * k];

/**
 * A position in astronomical units from the Earth's centre, converted to Earth radii at true distance.
 *
 * @param v - The position, in astronomical units.
 * @returns The same direction, in Earth radii.
 *
 * @example
 * ```ts
 * import { truePosition } from "@johnmorrisdotca/wakusei-planets/space";
 *
 * console.log(truePosition([0.00257, 0, 0]).map(Math.round));
 * ```
 */
export const truePosition = (v: Vec3): Vec3 => scaled(v, AU_IN_EARTH_RADII);

/**
 * The same direction at a compressed distance from the Earth: the Moon is 10 Earth radii away, and a body k times further than the Moon is k^0.25 times as far here.
 *
 * @param v - The position, in astronomical units from the Earth's centre.
 * @returns The position in Earth radii, compressed; the centre stays at the centre.
 *
 * @example
 * ```ts
 * import { compress } from "@johnmorrisdotca/wakusei-planets/space";
 *
 * console.log(compress([0.00257, 0, 0]), compress([0, 0, 0]));
 * ```
 */
export function compress(v: Vec3): Vec3 {
  const l = length(v);
  return l === 0 ? [0, 0, 0] : scaled(v, (MOON_COMPRESSED * (l / MOON_AU) ** 0.25) / l);
}

/**
 * The Moon, from the Earth's centre.
 *
 * @param mode - The scale.
 * @param geo - The Moon's position in astronomical units from the Earth's centre.
 * @returns Where to draw it, in Earth radii.
 *
 * @example
 * ```ts
 * import { placeMoon } from "@johnmorrisdotca/wakusei-planets/space";
 *
 * console.log(placeMoon("true", [0.00257, 0, 0]).map(Math.round));
 * ```
 */
export const placeMoon = (mode: ScaleMode, geo: Vec3): Vec3 => (mode === "true" ? truePosition(geo) : compress(geo));

/**
 * The Sun, from the Earth's centre. In a compressed view it is in its real direction at the distance the Earth's orbit has from the Sun there, so the Earth lies on its own orbit.
 *
 * @param mode - The scale.
 * @param geo - The Sun's position in astronomical units from the Earth's centre.
 * @returns Where to draw it, in Earth radii.
 *
 * @example
 * ```ts
 * import { placeSun } from "@johnmorrisdotca/wakusei-planets/space";
 *
 * console.log(placeSun("compressed", [1, 0, 0]));
 * ```
 */
export function placeSun(mode: ScaleMode, geo: Vec3): Vec3 {
  if (mode === "true") return truePosition(geo);
  const l = length(geo);
  return l === 0 ? [0, 0, 0] : scaled(geo, (SUN_COMPRESSED * l ** SPREAD) / l);
}

/**
 * A position `helio` astronomical units from the Sun (a planet, or a point on its orbit), placed around the Sun drawn at `sun`. At true scale it is unchanged. Compressed: the same direction from
 * the Sun, at `SUN_COMPRESSED` Earth radii times its distance in astronomical units to the power 0.45, so Neptune's orbit is about 4.6 times the Earth's (in reality it is 30 times as far).
 *
 * @param mode - The scale.
 * @param sun - Where the Sun is drawn, in Earth radii.
 * @param helio - The position in astronomical units from the Sun.
 * @returns Where to draw it, in Earth radii from the Earth's centre.
 *
 * @example
 * ```ts
 * import { placeAround } from "@johnmorrisdotca/wakusei-planets/space";
 *
 * console.log(placeAround("compressed", [44, 0, 0], [1, 0, 0]));
 * ```
 */
export function placeAround(mode: ScaleMode, sun: Vec3, helio: Vec3): Vec3 {
  if (mode === "true") return [sun[0] + helio[0] * AU_IN_EARTH_RADII, sun[1] + helio[1] * AU_IN_EARTH_RADII, sun[2] + helio[2] * AU_IN_EARTH_RADII];
  const l = length(helio);
  if (l === 0) return sun;
  const d = (SUN_COMPRESSED * l ** SPREAD) / l;
  return [sun[0] + helio[0] * d, sun[1] + helio[1] * d, sun[2] + helio[2] * d];
}

type BaseBody = "sun" | "earth" | "moon" | SpacePlanet | SpaceDwarf | SpaceMinor;

/** The sizes a compressed view gives bodies large enough to see, in Earth radii. The Moon is at its true size beside the Earth (0.273 of it), so it never looks as big as the Earth. */
const COMPRESSED_RADIUS: Record<"sun" | "earth" | "moon" | SpacePlanet, number> = { sun: 5, earth: 1, moon: 0.273, mercury: 0.5, venus: 0.8, mars: 0.6, jupiter: 1.8, saturn: 1.6, uranus: 1.0, neptune: 1.0, pluto: 0.4 };
/** A dwarf planet in a compressed view: its true size or this, whichever is the larger, in Earth radii. */
const COMPRESSED_DWARF = 0.3;
/** A minor body in a compressed view: its true size or this, whichever is the larger, in Earth radii (a speck beside a dwarf planet). */
const COMPRESSED_MINOR = 0.2;

/**
 * A body's radius in Earth radii: the real one, or one large enough to see in a compressed view.
 *
 * @param id - The Sun, the Earth, the Moon, a planet, a dwarf planet or a minor body.
 * @param mode - The scale.
 * @returns The radius to draw it at, in Earth radii.
 *
 * @example
 * ```ts
 * import { radiusIn } from "@johnmorrisdotca/wakusei-planets/space";
 *
 * console.log(radiusIn("moon", "true").toFixed(3), radiusIn("moon", "compressed"));
 * ```
 */
export function radiusIn(id: "sun" | "earth" | "moon" | SpacePlanet | SpaceDwarf | SpaceMinor, mode: ScaleMode): number {
  if ((SPACE_MINORS as readonly string[]).includes(id)) return mode === "true" ? BODIES[id as SpaceMinor].radiusKm / EARTH_RADIUS_KM : Math.max(COMPRESSED_MINOR, BODIES[id as SpaceMinor].radiusKm / EARTH_RADIUS_KM);
  if ((SPACE_DWARFS as readonly string[]).includes(id)) return mode === "true" ? BODIES[id].radiusKm / EARTH_RADIUS_KM : Math.max(COMPRESSED_DWARF, BODIES[id].radiusKm / EARTH_RADIUS_KM);
  return mode === "true" ? BODIES[id].radiusKm / EARTH_RADIUS_KM : COMPRESSED_RADIUS[id as keyof typeof COMPRESSED_RADIUS];
}

/** The planets, nearest the Sun first, whose orbits a moon's orbit must not reach across in a compressed view. */
const ORBIT_ROW = ["mercury", "venus", "earth", "mars", "jupiter", "saturn", "uranus", "neptune", "pluto"] as const;
const compressedOrbit = (au: number): number => SUN_COMPRESSED * au ** SPREAD;

/** The room a planet's moons have round it in a compressed view, in Earth radii: well inside the gap to the nearer of the orbits next to its own. */
function room(host: SpacePlanet | SpaceDwarf): number {
  const at = ORBIT_ROW.indexOf(host as (typeof ORBIT_ROW)[number]);
  if (at < 0) return Number.POSITIVE_INFINITY;
  const mine = compressedOrbit(meanSunAu(host as SpacePlanet));
  const gaps = [ORBIT_ROW[at - 1], ORBIT_ROW[at + 1]].filter((id) => id !== undefined).map((id) => Math.abs(compressedOrbit(meanSunAu(id)) - mine));
  return 0.35 * Math.min(...gaps);
}

const reaches = new Map<SpacePlanet | SpaceDwarf, number>();
/** A moon so far out beyond the others that, if it set the scale, every other moon of its planet would be crowded into a few radii: Phoebe is 183 Saturn radii away and Iapetus, the next, 58. It is drawn just past the farthest of the others. */
const OUTLIERS: ReadonlySet<string> = new Set(["phoebe"]);
/** How far out a body's moons go, in its radii: the farthest any of them is found in a year of looks (an outlier does not count). */
function reachOf(host: SpacePlanet | SpaceDwarf): number {
  let reach = reaches.get(host);
  if (reach === undefined) {
    reach = 0;
    const start = Date.UTC(2026, 0, 1);
    for (const moon of (MOONS_OF as Record<string, readonly MoonId[]>)[host] ?? []) if (!OUTLIERS.has(moon)) for (let i = 0; i < 24; i += 1) reach = Math.max(reach, length(moonOffset(moon, start + i * 15 * 86_400_000)));
    reaches.set(host, reach);
  }
  return reach;
}

/**
 * How far from its planet a moon is drawn, in the planet's radii, when it is really `distance` radii away. At true scale it is unchanged. Compressed: the same (but never inside the planet's rings: a moon that really goes through them is drawn just outside), until the farthest of the planet's moons would
 * reach across the gap to the next planet's orbit; then every moon is drawn nearer, the farthest at about a third of the gap and the nearer ones keeping their order, so no moon's orbit crosses another planet's,
 * and none is drawn nearer than 1.5 radii or inside the planet's rings (Mimas stays outside Saturn's, Proteus outside Neptune's), so a camera at a moon is never in the ring plane.
 *
 * @param mode - The scale.
 * @param host - The planet or dwarf planet the moon orbits.
 * @param distance - The moon's distance from the centre of the planet, in the planet's radii.
 * @returns The distance to draw it at, in the planet's radii.
 *
 * @example
 * ```ts
 * import { moonDistance } from "@johnmorrisdotca/wakusei-planets/space";
 *
 * console.log(moonDistance("compressed", "neptune", 222).toFixed(1));
 * ```
 */
export function moonDistance(mode: ScaleMode, host: SpacePlanet | SpaceDwarf, distance: number): number {
  if (mode === "true") return distance;
  const reach = reachOf(host);
  const radius = radiusIn(host, "compressed");
  const space = room(host);
  // a moon that really goes inside the planet's rings (Amalthea in Jupiter's gossamer ring, Saturn's small moons round the A ring and the F ring) is drawn just outside them, in the order the moons are, in the little room between the ring and the next moon
  const inner = nearestOf(host);
  if (distance < inner) return inner + 0.25 * (distance / inner) ** 8;
  if (reach === 0 || reach * radius <= space) return distance;
  // from the nearest a moon may be drawn (clear of the globe and its rings) out to the room's edge, in the order the moons are: a moon drawn in the ring plane, or inside the globe, put the camera riding beside it in the rings
  const near = nearestOf(host);
  const far = Math.max(space / radius, near * 1.6);
  // beyond the reach (an outlier) the curve flattens: a little past the farthest of the others, in the order the moons are
  const t = Math.sqrt(distance / reach);
  return Math.min(distance, near + (far - near) * (t <= 1 ? t : 1 + 0.15 * (1 - 1 / t)));
}

/** The squeezed view draws moons this many times their real size, unless a moon would pass a limit. 1 is today's size. True distances ignore it. */
export const MOON_SIZE_DEFAULT = 2;

/**
 * How many times larger than life to draw a planet's moons in the squeezed view. Every moon gets the same factor, so they keep their real order of size. The factor is the one asked for, or less when that would draw a moon bigger than a quarter of its planet, into the planet or its rings, or across to the next moon's orbit. True scale always returns 1 and is not clamped.
 *
 * @param mode - The scale. `true` ignores `size`.
 * @param host - The planet the moons orbit.
 * @param size - The factor asked for (1, 2, 4, 8, or any number from 1 to 8).
 * @param moons - Each moon's radius and orbital distance, both in radii of the planet. The distance is the one `moonDistance` draws.
 * @returns The factor to use, and whether it is less than the one asked for.
 *
 * @example
 * ```ts
 * import { moonSizeFactor } from "@johnmorrisdotca/wakusei-planets/space";
 *
 * console.log(moonSizeFactor("true", "jupiter", 4, [{ radius: 0.04, orbit: 6 }]).factor);
 * ```
 */
export function moonSizeFactor(mode: ScaleMode, host: SpacePlanet | SpaceDwarf, size: number, moons: readonly { radius: number; orbit: number }[]): { factor: number; clamped: boolean } {
  if (mode !== "compressed") return { factor: 1, clamped: false };
  const asked = Math.min(8, Math.max(1, Number.isFinite(size) ? size : MOON_SIZE_DEFAULT));
  const bands = BODIES[host].rings ?? [];
  const ringOuter = bands.length === 0 ? 0 : Math.max(...bands.map((band) => band.to)) / BODIES[host].radiusKm;
  let factor = asked;
  for (const moon of moons) {
    if (!(moon.radius > 0)) continue;
    let cap = 0.25;
    cap = Math.min(cap, Math.max(moon.radius, moon.orbit - 1.05));
    if (ringOuter > 0 && moon.orbit > ringOuter + 0.05) cap = Math.min(cap, Math.max(moon.radius, moon.orbit - ringOuter - 0.05));
    for (const other of moons) {
      if (other === moon) continue;
      // a moon more than ten times the size of the other, or less than a tenth of it, is not held by it: at the same distance from the planet they may be on opposite sides (Telesto and Calypso, a sixtieth of a turn ahead of and behind Tethys, Helene beside Dione) and a speck hidden by a big moon is no loss
      if (other.radius > 0 && (other.radius > moon.radius * 10 || moon.radius > other.radius * 10)) continue;
      // two at the same distance (within a fiftieth of a radius: Telesto and Calypso) are side by side on the circle, not one behind the other
      if (Math.abs(moon.orbit - other.orbit) < 0.02) continue;
      cap = Math.min(cap, Math.max(moon.radius, Math.abs(moon.orbit - other.orbit) * 0.9));
    }
    factor = Math.min(factor, cap / moon.radius);
  }
  factor = Math.max(1, factor);
  return { factor, clamped: factor + 1e-6 < asked };
}

/** Read a `moon-size` attribute or property: a number from 1 to 8, or 2 when it is missing or not a number. */
export function readMoonSize(value: string | number | null | undefined): number {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n)) return MOON_SIZE_DEFAULT;
  return Math.min(8, Math.max(1, n));
}

/** The nearest a moon is drawn to its planet in a compressed view, in the planet's radii: outside the globe, and outside its rings with a little room, so the moon never sits in the ring plane. */
function nearestOf(host: SpacePlanet | SpaceDwarf): number {
  const facts = BODIES[host];
  const bands = facts.rings ?? [];
  const ringEdge = bands.length === 0 ? 0 : Math.max(...bands.map((band) => band.to)) / facts.radiusKm;
  return Math.max(1.5, ringEdge * 1.15);
}

/**
 * Where every body of the view is, in Earth radii from the Earth's centre, at one moment: the Earth at the centre, the Moon, the Sun and the planets. The same mapping places
 * the bodies and the lines of their orbits (`orbitLine`), so a body is always on its own orbit.
 *
 * @param mode - The scale.
 * @param frame - Where everything is, from `frameAt`.
 * @returns The place of each body.
 *
 * @example
 * ```ts
 * import { frameAt, placeBodies } from "@johnmorrisdotca/wakusei-planets/space";
 *
 * const places = placeBodies("compressed", frameAt(Date.UTC(2026, 10, 2)));
 * console.log(Object.keys(places).length);
 * ```
 */
export function placeBodies(mode: ScaleMode, frame: SpaceFrame): Record<BaseBody, Vec3> {
  const sun = placeSun(mode, frame.sun);
  const all = { earth: [0, 0, 0] as Vec3, moon: placeMoon(mode, frame.moon), sun } as Record<BaseBody, Vec3>;
  const helio = (geo: Vec3): Vec3 => [geo[0] - frame.sun[0], geo[1] - frame.sun[1], geo[2] - frame.sun[2]];
  for (const [id, geo] of Object.entries(frame.planets) as [SpacePlanet, Vec3][]) all[id] = placeAround(mode, sun, helio(geo));
  for (const [id, geo] of Object.entries(frame.dwarfs) as [SpaceDwarf, Vec3][]) all[id] = placeAround(mode, sun, helio(geo));
  for (const [id, geo] of Object.entries(frame.minors) as [SpaceMinor, Vec3][]) all[id] = placeAround(mode, sun, helio(geo));
  return all;
}

/**
 * The line of a body's orbit as the view draws it: the points from `planetOrbit` (astronomical units from the Sun) placed around the Sun at `sun` by the same mapping as the bodies.
 *
 * @param mode - The scale.
 * @param sun - Where the Sun is drawn, from `placeSun` or `placeBodies`.
 * @param points - The orbit, from `planetOrbit`.
 * @returns The same points, in Earth radii from the Earth's centre.
 *
 * @example
 * ```ts
 * import { frameAt, orbitLine, placeSun, planetOrbit } from "@johnmorrisdotca/wakusei-planets/space";
 *
 * const ms = Date.UTC(2026, 10, 2);
 * console.log(orbitLine("compressed", placeSun("compressed", frameAt(ms).sun), planetOrbit("earth", ms, 24)).length);
 * ```
 */
export const orbitLine = (mode: ScaleMode, sun: Vec3, points: readonly Vec3[]): Vec3[] => points.map((p) => placeAround(mode, sun, p));
