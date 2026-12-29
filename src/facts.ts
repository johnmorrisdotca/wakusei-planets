// What is known about each body: sizes, tilt, poles and rotation from the IAU Working Group on Cartographic Coordinates and Rotational Elements (Archinal et al., 2018) and NASA's
// planetary fact sheets, plus the few features a line drawing shows. Facts, not artwork: every picture is drawn from these numbers.
import { REVISIONS } from "./data/revisions.data.ts";
import { RENAMED_IDS } from "./revisions.ts";
import { bodyTags, type Tagged } from "./tag-assignments.ts";

/**
 * The planets and the dwarf planet Pluto, nearest the Sun first.
 *
 * @example
 * ```ts
 * import { PLANET_IDS } from "@johnmorrisdotca/wakusei-planets";
 *
 * console.log(PLANET_IDS.join(", "));
 * ```
 */
export const PLANET_IDS = ["mercury", "venus", "earth", "mars", "jupiter", "saturn", "uranus", "neptune", "pluto"] as const;
/**
 * The package's dwarf planet group besides Pluto, nearest the Sun first by the size of their orbits. Includes the candidates Orcus, Quaoar, Gonggong and Sedna.
 *
 * @example
 * ```ts
 * import { DWARF_IDS } from "@johnmorrisdotca/wakusei-planets";
 *
 * console.log(DWARF_IDS.join(", "));
 * ```
 */
export const DWARF_IDS = ["ceres", "orcus", "haumea", "quaoar", "makemake", "gonggong", "eris", "sedna"] as const;
/**
 * The minor bodies beyond the dwarf planets that the package knows by name: the asteroids Bennu, Eros, Vesta and Pallas, the centaurs Chiron and Pholus, Halley's comet and Arrokoth, listed nearest the Sun first by the size of their orbits (except Halley, a long ellipse, which comes after the centaurs).
 *
 * @example
 * ```ts
 * import { MINOR_IDS } from "@johnmorrisdotca/wakusei-planets";
 *
 * console.log(MINOR_IDS.join(", "));
 * ```
 */
export const MINOR_IDS = ["bennu", "eros", "vesta", "pallas", "chiron", "pholus", "halley", "arrokoth"] as const;
/**
 * The moons the package draws, by planet or dwarf planet. The moons it drew first come first, from the nearest out, and the small ones that came later with their real shapes (Amalthea and Thebe, Saturn's small moons, Hyperion, Phoebe and Larissa) follow in the same order, so a page that takes the first moon of a planet, or goes through them one by one, still meets the big ones first.
 *
 * @example
 * ```ts
 * import { MOONS_OF } from "@johnmorrisdotca/wakusei-planets";
 *
 * console.log(MOONS_OF.jupiter.join(", "));
 * ```
 */
export const MOONS_OF = {
  earth: ["moon"],
  mars: ["phobos", "deimos"],
  jupiter: ["io", "europa", "ganymede", "callisto", "amalthea", "thebe"],
  saturn: ["mimas", "enceladus", "tethys", "dione", "rhea", "titan", "iapetus", "pan", "daphnis", "atlas", "prometheus", "pandora", "epimetheus", "janus", "telesto", "calypso", "helene", "hyperion", "phoebe"],
  uranus: ["miranda", "ariel", "umbriel", "titania", "oberon"],
  neptune: ["proteus", "triton", "nereid", "larissa"],
  pluto: ["charon", "styx", "nix", "kerberos", "hydra"],
  orcus: ["vanth"],
  haumea: ["hiiaka", "namaka"],
  eris: ["dysnomia"],
} as const;

/**
 * The name of a planet or of Pluto: `mercury` to `pluto`.
 *
 * @example
 * ```ts
 * import { PLANET_IDS, type PlanetId } from "@johnmorrisdotca/wakusei-planets";
 *
 * const id: PlanetId = PLANET_IDS[4];
 * console.log(id);
 * ```
 */
export type PlanetId = (typeof PLANET_IDS)[number];
/**
 * The name of a dwarf planet besides Pluto: `ceres`, `eris`, `haumea`...
 *
 * @example
 * ```ts
 * import { DWARF_IDS, type DwarfId } from "@johnmorrisdotca/wakusei-planets";
 *
 * const id: DwarfId = DWARF_IDS[0];
 * console.log(id);
 * ```
 */
export type DwarfId = (typeof DWARF_IDS)[number];
/**
 * The name of a minor body: `vesta`, `pallas`, `chiron`, `pholus` or `halley`.
 *
 * @example
 * ```ts
 * import { MINOR_IDS, type MinorId } from "@johnmorrisdotca/wakusei-planets";
 *
 * const id: MinorId = MINOR_IDS[4];
 * console.log(id);
 * ```
 */
export type MinorId = (typeof MINOR_IDS)[number];
/**
 * A body a moon can go round: a planet, Pluto or another dwarf planet.
 *
 * @example
 * ```ts
 * import { MOONS_OF, type HostId } from "@johnmorrisdotca/wakusei-planets";
 *
 * const host: HostId = "eris";
 * console.log(MOONS_OF[host]);
 * ```
 */
export type HostId = PlanetId | DwarfId;
/**
 * The name of a moon the package draws, such as `moon`, `io` or `titan`.
 *
 * @example
 * ```ts
 * import { MOONS_OF, type MoonId } from "@johnmorrisdotca/wakusei-planets";
 *
 * const id: MoonId = MOONS_OF.saturn[5];
 * console.log(id);
 * ```
 */
export type MoonId = (typeof MOONS_OF)[keyof typeof MOONS_OF][number];
/**
 * The name of a body: `sun`, a planet, a dwarf planet, a minor body or a moon.
 *
 * @example
 * ```ts
 * import { lineSvg, type BodyId } from "@johnmorrisdotca/wakusei-planets";
 *
 * const id: BodyId = "mars";
 * console.log(lineSvg(id, { size: 64 }).length > 100);
 * ```
 */
