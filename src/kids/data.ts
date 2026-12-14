// What the kids' colouring sheets say: the names (with the Japanese readings), the colours to colour with and the three facts, all worked out from the package's own numbers.
import { BODIES, PLANET_IDS, type BodyId, type HostId } from "../facts.ts";
import { meanSunAu } from "../ephemeris.ts";
import { ORBITS } from "../data/orbits.ts";

export type Lang = "en" | "ja" | "fr";

/**
 * The bodies that have a colouring sheet of their own: the Sun, the planets and Pluto, and the big moons.
 *
 * @example
 * ```ts
 * import { KIDS_BODIES } from "@johnmorrisdotca/wakusei-planets/sheets";
 *
 * console.log(KIDS_BODIES.length, KIDS_BODIES[0]);
 * ```
 */
export const KIDS_BODIES = ["sun", ...PLANET_IDS, "moon", "io", "europa", "ganymede", "callisto", "titan", "triton", "charon"] as const;
/**
 * The name of a body that has a colouring sheet: `sun`, a planet, `pluto`, `moon`, `io`, `europa`, `ganymede`, `callisto`, `titan`, `triton` or `charon`.
 *
 * @example
 * ```ts
 * import { KIDS_BODIES, type KidsBody } from "@johnmorrisdotca/wakusei-planets/sheets";
 *
 * const body: KidsBody = KIDS_BODIES[5];
 * console.log(body);
 * ```
 */
export type KidsBody = (typeof KIDS_BODIES)[number];

/**
 * Every sheet: a colouring page for each of `KIDS_BODIES`, then `lineup`, all the planets in a row at their true relative size.
 *
 * @example
 * ```ts
 * import { KIDS_SHEETS } from "@johnmorrisdotca/wakusei-planets/sheets";
 *
 * console.log(KIDS_SHEETS.at(-1));
 * ```
 */
export const KIDS_SHEETS = [...KIDS_BODIES, "lineup"] as const;
/**
 * The name of a sheet: a `KidsBody` or `lineup`.
 *
 * @example
 * ```ts
 * import { type KidsSheet } from "@johnmorrisdotca/wakusei-planets/sheets";
 *
 * const sheet: KidsSheet = "lineup";
 * console.log(sheet);
 * ```
 */
export type KidsSheet = (typeof KIDS_SHEETS)[number];

const READING: Partial<Record<BodyId, string>> = {
  sun: "たいよう", mercury: "すいせい", venus: "きんせい", earth: "ちきゅう", mars: "かせい", jupiter: "もくせい", saturn: "どせい", uranus: "てんのうせい", neptune: "かいおうせい", pluto: "めいおうせい", moon: "つき",
};

/** A body's name for a child: in Japanese the reading in hiragana, then the kanji in brackets. */
export function kidsName(id: BodyId, lang: Lang): string {
  const name = BODIES[id].name;
  if (lang === "en") return name.en;
  if (lang === "fr") return name.fr;
  const reading = READING[id];
  return reading === undefined ? name.ja : `${reading}（${name.ja}）`;
}

/** The name alone, as a child says it. */
export const kidsSay = (id: BodyId, lang: Lang): string => (lang === "ja" ? (READING[id] ?? BODIES[id].name.ja) : BODIES[id].name[lang]);

/** A colour to colour with: the real colour as `#rrggbb` and its name. */
export interface Swatch {
  hex: string;
  en: string;
  ja: string;
  fr: string;
}
const s = (hex: string, en: string, ja: string, fr: string): Swatch => ({ hex, en, ja, fr });

