// The asteroid belts and the Kuiper belt as data: a few thousand numbered small bodies from NASA/JPL's Small-Body Database in seven belts (the main belt, the Hildas, the Jupiter Trojans, the Centaurs, and the Kuiper
// belt as classical, resonant and scattered objects), a source of them for `<wakusei-space>` (the data door: one instanced draw for each belt), where they are on a date, how many there are and how thickly they
// lie by distance from the Sun, and how far apart the bodies of a belt really are. The elements are in `./data.ts`, a chunk of its own that a page fetches only when it uses it. Pure: no DOM, no three.js.
import { BELT_EPOCH, BELT_SAMPLE, BELT_TOTALS } from "./totals.ts";
import type { SmallBody, SmallBodySource } from "../door/small-bodies.ts";
import { smallBodyAt } from "../door/small-bodies.ts";
import { madeHere } from "../door/own.ts";

/**
 * The belts, nearest the Sun first.
 *
 * @example
 * ```ts
 * import { BELT_IDS } from "@johnmorrisdotca/wakusei-planets/belts";
 *
 * console.log(BELT_IDS.join(", "));
 * ```
 */
export const BELT_IDS = ["main", "hilda", "trojan", "centaur", "classical", "resonant", "scattered"] as const;

/**
 * The name of a belt: `main`, `hilda`, `trojan`, `centaur`, `classical`, `resonant` or `scattered`.
 *
 * @example
 * ```ts
 * import { BELT_IDS, type BeltId } from "@johnmorrisdotca/wakusei-planets/belts";
 *
 * const id: BeltId = BELT_IDS[2];
 * console.log(id);
 * ```
 */
export type BeltId = (typeof BELT_IDS)[number];

/**
 * What one belt is: its names, the colour its points are drawn in, how many of its bodies the database holds (`known`) and how many of those this package carries (`sample`, the brightest numbered ones).
 *
 * @example
 * ```ts
 * import { BELTS, type BeltInfo } from "@johnmorrisdotca/wakusei-planets/belts";
 *
 * const main: BeltInfo = BELTS.main;
 * console.log(main.name.en, main.sample, main.known);
 * ```
 */
export interface BeltInfo {
  id: BeltId;
  name: { en: string; ja: string; fr: string };
  /** What the belt is, in a few words. The distances it states are `innerAu` and `outerAu`. */
  about: { en: string; ja: string; fr: string };
  /** The colour of its points, `#rrggbb`. */
  colour: string;
  /**
   * The inner edge as a semi-major axis (orbit size), in astronomical units. The same number the sentences in `about` state. For a near-round belt this is about the distance from the Sun. Where both swarms share one orbit (the Trojans) this equals `outerAu`.
   * Where the cut has no sharp outer edge (the scattered belt) this is still the inner bound of the cut. NOTICE names the source of each.
   */
  innerAu: number;
  /** The outer edge as a semi-major axis (orbit size), in astronomical units. The same number the sentences in `about` state. See `innerAu`. For the scattered belt this is the farthest body carried, not a distance from the Sun and not a wall. */
  outerAu: number;
  /** How many bodies of this belt the Small-Body Database held on 2026-11-10. */
  known: number;
  /** How many of them this package carries: the brightest numbered ones. */
  sample: number;
}

const info = (id: BeltId, en: string, ja: string, fr: string, aboutEn: string, aboutJa: string, aboutFr: string, colour: string, innerAu: number, outerAu: number, known: number): BeltInfo => ({
  id, name: { en, ja, fr }, about: { en: aboutEn, ja: aboutJa, fr: aboutFr }, colour, innerAu, outerAu, known, sample: BELT_SAMPLE[id],
});

/**
 * The seven belts, by name. `innerAu` and `outerAu` are semi-major axes (orbit size), the same numbers the English, Japanese and French sentences state. NOTICE says where each pair comes from.
 * The Trojans sit on Jupiter's orbit, so both edges are 5.2 au. The scattered belt's cut has no outer bound: 2687 au is the semi-major axis of the farthest body this package carries there (2014 FE72), not a distance from the Sun and not a wall.
 *
 * @example
 * ```ts
 * import { BELTS } from "@johnmorrisdotca/wakusei-planets/belts";
 *
 * console.log(BELTS.hilda.innerAu, BELTS.hilda.outerAu);
 * ```
 */