export type BodyId = "sun" | PlanetId | DwarfId | MinorId | MoonId;
/**
 * How a body is drawn: `line` (an outline drawing), `realistic` and `painted` (a real surface map; `painted` is the same maps), or `illustrated` (shaded from the numbers, not a default).
 *
 * @example
 * ```ts
 * import { type Look } from "@johnmorrisdotca/wakusei-planets";
 *
 * const looks: Look[] = ["line", "realistic", "painted", "illustrated"];
 * console.log(looks.length);
 * ```
 */
export type Look = "line" | "realistic" | "painted" | "illustrated";

/**
 * One band of a ring system, in kilometres from the planet's centre: how much light it stops (`alpha`, 0 to 1) and how bright it is (`tone`, 0 dark, 1 bright).
 *
 * @example
 * ```ts
 * import { BODIES, type RingBand } from "@johnmorrisdotca/wakusei-planets";
 *
 * const bands: readonly RingBand[] = BODIES.saturn.rings ?? [];
 * console.log(bands.length, bands[2]?.from);
 * ```
 */
export interface RingBand {
  from: number;
  to: number;
  /** The band's normal optical depth, from NASA's NSSDCA ring fact sheets. */
  tau: number;
  /** The share of light it stops from above, from `tau` by `ringOpacity`. */
  alpha: number;
  tone: number;
}

/**
 * A thing a line drawing shows on a body's surface, placed by longitude and latitude in degrees (angular sizes in degrees): a circle, an oval, a band of latitude or a line.
 *
 * @example
 * ```ts
 * import { BODIES, type Feature } from "@johnmorrisdotca/wakusei-planets";
 *
 * const features: readonly Feature[] = BODIES.jupiter.features ?? [];
 * console.log(features.length);
 * ```
 */
export type Feature =
  | { kind: "circle"; lon: number; lat: number; radius: number; fill?: boolean }
  | { kind: "oval"; lon: number; lat: number; rx: number; ry: number; fill?: boolean }
  | { kind: "band"; lat: number }
  | { kind: "line"; points: readonly (readonly [number, number])[]; close?: boolean };

/**
 * The facts of one body: its radius, flattening, axial tilt, pole, prime meridian, rotation, colour, rings and the features a line drawing shows.
 *
 * @example
 * ```ts
 * import { BODIES, type BodyFacts } from "@johnmorrisdotca/wakusei-planets";
 *
 * const uranus: BodyFacts = BODIES.uranus;
 * console.log(uranus.tiltDeg, uranus.rotationHours);
 * ```
 */
export interface BodyFacts {
  id: BodyId;
  /** What it is: a star, a planet, a dwarf planet, a moon, or one of the minor bodies: an `asteroid`, a `centaur` (between Jupiter and Neptune) or a `comet`. */
  kind: "star" | "planet" | "dwarf-planet" | "moon" | "asteroid" | "centaur" | "comet";
  /** The planet or dwarf planet a moon goes round. */
  parent?: HostId;
  name: { en: string; ja: string; fr: string };
  /** The equatorial radius in kilometres (a moon's mean radius). */
  radiusKm: number;
  /** (equatorial − polar) / equatorial. */
  flattening: number;
  /** The angle between the spin axis and the orbit's normal, in degrees. Above 90 the spin is backwards. */
  tiltDeg: number;
  /** The north pole's right ascension and declination, J2000, in degrees (IAU). */
  pole: { ra: number; dec: number };
  /** The prime meridian at J2000, in degrees, and how fast it turns, in degrees a day (negative: backwards). */
  prime: { w0: number; rate: number };
  /** The sidereal rotation period in hours; negative when it turns backwards. */
  rotationHours: number;
  /** A moon that always shows the same face to its planet. */
  synchronous?: boolean;
  /** The semi-axes in kilometres along the line to the planet, along the orbit and along the pole, for a moon that is far from round. */
  axesKm?: readonly [number, number, number];
  /** The body's mean colour, `#rrggbb`. */
  colour: string;
  /** The longitude a portrait faces, degrees east: the side with the body's best-known features. */
  showLon?: number;
  rings?: readonly RingBand[];
  features?: readonly Feature[];
  /** Which drawing of the body this is: 1 for its first, and one more each time a release redraws its line drawing. Counted by `pnpm revisions`, never typed. On every body in `BODIES`; a star made from numbers has none. */
  revision?: number;
  /** The package version this revision first shipped in. A body not yet released says "next". */
  revisedIn?: string;
}

const f = (id: BodyId, kind: BodyFacts["kind"], en: string, ja: string, fr: string, radiusKm: number, flattening: number, tiltDeg: number, ra: number, dec: number, w0: number, rate: number, rotationHours: number, colour: string, more: Partial<BodyFacts> = {}): Tagged<BodyFacts> & { revision: number; revisedIn: string } => ({
  id,
  kind,
  name: { en, ja, fr },
  radiusKm,
  flattening,
  tiltDeg,
  pole: { ra, dec },
  prime: { w0, rate },
  rotationHours,
  colour,
  revision: REVISIONS[id][0],
  revisedIn: REVISIONS[id][1],
  ...more,
  tags: bodyTags(id, kind),
});

const bandsAt = (lats: readonly number[]): Feature[] => lats.map((lat) => ({ kind: "band", lat }));
const dots = (list: readonly (readonly [number, number, number])[]): Feature[] => list.map(([lon, lat, radius]) => ({ kind: "circle", lon, lat, radius }));

// The IAU north poles and prime meridians (J2000) are Archinal et al. 2018 (Celestial Mechanics and Dynamical Astronomy 130:22). A moon that keeps one face to its planet is oriented from the geometry, so its own pole is its planet's.
/**
 * The fraction of light a ring band blocks when it is seen from above, from its normal optical depth: 1 − exp(−tau). This is the opacity a band is drawn with, before the drawing's minimum (`ringStrip` keeps a whole system just visible).
 *
 * @param tau - The band's normal optical depth.
 * @returns The opacity, from 0 to 1.
 *
 * @example
 * ```ts
 * import { ringOpacity } from "@johnmorrisdotca/wakusei-planets";
 *
 * console.log(ringOpacity(1.45).toFixed(2), ringOpacity(5e-6));
 * ```
 */
export const ringOpacity = (tau: number): number => 1 - Math.exp(-tau);