/** The real colours of each body, a few words each. The first is the colour the package draws the body in. */
export const SWATCHES: Readonly<Record<KidsBody, readonly Swatch[]>> = {
  sun: [s("#ffcf4d", "Yellow", "きいろ", "Jaune"), s("#f28c28", "Orange", "オレンジ", "Orange"), s("#5b3a29", "Dark brown", "こいちゃいろ", "Brun foncé")],
  mercury: [s("#a39b92", "Grey", "はいいろ", "Gris"), s("#6f6a65", "Dark grey", "こいはいいろ", "Gris foncé"), s("#cfc7bb", "Light grey", "うすいはい", "Gris clair")],
  venus: [s("#e8cf94", "Cream", "クリーム", "Crème"), s("#e0b45a", "Gold", "きんいろ", "Or"), s("#c98a4b", "Orange", "オレンジ", "Orange")],
  earth: [s("#3b78c4", "Blue", "あお", "Bleu"), s("#4f9a52", "Green", "みどり", "Vert"), s("#9b7b4f", "Brown", "ちゃいろ", "Brun"), s("#ffffff", "White", "しろ", "Blanc")],
  mars: [s("#c76a3f", "Rust", "さびいろ", "Rouille"), s("#7a4a35", "Brown", "ちゃいろ", "Brun"), s("#d9a77a", "Sand", "すないろ", "Sable"), s("#ffffff", "White", "しろ", "Blanc")],
  jupiter: [s("#e8d9bd", "Cream", "クリーム", "Crème"), s("#c78b55", "Orange", "オレンジ", "Orange"), s("#b9503a", "Red", "あか", "Rouge"), s("#ffffff", "White", "しろ", "Blanc")],
  saturn: [s("#e4d09c", "Gold", "きんいろ", "Or"), s("#efe3c2", "Cream", "クリーム", "Crème"), s("#b39b73", "Brown", "ちゃいろ", "Brun")],
  uranus: [s("#a9e0e5", "Light blue", "みずいろ", "Bleu clair"), s("#6fc2cb", "Teal", "あおみどり", "Turquoise"), s("#7d868c", "Grey", "はいいろ", "Gris")],
  neptune: [s("#4a6ee0", "Blue", "あお", "Bleu"), s("#2f46a8", "Dark blue", "こいあお", "Bleu foncé"), s("#ffffff", "White", "しろ", "Blanc")],
  pluto: [s("#c9a98a", "Tan", "うすちゃいろ", "Beige"), s("#8c6a50", "Brown", "ちゃいろ", "Brun"), s("#ecdcc8", "Cream", "クリーム", "Crème")],
  moon: [s("#b8b5ae", "Grey", "はいいろ", "Gris"), s("#7c7a76", "Dark grey", "こいはいいろ", "Gris foncé"), s("#eeeeea", "White", "しろ", "Blanc")],
  io: [s("#e5d26a", "Yellow", "きいろ", "Jaune"), s("#d98b3a", "Orange", "オレンジ", "Orange"), s("#3a3530", "Black", "くろ", "Noir")],
  europa: [s("#dcd2c0", "Cream", "クリーム", "Crème"), s("#a0664a", "Brown", "ちゃいろ", "Brun"), s("#ffffff", "White", "しろ", "Blanc")],
  ganymede: [s("#a09484", "Tan", "うすちゃいろ", "Beige"), s("#6f6458", "Dark brown", "こいちゃいろ", "Brun foncé"), s("#d7cdbd", "Light", "うすいいろ", "Clair")],
  callisto: [s("#70675d", "Dark brown", "こいちゃいろ", "Brun foncé"), s("#a89c8c", "Tan", "うすちゃいろ", "Beige"), s("#ffffff", "White", "しろ", "Blanc")],
  titan: [s("#dba84a", "Orange", "オレンジ", "Orange"), s("#a8743a", "Brown", "ちゃいろ", "Brun"), s("#f0d58a", "Yellow", "きいろ", "Jaune")],
  triton: [s("#cdbbac", "Cream", "クリーム", "Crème"), s("#d9a9a0", "Pink", "ピンク", "Rose"), s("#8d9aa6", "Blue-grey", "あおぐろ", "Bleu-gris")],
  charon: [s("#9c9189", "Grey", "はいいろ", "Gris"), s("#8b4a3a", "Red-brown", "あかちゃ", "Brun-rouge"), s("#d8d2cc", "Light grey", "うすいはい", "Gris clair")],
};

/** Round to three significant figures. */
const three = (n: number): number => {
  const digits = Math.floor(Math.log10(Math.abs(n))) + 1;
  const step = 10 ** (digits - 3);
  return Math.round(n / step) * step;
};
const group = (n: number): string => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
const one = (n: number): string => (Math.round(n * 10) / 10).toString();
/** 1 decimal below 100 (the "0" is dropped), whole above. */
const short = (n: number): string => (n < 100 ? one(n) : group(n));
const times = (n: number): string => (n >= 10 ? Math.round(n).toString() : one(n));

/** French writes a decimal comma and groups thousands with a no-break space. */
const loc = (text: string, lang: Lang): string => (lang === "fr" ? text.replace(/,/g, "\u00a0").replace(".", ",") : text);

const EARTH_KM = BODIES.earth.radiusKm;

/** A body's width across the middle, in kilometres, to three figures. */
export const widthKm = (id: BodyId): number => three(BODIES[id].radiusKm * 2);

/** How many Earths wide a body is. */
export const earthsWide = (id: BodyId): number => BODIES[id].radiusKm / EARTH_KM;