export const BELTS: Readonly<Record<BeltId, BeltInfo>> = {
  main: info("main", "Main belt", "メインベルト", "Ceinture principale", "between Mars and Jupiter, 2.1 to 3.3 au from the Sun", "火星と木星のあいだ、太陽から2.1〜3.3天文単位", "entre Mars et Jupiter, de 2,1 à 3,3 ua du Soleil", "#d9d3c3", 2.1, 3.3, BELT_TOTALS.main),
  hilda: info("hilda", "Hildas", "ヒルダ群", "Hildas", "locked to Jupiter, 3.9 to 4.1 au out, in a rounded triangle", "木星と共鳴する天体。太陽から3.9〜4.1天文単位で、丸い三角形をなす", "en résonance avec Jupiter, de 3,9 à 4,1 ua du Soleil, en forme de triangle arrondi", "#ffb86b", 3.9, 4.1, BELT_TOTALS.hilda),
  trojan: info("trojan", "Jupiter Trojans", "木星トロヤ群", "Troyens de Jupiter", "two swarms on Jupiter's orbit, 5.2 au from the Sun, 60 degrees ahead of it and 60 behind", "木星の軌道上、太陽から5.2天文単位で、木星の60度前と60度後ろにある2つの群れ", "deux essaims sur l'orbite de Jupiter, à 5,2 ua du Soleil, à 60 degrés devant elle et à 60 degrés derrière", "#7fd4ff", 5.2, 5.2, BELT_TOTALS.trojan),
  centaur: info("centaur", "Centaurs", "ケンタウルス族", "Centaures", "icy bodies on orbits that cross the giant planets, 5 to 30 au out", "巨大惑星の軌道と交わる氷の天体。太陽から5〜30天文単位", "corps glacés sur des orbites qui croisent celles des planètes géantes, de 5 à 30 ua du Soleil", "#ff8fb1", 5, 30, BELT_TOTALS.centaur),
  classical: info("classical", "Kuiper belt, classical", "カイパーベルト (古典的)", "Ceinture de Kuiper, classique", "on nearly round orbits 39 to 48 au out, beyond Neptune", "海王星の外、太陽から39〜48天文単位のほぼ円形の軌道", "sur des orbites presque circulaires de 39 à 48 ua du Soleil, au-delà de Neptune", "#9ee493", 39, 48, BELT_TOTALS.classical),
  resonant: info("resonant", "Kuiper belt, resonant", "カイパーベルト (共鳴)", "Ceinture de Kuiper, résonante", "in step with Neptune, 36.4 to 62.6 au (Pluto and the other plutinos are 3:2)", "海王星と共鳴する天体。太陽から36.4〜62.6天文単位 (冥王星などのプルティノは3:2共鳴)", "en résonance avec Neptune, de 36,4 à 62,6 ua (Pluton et les autres plutinos sont en résonance 3:2)", "#d6a8ff", 36.4, 62.6, BELT_TOTALS.resonant),
  scattered: info("scattered", "Kuiper belt, scattered", "カイパーベルト (散乱円盤)", "Ceinture de Kuiper, objets épars", "bodies on long, tilted orbits thrown outwards by Neptune, with orbits 30 to 2687 au in size (half the long axis); 2687 au is 2014 FE72, the farthest body carried, not a sharp edge", "海王星によって外へはじき出された、細長くかたむいた軌道の天体。軌道の大きさ (長半径) は30〜2687天文単位 (2687天文単位は、収録している天体でいちばん遠い2014 FE72の値で、はっきりした外縁ではない)", "corps sur de longues orbites inclinées, projetés vers l'extérieur par Neptune, avec des orbites de 30 à 2687 ua de taille (demi-grand axe); 2687 ua est la valeur de 2014 FE72, le corps le plus lointain retenu, et non une limite nette", "#ffe36b", 30, 2687, BELT_TOTALS.scattered),
};

/**
 * The Oort cloud, which no orbit in this package is drawn for: a shell of comets thought to lie round the whole solar system, from about 2,000 to about 100,000 astronomical units from the Sun (the outer edge
 * is far beyond anything measured). The space view draws it as a labelled shell where its distances fit.
 *
 * @example
 * ```ts
 * import { OORT } from "@johnmorrisdotca/wakusei-planets/belts";
 *
 * console.log(OORT.innerAu, OORT.outerAu);
 * ```
 */