const ringSystem = (rows: readonly (readonly [number, number, number, number])[]): RingBand[] => rows.map(([from, to, tau, tone]) => ({ from, to, tau, alpha: ringOpacity(tau), tone }));

// Each row is from (km), to (km), normal optical depth, tone. The optical depths are NASA NSSDCA's ring fact sheets (D. R. Williams; Jupiter, Saturn, Neptune, Uranus, read 2026-11-19), which send on to the PDS Ring-Moon Systems Node's
// vital statistics; where the sheet gives a range the middle of it is used. Saturn: D 1e-5, C 0.05-0.35, B 0.4-2.5, Cassini Division 0-0.1, A 0.4-1.0, F 0.1.
const SATURN_RINGS = ringSystem([
  [66900, 74510, 1e-5, 0.3],
  [74658, 91975, 0.2, 0.45],
  [91975, 117507, 1.45, 0.8],
  [117507, 122340, 0.05, 0.4],
  [122340, 133570, 0.7, 0.7],
  [133610, 136775, 0.7, 0.65],
  [140100, 140260, 0.1, 0.8],
]);
// Jupiter: the halo inside the main ring, the main ring, and the gossamer rings out to about 226,000 km (NASA). Halo 3e-6, main ring 5e-6, Amalthea and Thebe rings 1e-7 on the sheet: the main ring is a thin dusty line.
const JUPITER_RINGS = ringSystem([
  [92000, 122500, 3e-6, 0.25],
  [122800, 129200, 5e-6, 0.7],
  [129200, 181350, 1e-7, 0.3],
  [181350, 226000, 1e-7, 0.25],
]);
// Neptune: Galle 1e-4, Le Verrier 0.01, the Lassell sheet 1e-4 and Adams 0.01-0.1. Adams's arcs (0.12) sit on that radius; a strip has no longitude, so they are the same band.
const NEPTUNE_RINGS = ringSystem([
  [40900, 42900, 1e-4, 0.35],
  [53150, 53300, 0.01, 0.55],
  [53300, 57200, 1e-4, 0.25],
  [62890, 62980, 0.055, 0.65],
]);
// Uranus: rings 6, 5, 4, alpha, beta, eta, gamma, delta (0.3 to 0.5) and epsilon (0.5-2.3).
const URANUS_RINGS = ringSystem([
  [41800, 41880, 0.3, 0.2],
  [42200, 42270, 0.5, 0.2],
  [42540, 42610, 0.3, 0.2],
  [44680, 44760, 0.4, 0.2],
  [45620, 45700, 0.3, 0.2],
  [47140, 47210, 0.4, 0.2],
  [47590, 47660, 0.3, 0.2],
  [48260, 48340, 0.5, 0.2],
  [51100, 51200, 1.4, 0.3],
]);

/**
 * Every body's facts, by name: sizes, flattening, axial tilt, poles and rotation from the IAU and NASA.
 *
 * @example
 * ```ts
 * import { BODIES } from "@johnmorrisdotca/wakusei-planets";
 *
 * console.log(BODIES.jupiter.radiusKm, BODIES.venus.rotationHours < 0);
 * ```
 */
