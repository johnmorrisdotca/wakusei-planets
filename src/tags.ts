// Keep inheritance available to record-only entry points without loading search words.
export const TAG_PARENTS = {
  "terrestrial-planet": "planet",
  "gas-giant": "planet",
  "ice-giant": "planet",
  "regular-moon": "moon",
  "irregular-moon": "moon",
  "flyby-probe": "spacecraft",
  orbiter: "spacecraft",
  lander: "spacecraft",
  "space-telescope": "spacecraft",
} as const;

/**
 * A catalogue tag with English, Japanese and French labels, a Japanese reading and localized search words.
 *
 * @example
 * ```ts
 * import { TAGS, type WakuseiTag } from "@johnmorrisdotca/wakusei-planets";
 * const tag: WakuseiTag = TAGS[0]!;
 * console.log(tag.en, tag.ja, tag.fr);
 * ```
 */
export interface WakuseiTag {
  readonly id: WakuseiTagId;
  readonly en: string;
  readonly ja: string;
  readonly fr: string;
  readonly reading: string;
  readonly parent?: WakuseiTagId;
  readonly search: Readonly<Record<"en" | "ja" | "fr", readonly string[]>>;
}

const STAR = { id: "star", en: "Star", ja: "恒星", fr: "Étoile", reading: "こうせい",
  search: { en: ["stars"], ja: ["星", "ほし"], fr: ["étoiles"] } } as const;
const PLANET = { id: "planet", en: "Planet", ja: "惑星", fr: "Planète", reading: "わくせい",
  search: { en: ["planets"], ja: ["ワクセイ"], fr: ["planètes"] } } as const;
const TERRESTRIAL_PLANET = { id: "terrestrial-planet", en: "Terrestrial planet", ja: "地球型惑星", fr: "Planète tellurique", reading: "ちきゅうがたわくせい", parent: "planet",
  search: { en: ["terrestrial planets", "rocky planets"], ja: ["岩石惑星", "がんせきわくせい"], fr: ["planètes telluriques", "planètes rocheuses"] } } as const;
const GAS_GIANT = { id: "gas-giant", en: "Gas giant", ja: "ガス惑星", fr: "Géante gazeuse", reading: "がすわくせい", parent: "planet",
  search: { en: ["gas giants", "gas giant planets", "giant planet", "giant planets"], ja: ["木星型惑星", "もくせいがたわくせい", "巨大惑星"], fr: ["géantes gazeuses", "planète géante", "planètes géantes"] } } as const;
const ICE_GIANT = { id: "ice-giant", en: "Ice giant", ja: "巨大氷惑星", fr: "Géante de glaces", reading: "きょだいこおりわくせい", parent: "planet",
  search: { en: ["ice giants", "ice giant planets", "giant planet", "giant planets"], ja: ["天王星型惑星", "てんのうせいがたわくせい", "巨大惑星"], fr: ["géantes de glaces", "géantes glacées", "planète géante", "planètes géantes"] } } as const;
const DWARF_PLANET = { id: "dwarf-planet", en: "Dwarf planet", ja: "準惑星", fr: "Planète naine", reading: "じゅんわくせい",
  search: { en: ["dwarf planets"], ja: ["ジュンワクセイ"], fr: ["planètes naines"] } } as const;
const CANDIDATE_DWARF_PLANET = { id: "candidate-dwarf-planet", en: "Candidate dwarf planet", ja: "準惑星の候補", fr: "Planète naine candidate", reading: "じゅんわくせいのこうほ",
  search: { en: ["candidate dwarf planets", "dwarf planet candidate", "dwarf planet candidates"], ja: ["準惑星候補"], fr: ["planètes naines candidates"] } } as const;
const MOON = { id: "moon", en: "Moon", ja: "衛星", fr: "Satellite naturel", reading: "えいせい",
  search: { en: ["moons", "natural satellite", "natural satellites"], ja: ["天然衛星", "てんねんえいせい"], fr: ["satellites naturels", "lunes"] } } as const;
const REGULAR_MOON = { id: "regular-moon", en: "Regular moon", ja: "規則衛星", fr: "Satellite régulier", reading: "きそくえいせい", parent: "moon",
  search: { en: ["regular moons", "regular satellites"], ja: ["規則的な衛星"], fr: ["satellites réguliers", "lunes régulières"] } } as const;
const IRREGULAR_MOON = { id: "irregular-moon", en: "Irregular moon", ja: "不規則衛星", fr: "Satellite irrégulier", reading: "ふきそくえいせい", parent: "moon",
  search: { en: ["irregular moons", "irregular satellites"], ja: ["不規則な衛星", "fukisoku eisei"], fr: ["satellites irréguliers", "lunes irrégulières"] } } as const;
const ASTEROID = { id: "asteroid", en: "Asteroid", ja: "小惑星", fr: "Astéroïde", reading: "しょうわくせい",
  search: { en: ["asteroids"], ja: ["ショウワクセイ"], fr: ["astéroïdes"] } } as const;
const CENTAUR = { id: "centaur", en: "Centaur", ja: "ケンタウルス族", fr: "Centaure", reading: "けんたうるすぞく",
  search: { en: ["centaurs", "centaur objects"], ja: ["ケンタウルス族天体"], fr: ["centaures"] } } as const;
const COMET = { id: "comet", en: "Comet", ja: "彗星", fr: "Comète", reading: "すいせい",
  search: { en: ["comets"], ja: ["ほうき星", "ほうきぼし"], fr: ["comètes"] } } as const;