export const OORT = { innerAu: 2000, outerAu: 100_000, name: { en: "Oort cloud", ja: "オールトの雲", fr: "Nuage d'Oort" }, about: { en: "where long-period comets are thought to come from: nothing in it has been seen", ja: "長周期彗星の起源と考えられる領域。そこにある天体はまだ見つかっていません", fr: "là d'où l'on pense que viennent les comètes à longue période\u00a0: aucun corps n'y a encore été observé" } } as const;

export { BELT_EPOCH };

export { BELT_TOTALS };

/**
 * A small body of a belt: the elements of `SmallBody` and the belt it is in.
 *
 * @example
 * ```ts
 * import type { BeltBody } from "@johnmorrisdotca/wakusei-planets/belts";
 *
 * const achilles: BeltBody = { name: "588 Achilles", a: 5.216, e: 0.148, i: 10.3, node: 316.5, peri: 134.3, M0: 93.3, epoch: 2461200.5, H: 8.2, belt: "trojan" };
 * console.log(achilles.belt);
 * ```
 */
export interface BeltBody extends SmallBody {
  belt: BeltId;
}

/**
 * Reads the rows of one belt (`name|a|e|i|node|peri|M0|H`, one body to a line) into bodies.
 *
 * @param belt - The belt they are in.
 * @param rows - The text.
 * @param epoch - The Julian date the elements are given at.
 * @returns The bodies.
 *
 * @example
 * ```ts
 * import { parseBeltRows } from "@johnmorrisdotca/wakusei-planets/belts";
 *
 * console.log(parseBeltRows("trojan", "588 Achilles|5.216|.148|10.3|316.5|134.3|93.3|8.2", 2461200.5)[0]?.name);
 * ```
 */
export function parseBeltRows(belt: BeltId, rows: string, epoch: number): BeltBody[] {
  const out: BeltBody[] = [];
  for (const line of rows.split("\n")) {
    const f = line.split("|");
    if (f.length !== 8) continue;
    out.push({ name: f[0]!, a: Number(f[1]), e: Number(f[2]), i: Number(f[3]), node: Number(f[4]), peri: Number(f[5]), M0: Number(f[6]), epoch, H: Number(f[7]), belt });
  }
  return out;
}

let loaded: Promise<readonly BeltBody[]> | undefined;

/**
 * Fetches the bodies of every belt: they are in a separate chunk (about 70 kB gzipped), loaded once. A page that never calls this and never draws the belts does not download it.
 *
 * @returns The bodies, belt by belt, the brightest first in each.
 *
 * @example
 * ```ts
 * import { loadBeltBodies } from "@johnmorrisdotca/wakusei-planets/belts";
 *
 * const bodies = await loadBeltBodies();
 * console.log(bodies.length, bodies[0]?.belt);
 * ```
 */
export function loadBeltBodies(): Promise<readonly BeltBody[]> {
  loaded ??= import("./data.ts").then((data) => Object.freeze(BELT_IDS.flatMap((id) => parseBeltRows(id, data.BELT_ROWS[id] ?? "", BELT_EPOCH))));
  return loaded;
}

/**
 * The belts as a source of the data door, which `<wakusei-space>` adds itself (turn it off with `belts="off"`, or `space.enableSource("wakusei-belts", false)`): the records are fetched when the view first reads them. It is the
 * package's own source, so it is credited with the rest of the package's data and `data="own"` keeps it.
 *
 * @returns A record source of `BeltBody` records.
 *
 * @example
 * ```ts
 * import { beltsSource } from "@johnmorrisdotca/wakusei-planets/belts";
 *
 * console.log(beltsSource().info.id, beltsSource().info.licence.name);
 * ```
 */
export function beltsSource(): SmallBodySource {
  return madeHere({
    kind: "records" as const,
    info: {
      id: "wakusei-belts",
      name: { en: "Asteroid and Kuiper belts", ja: "小惑星帯とカイパーベルト" },
      credit: { en: "Asteroid, Trojan, Centaur and Kuiper belt orbits: NASA/JPL Small-Body Database", ja: "小惑星帯・トロヤ群・ケンタウルス族・カイパーベルトの軌道：NASA/JPL小天体データベース" },
      licence: { name: "Public domain (NASA/JPL: not subject to copyright in the United States)", url: "https://www.nasa.gov/nasa-brand-center/images-and-media/" },
      url: "https://ssd-api.jpl.nasa.gov/doc/sbdb_query.html",
      retrieved: "2026-11-10",
    },
    records: (): Promise<SmallBody[]> => loadBeltBodies().then((all) => [...all]),
  });
}