const sizeFact = (id: KidsBody, lang: Lang): string => {
  const w = loc(group(widthKm(id)), lang);
  const ratio = earthsWide(id);
  if (id === "earth") return lang === "ja" ? `よこはば ${w}km。わたしたちの おうち！` : lang === "fr" ? `${w}\u00a0km de large. Notre maison!` : `${w} km across. Our home!`;
  if (ratio > 0.9 && ratio < 1.1) return lang === "ja" ? `よこはば ${w}km。ちきゅうと ほとんど おなじ おおきさ。` : lang === "fr" ? `${w}\u00a0km de large, presque comme la Terre.` : `${w} km across, almost as wide as Earth.`;
  if (ratio >= 1.1) return lang === "ja" ? `よこはば ${w}km。ちきゅうの ${times(ratio)}ばい。` : lang === "fr" ? `${w}\u00a0km de large. C'est ${loc(times(ratio), lang)} fois la Terre.` : `${w} km across: ${times(ratio)} times as wide as Earth.`;
  return lang === "ja" ? `よこはば ${w}km。ちきゅうの ほうが ${times(1 / ratio)}ばい おおきい。` : lang === "fr" ? `${w}\u00a0km de large. La Terre est ${loc(times(1 / ratio), lang)} fois plus large.` : `${w} km across. Earth is ${times(1 / ratio)} times wider.`;
};

const daysOrHours = (hours: number, lang: Lang): string => {
  if (hours < 48) return lang === "ja" ? `${one(hours)}じかん` : lang === "fr" ? `${loc(one(hours), lang)} ${hours < 2 ? "heure" : "heures"}` : `${one(hours)} hours`;
  return lang === "ja" ? `${short(hours / 24)}にち` : lang === "fr" ? `${loc(short(hours / 24), lang)} jours` : `${short(hours / 24)} days`;
};

const spinFact = (id: KidsBody, lang: Lang): string => {
  const hours = Math.abs(BODIES[id].rotationHours);
  const time = daysOrHours(hours, lang);
  const back = BODIES[id].rotationHours < 0;
  if (lang === "ja") return `${back ? "ぎゃくむきに " : ""}${time}で 1かい まわる。`;
  if (lang === "fr") return back ? `Un tour sur soi-même en ${time}, à l'envers!` : `Un tour sur soi-même en ${time}.`;
  return back ? `It spins backwards, once in ${time}.` : `It spins once in ${time}.`;
};

/** How long a planet takes to go once round the Sun, in days, from the size of its orbit (Kepler's third law). */
export const yearDays = (id: HostId): number => meanSunAu(id) ** 1.5 * 365.25;

const yearFact = (id: HostId, lang: Lang): string => {
  const days = yearDays(id);
  const years = days / 365.25;
  const time =
    years < 1.2
      ? lang === "ja" ? `${Math.round(days)}にち` : lang === "fr" ? `${Math.round(days)} jours` : `${Math.round(days)} days`
      : lang === "ja" ? `${times(years)}ねん` : lang === "fr" ? `${loc(times(years), lang)} ${Math.round(years * 10) / 10 < 2 ? "an" : "ans"}` : `${times(years)} years`;
  return lang === "ja" ? `たいように 1しゅうするのに ${time}。` : lang === "fr" ? `Un tour autour du Soleil en ${time}.` : `It goes around the Sun in ${time}.`;
};

/** How long a moon takes to go once round its planet, in days, from its mean motion. */
export const moonPeriodDays = (id: BodyId): number => 360 / Math.abs(ORBITS[id]!.sid);

const hostOf = (id: BodyId): HostId => BODIES[id].parent!;
const hostName = (id: BodyId, lang: Lang): string => (lang === "fr" && hostOf(id) === "earth" ? "la Terre" : kidsSay(hostOf(id), lang));

const orbitFact = (id: KidsBody, lang: Lang): string => {
  const days = loc(short(moonPeriodDays(id)), lang);
  const back = BODIES[id].rotationHours < 0;
  if (lang === "ja") return `${hostName(id, lang)}を ${back ? "ぎゃくむきに " : ""}1しゅうするのに ${days}にち。`;
  if (lang === "fr") return `Un tour autour de ${hostName(id, lang)} en ${days} ${Math.round(moonPeriodDays(id) * 10) / 10 < 2 ? "jour" : "jours"}${back ? ", à l'envers!" : "."}`;
  return `It goes around ${hostName(id, lang)} in ${days} days${back ? ", backwards!" : "."}`;
};