const TRANS_NEPTUNIAN_OBJECT = { id: "trans-neptunian-object", en: "Trans-Neptunian object", ja: "太陽系外縁天体", fr: "Objet transneptunien", reading: "たいようけいがいえんてんたい",
  search: { en: ["trans-Neptunian objects", "trans-Neptunian", "TNO", "TNOs"], ja: ["海王星より外側の天体"], fr: ["objets transneptuniens", "transneptuniens"] } } as const;
const SPACECRAFT = { id: "spacecraft", en: "Spacecraft", ja: "宇宙機", fr: "Engin spatial", reading: "うちゅうき",
  search: { en: ["space vehicle", "space vehicles"], ja: ["宇宙船", "うちゅうせん"], fr: ["engins spatiaux", "véhicules spatiaux"] } } as const;
// The tracked craft are uncrewed, so "probe" finds them. The landing missions include crewed ones.
const TRACKED_SPACECRAFT = { id: "spacecraft", en: "Spacecraft", ja: "宇宙機", fr: "Engin spatial", reading: "うちゅうき",
  search: { en: ["space vehicle", "space vehicles", "probe", "probes", "space probe", "space probes"], ja: ["宇宙船", "うちゅうせん", "探査機", "たんさき", "宇宙探査機"], fr: ["engins spatiaux", "véhicules spatiaux", "sonde", "sondes", "sonde spatiale", "sondes spatiales"] } } as const;
const FLYBY_PROBE = { id: "flyby-probe", en: "Flyby probe", ja: "フライバイ探査機", fr: "Sonde de survol", reading: "ふらいばいたんさき", parent: "spacecraft",
  search: { en: ["flyby probes", "flyby mission", "flyby missions", "flyby"], ja: ["通過しながら調べる探査機"], fr: ["sondes de survol", "survol"] } } as const;
const ORBITER = { id: "orbiter", en: "Orbiter", ja: "周回探査機", fr: "Orbiteur", reading: "しゅうかいたんさき", parent: "spacecraft",
  search: { en: ["orbiters", "orbital probes"], ja: ["周回機", "しゅうかいき"], fr: ["orbiteurs", "sondes orbitales"] } } as const;
const LANDER = { id: "lander", en: "Lander", ja: "着陸機", fr: "Atterrisseur", reading: "ちゃくりくき", parent: "spacecraft",
  search: { en: ["landers", "landing craft"], ja: ["着陸探査機"], fr: ["atterrisseurs", "modules d’atterrissage"] } } as const;
const SPACE_TELESCOPE = { id: "space-telescope", en: "Space telescope", ja: "宇宙望遠鏡", fr: "Télescope spatial", reading: "うちゅうぼうえんきょう", parent: "spacecraft",
  search: { en: ["space telescopes", "space observatory"], ja: ["宇宙にある望遠鏡"], fr: ["télescopes spatiaux", "observatoires spatiaux"] } } as const;
const OUTER_SOLAR_SYSTEM = { id: "outer-solar-system", en: "Outer solar system", ja: "太陽系の外側", fr: "Système solaire externe", reading: "たいようけいのそとがわ",
  search: { en: ["outer planets", "outer planet"], ja: ["外側の太陽系"], fr: ["système solaire extérieur", "planètes externes"] } } as const;

export const ASTEROID_TAGS = [ASTEROID, CENTAUR, TRANS_NEPTUNIAN_OBJECT] as const;
export const COMET_TAGS = [COMET] as const;
export const MOON_TAGS = [MOON, REGULAR_MOON, IRREGULAR_MOON] as const;
export const LANDER_TAGS = [SPACECRAFT, LANDER] as const;
export const SPACECRAFT_TAGS = [TRACKED_SPACECRAFT, FLYBY_PROBE, ORBITER, LANDER, SPACE_TELESCOPE, OUTER_SOLAR_SYSTEM] as const;
export const BODY_TAGS = [STAR, PLANET, TERRESTRIAL_PLANET, GAS_GIANT, ICE_GIANT, DWARF_PLANET, CANDIDATE_DWARF_PLANET, MOON, REGULAR_MOON, IRREGULAR_MOON, ASTEROID, CENTAUR, COMET, TRANS_NEPTUNIAN_OBJECT] as const;

// Listed out, because a spread here would keep every tag in the bundles that need only a few.
const ALL_TAGS = [STAR, PLANET, TERRESTRIAL_PLANET, GAS_GIANT, ICE_GIANT, DWARF_PLANET, CANDIDATE_DWARF_PLANET, MOON, REGULAR_MOON, IRREGULAR_MOON, ASTEROID, CENTAUR, COMET, TRANS_NEPTUNIAN_OBJECT, TRACKED_SPACECRAFT, FLYBY_PROBE, ORBITER, LANDER, SPACE_TELESCOPE, OUTER_SOLAR_SYSTEM] as const;

/**
 * The tag vocabulary shared by the body, moon, small-body and mission catalogues.
 *
 * @example
 * ```ts
 * import { TAGS } from "@johnmorrisdotca/wakusei-planets";
 * console.log(TAGS.find((tag) => tag.id === "ice-giant")?.fr);
 * ```
 */
export const TAGS: readonly WakuseiTag[] = ALL_TAGS;

/**
 * A stable tag ID used in catalogue records and filters.
 *
 * @example
 * ```ts
 * import { BODIES, type WakuseiTagId } from "@johnmorrisdotca/wakusei-planets";
 * const id: WakuseiTagId = "ice-giant";
 * console.log(BODIES.neptune.tags.includes(id));
 * ```
 */
export type WakuseiTagId = (typeof ALL_TAGS)[number]["id"];