/**
 * Where the bodies are on a date: heliocentric ecliptic coordinates of J2000, in astronomical units, as `x, y, z` for each (the two-body orbit of each one's elements).
 *
 * @param bodies - The bodies, from `loadBeltBodies` or your own.
 * @param jd - The date, as a Julian date (TT).
 * @returns A `Float32Array` of three numbers a body.
 *
 * @example
 * ```ts
 * import { beltPositions } from "@johnmorrisdotca/wakusei-planets/belts";
 *
 * const place = beltPositions([{ name: "T", a: 2.7, e: 0.1, i: 5, node: 80, peri: 70, M0: 10, epoch: 2461200.5, H: 9 }], 2461200.5);
 * console.log(Math.hypot(place[0]!, place[1]!, place[2]!).toFixed(2));
 * ```
 */
export function beltPositions(bodies: readonly SmallBody[], jd: number): Float32Array {
  const out = new Float32Array(bodies.length * 3);
  bodies.forEach((body, k) => out.set(smallBodyAt(body, jd), k * 3));
  return out;
}

/**
 * How many bodies each belt has among the ones given.
 *
 * @param bodies - The bodies.
 * @returns A count for every belt (zero where there are none).
 *
 * @example
 * ```ts
 * import { beltCounts } from "@johnmorrisdotca/wakusei-planets/belts";
 *
 * console.log(beltCounts([{ name: "T", a: 2.7, e: 0.1, i: 5, node: 80, peri: 70, M0: 10, epoch: 2461200.5, H: 9, belt: "main" }]).main);
 * ```
 */
export function beltCounts(bodies: readonly BeltBody[]): Record<BeltId, number> {
  const out = Object.fromEntries(BELT_IDS.map((id) => [id, 0])) as Record<BeltId, number>;
  for (const body of bodies) out[body.belt] += 1;
  return out;
}

/**
 * How the bodies are distributed by distance from the Sun on a date: the number in each slice of distance, and the number per cubic astronomical unit (each slice is a ring as thick as its bodies are spread above and
 * below the ecliptic).
 *
 * @param bodies - The bodies.
 * @param jd - The date, as a Julian date (TT).
 * @param options - `from` and `to` (astronomical units, 0 and 60 by default) and `bins` (60 by default).
 * @returns The start of each slice, the count in it and the density in it.
 *
 * @example
 * ```ts
 * import { beltDensity } from "@johnmorrisdotca/wakusei-planets/belts";
 *
 * const bodies = [{ name: "T", a: 2.7, e: 0.1, i: 5, node: 80, peri: 70, M0: 10, epoch: 2461200.5, H: 9, belt: "main" as const }];
 * console.log(beltDensity(bodies, 2461200.5, { from: 2, to: 4, bins: 4 }).count.join(","));
 * ```
 */
export function beltDensity(bodies: readonly SmallBody[], jd: number, options: { from?: number; to?: number; bins?: number } = {}): { start: number[]; count: number[]; perCubicAu: number[] } {
  const from = options.from ?? 0;
  const to = options.to ?? 60;
  const bins = Math.max(1, Math.round(options.bins ?? 60));
  const width = (to - from) / bins;
  const count = new Array<number>(bins).fill(0);
  const z2 = new Array<number>(bins).fill(0);
  for (const body of bodies) {
    const [x, y, z] = smallBodyAt(body, jd);
    const k = Math.floor((Math.hypot(x, y, z) - from) / width);
    if (k < 0 || k >= bins) continue;
    count[k]! += 1;
    z2[k]! += z * z;
  }
  const start = count.map((_, k) => from + k * width);
  const perCubicAu = count.map((n, k) => {
    if (n < 2) return 0;
    // a flat ring of the slice's width: its half-thickness from the spread of the bodies above and below the plane (a uniform layer of half-thickness h has a root-mean-square height of h over the square root of three)
    const h = Math.max(0.02, Math.sqrt(3 * (z2[k]! / n)));
    const r0 = from + k * width;
    return n / (Math.PI * ((r0 + width) ** 2 - r0 ** 2) * 2 * h);
  });
  return { start, count, perCubicAu };
}

/** Kilometres in an astronomical unit. */
const AU_KM = 149_597_870.7;