export const BODIES: Readonly<Record<BodyId, Tagged<BodyFacts> & { revision: number; revisedIn: string }>> = {
  sun: f("sun", "star", "Sun", "太陽", "Soleil", 695700, 0, 7.25, 286.13, 63.87, 84.176, 14.1844, 609.12, "#ffcf4d", {
    features: [
      { kind: "oval", lon: 20, lat: 14, rx: 7, ry: 4 },
      { kind: "oval", lon: -30, lat: -12, rx: 5, ry: 3 },
      { kind: "circle", lon: 40, lat: -20, radius: 2.5, fill: true },
      { kind: "circle", lon: -5, lat: 18, radius: 3, fill: true },
    ],
  }),
  mercury: f("mercury", "planet", "Mercury", "水星", "Mercure", 2439.7, 0, 0.034, 281.0103, 61.4155, 329.5988, 6.1385108, 1407.6, "#a39b92", {
    features: [...dots([[-30, 20, 9], [35, 35, 6], [60, -25, 7], [-60, -30, 5], [5, -10, 4], [-10, 50, 6], [20, 10, 3], [75, 15, 4], [-80, 10, 4]]), { kind: "circle", lon: 90, lat: 30, radius: 14 }],
  }),
  venus: f("venus", "planet", "Venus", "金星", "Vénus", 6051.8, 0, 177.36, 272.76, 67.16, 160.2, -1.4813688, -5832.5, "#e8cf94", {
    features: [
      { kind: "line", points: [[-90, 40], [-45, 48], [0, 38], [45, 44], [90, 36]] },
      { kind: "line", points: [[-90, 8], [-45, 14], [0, 4], [45, 12], [90, 6]] },
      { kind: "line", points: [[-90, -26], [-45, -20], [0, -30], [45, -22], [90, -28]] },
      { kind: "line", points: [[-90, -58], [-40, -52], [10, -60], [60, -54], [90, -58]] },
    ],
  }),
  earth: f("earth", "planet", "Earth", "地球", "Terre", 6378.137, 0.00335281, 23.4393, 0, 90, 190.147, 360.9856235, 23.9345, "#3b78c4"),
  mars: f("mars", "planet", "Mars", "火星", "Mars", 3396.19, 0.00589, 25.19, 317.68143, 52.8865, 176.63, 350.89198226, 24.6229, "#c76a3f", {
    showLon: 75,
    features: [
      { kind: "band", lat: 78 },
      { kind: "band", lat: -82 },
      { kind: "oval", lon: 70, lat: 8, rx: 14, ry: 10, fill: true },
      { kind: "oval", lon: 25, lat: -30, rx: 22, ry: 6, fill: true },
      { kind: "circle", lon: 70, lat: -42, radius: 8 },
      { kind: "circle", lon: -135, lat: 18, radius: 6 },
      { kind: "line", points: [[-90, -8], [-70, -6], [-50, -10], [-30, -5]] },
    ],
  }),
  jupiter: f("jupiter", "planet", "Jupiter", "木星", "Jupiter", 71492, 0.06487, 3.13, 268.056595, 64.495303, 284.95, 870.536, 9.925, "#d9b48a", {
    showLon: -48,
    rings: JUPITER_RINGS,
    features: [...bandsAt([62, 48, 35, 22, 8, -8, -22, -34, -48, -62]), { kind: "oval", lon: -48, lat: -22, rx: 12, ry: 6 }, { kind: "oval", lon: -70, lat: -33, rx: 3, ry: 2 }],
  }),
  saturn: f("saturn", "planet", "Saturn", "土星", "Saturne", 60268, 0.09796, 26.73, 40.589, 83.537, 38.9, 810.7939024, 10.656, "#e4d09c", {
    rings: SATURN_RINGS,
    features: [...bandsAt([72, 58, 44, 28, 12, -6, -22, -40, -56]), { kind: "line", points: [[0, 78], [60, 78], [120, 78], [180, 78], [240, 78], [300, 78]], close: true }],
  }),
  uranus: f("uranus", "planet", "Uranus", "天王星", "Uranus", 25559, 0.02293, 97.77, 257.311, -15.175, 203.81, -501.1600928, -17.24, "#a9e0e5", { rings: URANUS_RINGS, features: bandsAt([62, 38, 14, -14, -38]) }),
  neptune: f("neptune", "planet", "Neptune", "海王星", "Neptune", 24764, 0.01708, 28.32, 299.36, 43.46, 249.978, 541.1397757, 16.11, "#4a6ee0", {
    showLon: -30,
    rings: NEPTUNE_RINGS,
    features: [...bandsAt([58, 34, 10, -14, -38, -60]), { kind: "oval", lon: -20, lat: -22, rx: 12, ry: 6 }, { kind: "oval", lon: 45, lat: -42, rx: 5, ry: 2.5 }],
  }),
  pluto: f("pluto", "dwarf-planet", "Pluto", "冥王星", "Pluton", 1188.3, 0, 122.53, 132.993, -6.163, 302.695, 56.3625225, -153.2935, "#c9a98a", {
    showLon: 190,
    features: [
      { kind: "line", points: [[165, 5], [175, 22], [188, 30], [200, 24], [208, 12], [196, 4], [190, -10], [176, -18], [166, -8]], close: true },
      { kind: "line", points: [[208, 12], [222, 26], [236, 22], [240, 8], [226, 0], [212, 2]], close: true },
      { kind: "oval", lon: 20, lat: -8, rx: 40, ry: 10, fill: true },
      ...dots([[-60, 20, 6], [-100, -20, 7], [60, 40, 5]]),
    ],
  }),
  ceres: f("ceres", "dwarf-planet", "Ceres", "ケレス", "Cérès", 482.15, 0.075184, 4.04, 291.42744, 66.76033, 170.65, 952.1532, 9.07417, "#7b7873", {
    showLon: 239,
    features: [{ kind: "circle", lon: 239, lat: 20, radius: 6 }, { kind: "circle", lon: 239, lat: 20, radius: 1.5, fill: true }, { kind: "circle", lon: 10, lat: -42, radius: 10 }, ...dots([[-60, 30, 8], [100, 15, 9], [160, -20, 7], [-120, -35, 8], [40, 45, 6], [-20, 0, 5]])],
  }),
  orcus: f("orcus", "dwarf-planet", "Orcus", "オルクス", "Orcus", 455, 0, 73.83, 142.474, 15.004, 0, 655.15, 13.188, "#9a9a9c", { features: dots([[-60, 20, 9], [40, -15, 7], [130, 30, 8], [-130, -30, 6]]) }),
  haumea: f("haumea", "dwarf-planet", "Haumea", "ハウメア", "Hauméa", 798, 0, 90.15, 282.6, -13, 0, 2206.6, 3.915341, "#dfe0e3", { showLon: 90, axesKm: [1161, 852, 513], features: [{ kind: "oval", lon: 40, lat: 5, rx: 22, ry: 12, fill: true }, { kind: "band", lat: 0 }, ...dots([[-80, 25, 7]])] }),
  quaoar: f("quaoar", "dwarf-planet", "Quaoar", "クワオアー", "Quaoar", 557.8, 0, 0, 265.4, 74.409, 0, 488.72, 17.6788, "#a3735a", { showLon: 90, axesKm: [620.7, 546.5, 511.5], features: dots([[-40, 20, 8], [70, -15, 9], [150, 35, 7], [-110, -30, 6]]) }),
  makemake: f("makemake", "dwarf-planet", "Makemake", "マケマケ", "Makemake", 715, 0.01, 0, 317.92, 50.03, 0, 378.5, 22.8266, "#b87f5d", { features: [{ kind: "oval", lon: 30, lat: 10, rx: 30, ry: 18, fill: true }, ...dots([[-70, -20, 8], [120, 25, 7]])] }),
  gonggong: f("gonggong", "dwarf-planet", "Gonggong", "ゴンゴン", "Gonggong", 615, 0, 0, 255.383, 36.831, 0, 385.7, 22.4, "#9c4f3b", { features: dots([[-50, 10, 9], [60, -25, 8], [140, 30, 7]]) }),
  eris: f("eris", "dwarf-planet", "Eris", "エリス", "Éris", 1163, 0, 78.22, 36.17, 44.51, 0, 22.805163, 378.8616, "#e8e4dc", { features: [{ kind: "band", lat: 0 }, ...dots([[-30, 30, 8], [80, -20, 9]])] }),
  sedna: f("sedna", "dwarf-planet", "Sedna", "セドナ", "Sedna", 453, 0, 0, 297.062, 74.71, 0, 840.95, 10.273, "#9a3f2b", { features: dots([[-40, 20, 9], [70, -30, 8], [150, 10, 7]]) }),
  // The minor bodies. Bennu: Daly et al. 2020 (volume, extents, pole) and NASA's published model (the shape drawn); Eros: Yeomans et al. 2000 (volume, pole) and NASA's published model (the shape drawn); Arrokoth: Spencer et al. 2020 (volume, extents, pole) and NASA's published model (the shape drawn); Vesta: Park et al. 2025 (Nature Astronomy, JPL SBDB), pole and rotation from the same; Pallas: Marsset et al. 2020 (shape), Carry et al. 2010 (pole, rotation); Chiron and Pholus: JPL SBDB (diameters
  // from occultation and thermal measurements) with the pole estimated along the orbit's; Halley: Keller et al. 1987 (the nucleus), the pole estimated along the orbit's and no spin drawn. See NOTICE.md.
  bennu: f("bennu", "asteroid", "Bennu", "ベンヌ", "Bennu", 0.24222, 0, 178, 85.4522, -60.3678, 0, 2011.1446276, 4.296061, "#7b7b7b", { axesKm: [0.278, 0.264, 0.250] }),
  eros: f("eros", "asteroid", "Eros", "エロス", "Éros", 8.42, 0, 89, 11.37, 17.22, 0, 1639.4686907, 5.27, "#8f8f8f", { axesKm: [16.41, 7.35, 6.0] }),
  vesta: f("vesta", "asteroid", "Vesta", "ベスタ", "Vesta", 261.385, 0, 27.4, 309.0611, 42.2324, 285.39, 1617.33312922, 5.3421276322, "#aaa397", {
    axesKm: [284.62, 277.24, 226.33],
    showLon: 301,
    features: [{ kind: "circle", lon: 301, lat: -75, radius: 50 }, { kind: "band", lat: -10 }, { kind: "band", lat: -22 }, ...dots([[60, 25, 9], [140, 5, 7], [-100, 30, 8], [-40, -20, 6]])],
  }),
  pallas: f("pallas", "asteroid", "Pallas", "パラス", "Pallas", 256.5, 0, 83.6, 33, -3, 0, 1105.8, 7.8132214, "#85878a", { axesKm: [284, 266, 224], features: dots([[-60, 20, 12], [50, -25, 10], [130, 30, 9], [-130, -30, 8], [10, 55, 7]]) }),
  chiron: f("chiron", "centaur", "Chiron", "キロン", "Chiron", 83, 0, 0, 258.793, 72.317, 0, 1460, 5.918, "#8d8e90", { features: dots([[-50, 20, 14], [70, -25, 12], [150, 30, 10], [-120, -35, 9]]) }),
  pholus: f("pholus", "centaur", "Pholus", "フォルス", "Pholos", 95, 0, 0, 334.495, 66.246, 0, 865.73, 9.98, "#8e4b36", { features: dots([[-60, 15, 14], [40, -30, 12], [130, 25, 10], [-130, -20, 9]]) }),
  halley: f("halley", "comet", "Halley", "ハレー彗星", "Comète de Halley", 5.5, 0, 0, 41.795, -69.39, 0, 0, 0, "#44403d", { axesKm: [7.45, 4.1, 4.1], features: [...dots([[-40, 20, 16], [60, -15, 12], [130, 30, 10]]), { kind: "line", points: [[-120, -5], [-80, 8], [-30, -4], [20, 10], [80, 0]] }] }),
  arrokoth: f("arrokoth", "asteroid", "Arrokoth", "アロコス", "Arrokoth", 9.15, 0, 99, 317.5, -24.9, 0, 542.7817565, 15.918, "#6f6f6f", { axesKm: [16.37, 12.42, 5.34] }),
  moon: f("moon", "moon", "Moon", "月", "Lune", 1737.4, 0.0012, 6.68, 269.9949, 66.5392, 38.3213, 13.17635815, 655.728, "#b8b5ae", {
    parent: "earth",
    synchronous: true,
    features: [
      { kind: "oval", lon: -20, lat: 32, rx: 14, ry: 10, fill: true },
      { kind: "oval", lon: 18, lat: 28, rx: 8, ry: 7, fill: true },
      { kind: "oval", lon: 30, lat: 8, rx: 10, ry: 8, fill: true },
      { kind: "oval", lon: 58, lat: 17, rx: 6, ry: 5, fill: true },
      { kind: "oval", lon: -58, lat: 8, rx: 18, ry: 22, fill: true },
      { kind: "oval", lon: -14, lat: -22, rx: 8, ry: 7, fill: true },
      { kind: "circle", lon: -11, lat: -43, radius: 3 },
      { kind: "circle", lon: -20, lat: 10, radius: 1.5 },
    ],
  }),
  phobos: f("phobos", "moon", "Phobos", "フォボス", "Phobos", 11.08, 0.1, 0, 317.68143, 52.8865, 35.06, 1128.8445850, 7.65, "#8c8782", { parent: "mars", synchronous: true, axesKm: [13, 11.4, 9.1], features: [{ kind: "circle", lon: 55, lat: 5, radius: 24 }, ...dots([[-30, 20, 9], [10, -35, 7], [120, 15, 8]])] }),
  deimos: f("deimos", "moon", "Deimos", "ダイモス", "Déimos", 6.2, 0.1, 0, 316.65, 53.52, 79.41, 285.161897, 30.3, "#9a948b", { parent: "mars", synchronous: true, axesKm: [7.8, 6, 5.1], features: dots([[-30, 10, 14], [60, -25, 10], [140, 30, 9]]) }),
  io: f("io", "moon", "Io", "イオ", "Io", 1821.6, 0, 0, 268.05, 64.5, 200, 203.4889538, 42.46, "#e5d26a", { parent: "jupiter", synchronous: true, features: [...dots([[-30, 20, 5], [40, -10, 4], [120, 30, 4], [-80, -40, 4], [160, -20, 3], [-120, 10, 3]]), { kind: "circle", lon: -10, lat: 10, radius: 11 }] }),
  europa: f("europa", "moon", "Europa", "エウロパ", "Europe", 1560.8, 0, 0, 268.08, 64.51, 36.022, 101.3747235, 85.23, "#dcd2c0", { parent: "jupiter", synchronous: true, features: [{ kind: "line", points: [[-120, -10], [-60, 8], [0, -4], [50, 16], [110, 4]] }, { kind: "line", points: [[-90, 40], [-30, 24], [40, 36], [100, 20]] }, { kind: "line", points: [[-100, -40], [-40, -26], [30, -42], [90, -30]] }, { kind: "line", points: [[20, 60], [30, 20], [10, -20], [30, -60]] }, { kind: "circle", lon: -70, lat: -10, radius: 7 }] }),
  ganymede: f("ganymede", "moon", "Ganymede", "ガニメデ", "Ganymède", 2634.1, 0, 0, 268.2, 64.57, 44.064, 50.3176081, 171.7, "#a09484", { parent: "jupiter", synchronous: true, features: [{ kind: "oval", lon: -140, lat: 20, rx: 40, ry: 55, fill: true }, { kind: "oval", lon: 20, lat: 25, rx: 25, ry: 30, fill: true }, { kind: "oval", lon: 60, lat: -35, rx: 20, ry: 16, fill: true }, { kind: "circle", lon: 128, lat: -22, radius: 6 }, ...bandsAt([62, -62])] }),
  callisto: f("callisto", "moon", "Callisto", "カリスト", "Callisto", 2410.3, 0, 0, 268.72, 64.83, 259.51, 21.5710715, 400.5, "#70675d", { parent: "jupiter", synchronous: true, features: [{ kind: "circle", lon: 55, lat: 15, radius: 8 }, { kind: "circle", lon: 55, lat: 15, radius: 16 }, { kind: "circle", lon: 55, lat: 15, radius: 26 }, ...dots([[-40, 30, 4], [-70, -20, 5], [0, -40, 4], [-20, 5, 3], [100, -30, 4], [-100, 40, 3]])] }),
  amalthea: f("amalthea", "moon", "Amalthea", "アマルテア", "Amalthée", 83.5, 0.488, 0, 268.05, 64.49, 231.67, 722.631456, 11.9563, "#8c5f4d", { parent: "jupiter", synchronous: true, axesKm: [125, 73, 64], features: dots([[-40, 10, 14], [70, -20, 10]]) }),
  thebe: f("thebe", "moon", "Thebe", "テーベ", "Thébé", 49.3, 0.276, 0, 268.05, 64.49, 8.56, 533.70041, 16.1889, "#745a4b", { parent: "jupiter", synchronous: true, axesKm: [58, 49, 42], features: dots([[30, 15, 12]]) }),
  mimas: f("mimas", "moon", "Mimas", "ミマス", "Mimas", 198.2, 0.02, 0, 40.66, 83.52, 333.46, 381.994555, 22.6, "#bdbab4", { parent: "saturn", synchronous: true, features: [{ kind: "circle", lon: -60, lat: 0, radius: 33 }, ...dots([[30, 30, 12], [60, -25, 10], [-130, 40, 9], [120, 5, 10], [10, -50, 9]])] }),
  enceladus: f("enceladus", "moon", "Enceladus", "エンケラドス", "Encelade", 252.1, 0.003, 0, 40.66, 83.52, 6.32, 262.7318996, 32.9, "#f1f4f6", { parent: "saturn", synchronous: true, features: [{ kind: "line", points: [[-40, -72], [-20, -76], [0, -78], [20, -76], [40, -72]] }, { kind: "line", points: [[-30, -66], [-10, -70], [10, -70], [30, -66]] }, ...dots([[-60, 20, 8], [60, 30, 7], [110, -10, 6]])] }),
  tethys: f("tethys", "moon", "Tethys", "テティス", "Téthys", 531.1, 0.001, 0, 40.66, 83.52, 8.95, 190.6979085, 45.3, "#d6d3ce", { parent: "saturn", synchronous: true, features: [{ kind: "circle", lon: 140, lat: 10, radius: 22 }, { kind: "line", points: [[-180, 0], [-120, 4], [-60, -2], [0, 3], [60, -3]] }, ...dots([[-40, 30, 7], [30, -30, 6], [70, 40, 5]])] }),
  dione: f("dione", "moon", "Dione", "ディオネ", "Dioné", 561.4, 0.002, 0, 40.66, 83.52, 357.0, 131.5349316, 65.7, "#cfcdc7", { parent: "saturn", synchronous: true, features: [{ kind: "line", points: [[-150, 20], [-120, 12], [-100, 30], [-60, 18]] }, { kind: "line", points: [[-170, -20], [-130, -28], [-90, -18]] }, ...dots([[10, 10, 9], [50, -30, 7], [90, 30, 6], [-20, -45, 6]])] }),
  rhea: f("rhea", "moon", "Rhea", "レア", "Rhéa", 763.8, 0.001, 0, 40.38, 83.55, 235.16, 79.6900478, 108.4, "#c7c4be", { parent: "saturn", synchronous: true, features: [...dots([[-60, 15, 10], [20, -30, 9], [60, 40, 8], [110, -10, 9], [-20, 50, 7], [-100, -25, 8], [160, 20, 7]])] }),
  titan: f("titan", "moon", "Titan", "タイタン", "Titan", 2574.7, 0, 0, 36.41, 83.94, 189.64, 22.5769768, 382.69, "#dba84a", { parent: "saturn", synchronous: true, features: [...bandsAt([60, 30, 0, -30, -60]), { kind: "oval", lon: 0, lat: 85, rx: 60, ry: 6 }] }),
  iapetus: f("iapetus", "moon", "Iapetus", "イアペトゥス", "Japet", 734.3, 0.02, 0, 318.16, 75.03, 355.2, 4.5379572, 1903.7, "#a89f93", { parent: "saturn", synchronous: true, features: [{ kind: "line", points: [[-90, -85], [-90, -40], [-90, 0], [-90, 40], [-90, 85]] }, { kind: "line", points: [[90, -85], [90, -40], [90, 0], [90, 40], [90, 85]] }, { kind: "oval", lon: 0, lat: 0, rx: 100, ry: 25, fill: true }, { kind: "line", points: [[-180, 0], [-120, 0], [-60, 0], [0, 0], [60, 0], [120, 0]], close: true }] }),
  hyperion: f("hyperion", "moon", "Hyperion", "ハイペリオン", "Hypérion", 135, 0.43, 0, 40.6, 83.5, 0, 0, 0, "#a8947f", { parent: "saturn", axesKm: [180.1, 133, 102.7], features: dots([[-30, 20, 30], [60, -10, 22], [120, 30, 18]]) }),
  phoebe: f("phoebe", "moon", "Phoebe", "フェーベ", "Phœbé", 106.5, 0.069, 23.7, 356.9, 77.8, 178.58, 931.639, 9.274, "#5d5a57", { parent: "saturn", axesKm: [109.4, 108.5, 101.8], features: dots([[-30, 10, 14], [80, -25, 11], [160, 35, 9]]) }),
  janus: f("janus", "moon", "Janus", "ヤヌス", "Janus", 89.5, 0.25, 0, 40.58, 83.52, 58.83, 518.2359876, 16.6719, "#c1bdb5", { parent: "saturn", synchronous: true, axesKm: [101.7, 93, 76.3], features: dots([[-30, 20, 14], [70, -30, 12]]) }),
  epimetheus: f("epimetheus", "moon", "Epimetheus", "エピメテウス", "Épiméthée", 58.1, 0.183, 0, 40.58, 83.52, 293.87, 518.4907239, 16.6638, "#c3bfb8", { parent: "saturn", synchronous: true, axesKm: [64.9, 57.3, 53], features: dots([[40, 10, 14], [-80, -20, 11]]) }),
  prometheus: f("prometheus", "moon", "Prometheus", "プロメテウス", "Prométhée", 43.1, 0.587, 0, 40.58, 83.53, 296.14, 587.289, 14.7117, "#cbc8c2", { parent: "saturn", synchronous: true, axesKm: [68.2, 41.6, 28.2], features: dots([[30, 10, 9]]) }),
  pandora: f("pandora", "moon", "Pandora", "パンドラ", "Pandore", 40.7, 0.397, 0, 40.58, 83.53, 162.92, 572.7891, 15.0841, "#c9c6c0", { parent: "saturn", synchronous: true, axesKm: [52.2, 40.8, 31.5], features: dots([[-50, 15, 10]]) }),
  atlas: f("atlas", "moon", "Atlas", "アトラス", "Atlas", 15.1, 0.541, 0, 40.58, 83.53, 137.88, 598.306, 14.4408, "#cfccc6", { parent: "saturn", synchronous: true, axesKm: [20.5, 17.8, 9.4] }),
  pan: f("pan", "moon", "Pan", "パン", "Pan", 14.1, 0.395, 0, 40.6, 83.5, 48.8, 626.044, 13.8009, "#d0cdc7", { parent: "saturn", synchronous: true, axesKm: [17.2, 15.4, 10.4] }),
  daphnis: f("daphnis", "moon", "Daphnis", "ダフニス", "Daphnis", 3.8, 0.391, 0, 40.6, 83.5, 0, 0, 0, "#d0cdc7", { parent: "saturn", axesKm: [4.6, 4.5, 2.8] }),
  helene: f("helene", "moon", "Helene", "ヘレネ", "Hélène", 17.6, 0.409, 0, 40.85, 83.34, 245.12, 131.6174056, 65.6448, "#cdcac5", { parent: "saturn", synchronous: true, axesKm: [22.5, 19.6, 13.3], features: dots([[20, 10, 8]]) }),
  telesto: f("telesto", "moon", "Telesto", "テレスト", "Télesto", 12.4, 0.399, 0, 50.51, 84.06, 56.88, 190.6979332, 45.3073, "#e2e0dc", { parent: "saturn", synchronous: true, axesKm: [16.3, 11.8, 9.8] }),
  calypso: f("calypso", "moon", "Calypso", "カリプソ", "Calypso", 9.5, 0.588, 0, 36.41, 85.04, 153.51, 190.6742373, 45.3129, "#d9d7d3", { parent: "saturn", synchronous: true, axesKm: [15.3, 9.3, 6.3] }),
  miranda: f("miranda", "moon", "Miranda", "ミランダ", "Miranda", 235.8, 0, 0, 257.43, -15.08, 30.7, 254.6906924, 33.9, "#b8b5b0", { parent: "uranus", synchronous: true, features: [{ kind: "oval", lon: 30, lat: -60, rx: 40, ry: 20, fill: true }, { kind: "circle", lon: -30, lat: 10, radius: 20 }, { kind: "line", points: [[60, 30], [75, 5], [80, -20]] }, ...dots([[-80, -30, 8], [100, 40, 7]])] }),
  ariel: f("ariel", "moon", "Ariel", "アリエル", "Ariel", 578.9, 0, 0, 257.43, -15.1, 156.22, 142.8356681, 60.5, "#bcb9b3", { parent: "uranus", synchronous: true, features: [{ kind: "line", points: [[-80, 20], [-50, 8], [-20, 26], [10, 10]] }, { kind: "line", points: [[40, -20], [70, -34], [100, -20]] }, { kind: "oval", lon: -10, lat: -30, rx: 30, ry: 12, fill: true }, ...dots([[60, 30, 7], [-100, 0, 6]])] }),
  umbriel: f("umbriel", "moon", "Umbriel", "ウンブリエル", "Umbriel", 584.7, 0, 0, 257.43, -15.1, 108.05, 86.8688923, 99.5, "#807d79", { parent: "uranus", synchronous: true, features: [{ kind: "circle", lon: 50, lat: 85, radius: 8 }, { kind: "circle", lon: 80, lat: 80, radius: 14, fill: false }, ...dots([[-70, 20, 8], [20, -30, 9], [-20, 40, 7], [110, -10, 7]])] }),
  titania: f("titania", "moon", "Titania", "ティタニア", "Titania", 788.9, 0, 0, 257.43, -15.1, 77.74, 41.3514246, 208.9, "#aaa59d", { parent: "uranus", synchronous: true, features: [{ kind: "line", points: [[-120, -10], [-80, -30], [-40, -10], [0, -34]] }, { kind: "line", points: [[-60, 36], [-20, 20], [20, 40]] }, ...dots([[40, 20, 9], [80, -25, 8], [-100, 30, 7]])] }),
  oberon: f("oberon", "moon", "Oberon", "オベロン", "Obéron", 761.4, 0, 0, 257.43, -15.1, 6.77, 26.7394932, 323.1, "#918981", { parent: "uranus", synchronous: true, features: [{ kind: "circle", lon: 40, lat: -15, radius: 12 }, ...dots([[-60, 20, 9], [90, 30, 8], [-110, -25, 8], [10, 45, 7]])] }),
  proteus: f("proteus", "moon", "Proteus", "プロテウス", "Protée", 210, 0.1, 0, 299.36, 43.36, 93.38, 320.7654228, 26.9, "#6e6c6a", { parent: "neptune", synchronous: true, axesKm: [218, 208, 201], features: [{ kind: "circle", lon: 0, lat: -5, radius: 28 }, ...dots([[60, 30, 10], [-70, 20, 9], [110, -20, 8]])] }),
  larissa: f("larissa", "moon", "Larissa", "ラリッサ", "Larissa", 97, 0.114, 0, 299.36, 43.41, 179.41, 649.053447, 13.3117, "#7e7c7a", { parent: "neptune", synchronous: true, axesKm: [100.5, 96, 89], features: dots([[0, 10, 14], [100, -20, 10]]) }),
  triton: f("triton", "moon", "Triton", "トリトン", "Triton", 1353.4, 0, 0, 299.36, 41.17, 296.53, -61.2572638, -141.04, "#cdbbac", { parent: "neptune", synchronous: true, features: [{ kind: "band", lat: -30 }, { kind: "oval", lon: 20, lat: -70, rx: 80, ry: 25, fill: true }, ...dots([[-40, -40, 3], [10, -45, 3], [50, -35, 3], [100, -42, 3]])] }),
  nereid: f("nereid", "moon", "Nereid", "ネレイド", "Néréide", 178.5, 0, 0, 299.36, 43.46, 0, 0, 0, "#9b9b9b", { parent: "neptune", features: dots([[-40, 20, 12], [50, -20, 10]]) }),
  charon: f("charon", "moon", "Charon", "カロン", "Charon", 606, 0, 0, 132.993, -6.163, 122.695, 56.3625225, 153.2935, "#9c9189", { parent: "pluto", synchronous: true, features: [{ kind: "oval", lon: 0, lat: 76, rx: 90, ry: 14, fill: true }, { kind: "circle", lon: 40, lat: -15, radius: 12 }, ...dots([[-60, 10, 8], [120, 30, 7]])] }),
  nix: f("nix", "moon", "Nix", "ニクス", "Nix", 19.3, 0.3, 0, 132.993, -6.163, 0, 14.48, 0, "#b3ada7", { parent: "pluto", axesKm: [24.9, 16.6, 15.6], features: [{ kind: "circle", lon: 0, lat: 0, radius: 18 }] }),
  hydra: f("hydra", "moon", "Hydra", "ヒドラ", "Hydre", 19.5, 0.4, 0, 132.993, -6.163, 0, 9.42, 0, "#c4beb6", { parent: "pluto", axesKm: [32.5, 22.5, 12.5], features: [{ kind: "circle", lon: 30, lat: 10, radius: 20 }] }),
  // radii from the moon catalogue (JPL physical parameters). No measured shape or spin, so each is a sphere that does not turn.
  styx: f("styx", "moon", "Styx", "ステュクス", "Styx", 5.2, 0, 0, 132.993, -6.163, 0, 0, 0, "#b7b2aa", { parent: "pluto", features: dots([[0, 10, 16]]) }),
  kerberos: f("kerberos", "moon", "Kerberos", "ケルベロス", "Cerbère", 6, 0, 0, 132.993, -6.163, 0, 0, 0, "#aea89f", { parent: "pluto", features: dots([[20, -10, 16]]) }),
  vanth: f("vanth", "moon", "Vanth", "ヴァンス", "Vanth", 221, 0, 0, 142.474, 15.004, 0, 37.738618, 228.9488, "#6e6a66", { parent: "orcus", synchronous: true, features: dots([[-50, 15, 10], [80, -20, 9], [150, 30, 8]]) }),
  hiiaka: f("hiiaka", "moon", "Hiʻiaka", "ヒイアカ", "Hiʻiaka", 185, 0, 0, 282.6, -13, 0, 0, 0, "#e0e0e0", { parent: "haumea", features: dots([[-30, 20, 12], [70, -25, 10]]) }),
  namaka: f("namaka", "moon", "Namaka", "ナマカ", "Namaka", 75, 0, 0, 282.6, -13, 0, 0, 0, "#d0d0d0", { parent: "haumea", features: dots([[0, 0, 14]]) }),
  dysnomia: f("dysnomia", "moon", "Dysnomia", "ディスノミア", "Dysnomia", 308, 0, 0, 36.17, 44.51, 0, 22.805163, 378.8616, "#5a5856", { parent: "eris", synchronous: true, features: dots([[-60, 20, 10], [50, -25, 9], [140, 30, 8]]) }),
};