const faceFact = (id: KidsBody, lang: Lang): string => (lang === "ja" ? `いつも おなじ めんを ${hostName(id, lang)}に むけている。` : lang === "fr" ? `Toujours la même face tournée vers ${hostName(id, lang)}.` : `It always shows the same face to ${hostName(id, lang)}.`);

const sunFacts = (lang: Lang): string[] => [
  sizeFact("sun", lang),
  lang === "ja" ? `${one(BODIES.sun.rotationHours / 24)}にちで 1かい まわる。` : lang === "fr" ? `Un tour sur soi-même en ${loc(one(BODIES.sun.rotationHours / 24), lang)} jours.` : `It spins once in ${one(BODIES.sun.rotationHours / 24)} days.`,
  lang === "ja" ? "ちきゅうから やく 1おく5000まんkm。" : lang === "fr" ? "À environ 150 millions de km de la Terre." : "It is about 150 million km from Earth.",
];

/**
 * The three facts on a body's sheet, in plain words, worked out from the package's numbers: its width and how it compares with Earth, how long it takes to spin and to go round, and for a moon the face it shows.
 * @param id - A body with a sheet.
 * @param lang - `en`, `ja` or `fr`.
 * @returns Three short sentences.
 *
 * @example
 * ```ts
 * import { kidsFacts } from "@johnmorrisdotca/wakusei-planets/sheets";
 *
 * console.log(kidsFacts("jupiter", "en"));
 * ```
 */
export function kidsFacts(id: KidsBody, lang: Lang = "en"): string[] {
  if (id === "sun") return sunFacts(lang);
  if (BODIES[id].kind === "moon") return [sizeFact(id, lang), orbitFact(id, lang), faceFact(id, lang)];
  return [sizeFact(id, lang), spinFact(id, lang), yearFact(id as HostId, lang)];
}

/** The planets of the lineup sheet, nearest the Sun first. */
export const LINEUP_IDS = ["mercury", "venus", "earth", "mars", "jupiter", "saturn", "uranus", "neptune"] as const;

/** The words on the sheets that are not a body's own. */
export const SAY = {
  en: { colour: "Colour me!", brand: "Space Program X", pack: "Wakusei Planets", credits: "Sizes and spins: IAU and NASA. Drawn from numbers, not copied.", lineup: "All the planets", lineupLine: "The planets in a row, drawn to the same scale.", rings: "Rings", info: "Colouring sheet" },
  ja: { colour: "ぬってね！", brand: "Space Program X", pack: "Wakusei Planets 惑星", credits: "おおきさや まわりかた: IAU と NASA。すうじから かいた え です。", lineup: "わくせいの ならびかた", lineupLine: "おなじ ものさしで ならべた わくせい。", rings: "リング", info: "ぬりえ" },
  fr: { colour: "Colorie-moi!", brand: "Space Program X", pack: "Wakusei Planets", credits: "Tailles et rotations : UAI et NASA. Dessiné à partir de chiffres, pas copié.", lineup: "Toutes les planètes", lineupLine: "Les planètes en rangée, à la même échelle.", rings: "Anneaux", info: "Feuille à colorier" },
} as const;

/** The three facts of the lineup sheet: the biggest, the smallest and the Sun, at this sheet's scale (`mmPerKm`). */
export function lineupFacts(lang: Lang, mmPerKm: number): string[] {
  const radii = LINEUP_IDS.map((id) => [id, BODIES[id].radiusKm] as const);
  const biggest = radii.reduce((a, b) => (b[1] > a[1] ? b : a))[0];
  const smallest = radii.reduce((a, b) => (b[1] < a[1] ? b : a))[0];
  const sun = Math.round((BODIES.sun.radiusKm * 2 * mmPerKm) / 10);
  const x = loc(times(earthsWide(biggest)), lang);
  if (lang === "fr") return [`La plus grosse : ${kidsSay(biggest, lang)}, ${x} fois plus large que la Terre.`, `La plus petite : ${kidsSay(smallest, lang)}.`, `Ici, le Soleil ferait ${sun}\u00a0cm de large!`];
  return lang === "ja"
    ? [`いちばん おおきい: ${kidsSay(biggest, lang)}。ちきゅうの ${x}ばい。`, `いちばん ちいさい: ${kidsSay(smallest, lang)}。`, `ここでは たいようは ${sun}cm にも なる！`]
    : [`Biggest: ${kidsSay(biggest, lang)}, ${x} times as wide as Earth.`, `Smallest: ${kidsSay(smallest, lang)}.`, `The Sun would be ${sun} cm wide here!`];
}