/**
 * The typical distance between neighbouring bodies in a belt. The belt is treated as a ring (from the tenth to the ninetieth percentile of its bodies' distances from the Sun, as thick as they are
 * spread above and below the ecliptic) divided among the bodies the database has. Space is mostly empty: even the main belt's 1.4 million known bodies are millions of kilometres apart (the Moon is 384,000 km from the Earth), and the ones
 * this package draws, a few hundred or thousand of them, are much further apart than that. The estimate is rough (a belt's edge is not sharp) and the real number of bodies is more than the known one, so the true spacing is less.
 *
 * @param belt - The belt.
 * @param bodies - The bodies of every belt (or at least of this one).
 * @param jd - The date, as a Julian date (TT).
 * @returns `known` (kilometres between neighbours if the belt had only the bodies the database knows of), `drawn` (the same for the bodies given), and the ring's `innerAu`, `outerAu` and `thicknessAu`.
 *
 * @example
 * ```ts
 * import { beltSpacing } from "@johnmorrisdotca/wakusei-planets/belts";
 *
 * const bodies = Array.from({ length: 50 }, (_, k) => ({ name: String(k), a: 2.2 + k * 0.02, e: 0.1, i: 5, node: k * 7, peri: 70, M0: k * 11, epoch: 2461200.5, H: 9, belt: "main" as const }));
 * console.log(Math.round(beltSpacing("main", bodies, 2461200.5).known / 1e6), "million km");
 * ```
 */
export function beltSpacing(belt: BeltId, bodies: readonly BeltBody[], jd: number): { known: number; drawn: number; innerAu: number; outerAu: number; thicknessAu: number } {
  const mine = bodies.filter((body) => body.belt === belt);
  const r: number[] = [];
  let z2 = 0;
  for (const body of mine) {
    const [x, y, z] = smallBodyAt(body, jd);
    r.push(Math.hypot(x, y, z));
    z2 += z * z;
  }
  r.sort((a, b) => a - b);
  const at = (q: number): number => r[Math.min(r.length - 1, Math.max(0, Math.floor(q * r.length)))] ?? 0;
  const inner = at(0.1);
  const outer = at(0.9);
  const half = Math.sqrt(3 * (z2 / Math.max(1, mine.length)));
  const volume = Math.PI * (outer ** 2 - inner ** 2) * 2 * half;
  const apart = (n: number): number => (n > 0 && volume > 0 ? Math.cbrt(volume / n) * AU_KM : 0);
  return { known: apart(BELTS[belt].known), drawn: apart(mine.length), innerAu: inner, outerAu: outer, thicknessAu: 2 * half };
}

/**
 * The sentence the space view shows while the camera is in a belt, in English, Japanese or French. It says what the belt is, how many bodies are known, how far apart they really are (in Moon distances, the Moon being 384,400 km from the Earth), and
 * that the dots drawn are only the brightest few, enlarged so they can be seen.
 *
 * @param belt - The belt.
 * @param spacing - From `beltSpacing`.
 * @param language - `en`, `ja` or `fr`.
 * @returns A sentence or two.
 *
 * @example
 * ```ts
 * import { beltNote } from "@johnmorrisdotca/wakusei-planets/belts";
 *
 * console.log(beltNote("main", { known: 2_800_000, drawn: 30_000_000 }, "en"));
 * ```
 */