for (const [old, now] of Object.entries(RENAMED_IDS)) Object.defineProperty(BODIES, old, { value: BODIES[now as BodyId] });

/**
 * Every body's name: the Sun, the planets outward, the dwarf planets, the minor bodies, then the moons of each.
 *
 * @example
 * ```ts
 * import { BODY_IDS } from "@johnmorrisdotca/wakusei-planets";
 *
 * console.log(BODY_IDS.length, BODY_IDS[0]);
 * ```
 */
export const BODY_IDS: readonly BodyId[] = ["sun", ...PLANET_IDS, ...DWARF_IDS, ...MINOR_IDS, ...Object.values(MOONS_OF).flat()];

/** A body's polar radius as a fraction of its equatorial radius. */
export const polarRatio = (facts: BodyFacts): number => 1 - facts.flattening;

/**
 * The ring system's outer edge in body radii, or 1 for a body with no rings.
 * @param facts - A body's facts.
 * @returns The outer edge of its rings in body radii; `1` when it has no rings.
 *
 * @example
 * ```ts
 * import { BODIES, ringReach } from "@johnmorrisdotca/wakusei-planets";
 *
 * console.log(ringReach(BODIES.saturn).toFixed(2), ringReach(BODIES.mars));
 * ```
 */
export const ringReach = (facts: BodyFacts): number => (facts.rings === undefined ? 1 : Math.max(...facts.rings.map((band) => band.to)) / facts.radiusKm);