export function beltNote(belt: BeltId, spacing: { known: number; drawn: number }, language: "en" | "ja" | "fr"): string {
  const b = BELTS[belt];
  const moons = (km: number): string => (km / 384_400 < 10 ? (km / 384_400).toFixed(1) : String(Math.round(km / 384_400)));
  const million = (km: number): string => (km / 1e6 < 10 ? (km / 1e6).toFixed(1) : String(Math.round(km / 1e6)));
  const known = b.known.toLocaleString(language === "ja" ? "ja-JP" : language === "fr" ? "fr-CA" : "en-US");
  // in Japanese a distance is in 万 (ten thousand) or 億 (a hundred million) kilometres
  const wide = (km: number): string => (km >= 1e8 ? `${(km / 1e8).toFixed(1)}億km` : `${Math.round(km / 1e4).toLocaleString("ja-JP")}万km`);
  if (language === "ja") {
    return `${b.name.ja}：知られている天体は${known}個ありますが、空間がとても広いので、となりの天体まではふつう約${wide(spacing.known)} (月までの距離の約${Number(moons(spacing.known)).toLocaleString("ja-JP")}倍) も離れています。ここはほとんど何もない空間です。描いてあるのは、いちばん明るい${b.sample.toLocaleString("ja-JP")}個だけで (間隔は約${wide(spacing.drawn)})、見えるように大きめの点にしています。`;
  }
  if (language === "fr") {
    const mil = (km: number): string => `${million(km).replace(".", ",")} million${km / 1e6 >= 2 ? "s" : ""} de km`;
    return `${b.name.fr}\u00a0: ${known} corps sont connus, mais ils sont répartis dans un espace si vaste que les voisins sont en général à ${mil(spacing.known)} les uns des autres, soit environ ${moons(spacing.known).replace(".", ",")} fois la distance de la Lune\u00a0: ici, l'espace est presque entièrement vide. Les ${b.sample.toLocaleString("fr-CA")} corps dessinés sont seulement les plus brillants, à environ ${mil(spacing.drawn)} les uns des autres, et chaque point est agrandi pour qu'on le voie.`;
  }
  return `${b.name.en}: ${known} bodies are known, but they fill so much room that neighbours are typically ${million(spacing.known)} million km apart, about ${moons(spacing.known)} Moon distances: space here is almost all empty. The ${b.sample.toLocaleString("en-US")} drawn are only the brightest, about ${million(spacing.drawn)} million km apart, and each dot is made large enough to see.`;
}

/** How fast the flight goes, in astronomical units a day of game time (it is a flight, not an orbit: the belt's own bodies go about thirty times slower, so they drift past). */
const FLIGHT_AU_PER_DAY = 0.3;

/**
 * A point that flies through a belt, for `<wakusei-space>`'s `ride`: a circle round the Sun in the belt's middle at 0.3 astronomical units a day of game time (about 500 kilometres a second, thirty times the speed of the bodies, which drift past), tilted
 * a few degrees to the ecliptic so that it passes through the belt's thickness, moving in the same direction as the planets. It returns the position and velocity in kilometres and kilometres a second from the Sun's centre, in the space view's axes (equatorial J2000, y north).
 *
 * @param belt - The belt.
 * @returns A `RidePoint`: `at(ms)` gives its position and velocity at a moment.
 *
 * @example
 * ```ts
 * import { beltFlight } from "@johnmorrisdotca/wakusei-planets/belts";
 *
 * const at = beltFlight("main").at(Date.UTC(2026, 10, 10));
 * console.log(Math.round(Math.hypot(...at.position) / 149_597_870.7 * 10) / 10, "au");
 * ```
 */
export function beltFlight(belt: BeltId): { at(ms: number): { position: [number, number, number]; velocity: [number, number, number] } } {
  const radii: Record<BeltId, number> = { main: 2.7, hilda: 4, trojan: 5.2, centaur: 12, classical: 43, resonant: 39.5, scattered: 60 };
  const r = radii[belt] * AU_KM;
  const speed = (FLIGHT_AU_PER_DAY * AU_KM) / 86400;
  const tilt = (6 * Math.PI) / 180;
  const obliquity = (23.4392911 * Math.PI) / 180;
  const omega = speed / r;
  // from the ecliptic of J2000 to the scene's axes: x the same, the others turned by the obliquity (as space/frame.ts does)
  const scene = (v: [number, number, number]): [number, number, number] => [v[0], v[1] * Math.sin(obliquity) + v[2] * Math.cos(obliquity), -(v[1] * Math.cos(obliquity) - v[2] * Math.sin(obliquity))];
  return {
    at(ms) {
      const t = (ms - Date.UTC(2000, 0, 1, 12)) / 1000;
      const phase = omega * t;
      // a circle in the plane tilted `tilt` about the x axis
      const c = Math.cos(phase);
      const s = Math.sin(phase);
      const position: [number, number, number] = [r * c, r * s * Math.cos(tilt), r * s * Math.sin(tilt)];
      const velocity: [number, number, number] = [-speed * s, speed * c * Math.cos(tilt), speed * c * Math.sin(tilt)];
      return { position: scene(position), velocity: scene(velocity) };
    },
  };
}

export { BELT_TIERS, beltPart, beltStatus, beltTiers, filterBeltBodies } from "./filter.ts";
export type { BeltFilter, BeltPart, BeltStatus } from "./filter.ts";
