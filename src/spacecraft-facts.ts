// What is known about each craft: names, launch, agency, status, the mission's page, and its voyage as a list of events. Facts typed from the pages named in NOTICE.md (the first ten read 2026-11-08), never guessed:
// a time is given only where the page gives one, else the event's `precision` is "day". Every flyby is tested against the closest approach of the fitted path (test/spacecraft.test.ts); the eight craft added on 2026-11-11
// (BepiColombo, Psyche, Europa Clipper, Lucy, JUICE, Hayabusa2, OSIRIS-APEX and Solar Orbiter) take the day of each flyby from the closest approach on JPL Horizons' path, which the test checks against Horizons. An agency's announced
// date can differ from it by a day or more: where it was checked (2026-11-11) JUICE's second Earth flyby (ESA: 28 September 2026, 11:45 UTC) and Lucy at Eurybates (NASA: 11 August 2027, ET) agree with the path, and Lucy at Patroclus does
// not (path 2033-02-27, NASA 2033-03-03 ET). Torifune is JAXA's own time, 18:30 JST on 2026-07-05, which the path matches to a minute.
import type { PlanetId } from "./facts.ts";
import { tagIds, type Tagged } from "./tag-assignments.ts";
import type { WakuseiTagId } from "./tags.ts";

/**
 * The nineteen craft: `voyager1`, `voyager2`, `newhorizons`, `pioneer10`, `pioneer11`, `cassini`, `galileo`, `juno`, `parker`, `webb`, `bepicolombo`, `psyche`, `europaclipper`, `lucy`, `juice`, `hayabusa2`, `osirisapex`, `solarorbiter` and `roadster` (Starman, the Tesla Roadster).
 *
 * @example
 * ```ts
 * import { SPACECRAFT_IDS } from "@johnmorrisdotca/wakusei-planets/spacecraft";
 *
 * console.log(SPACECRAFT_IDS.join(", "));
 * ```
 */
export const SPACECRAFT_IDS = ["voyager1", "voyager2", "newhorizons", "pioneer10", "pioneer11", "cassini", "galileo", "juno", "parker", "webb", "bepicolombo", "psyche", "europaclipper", "lucy", "juice", "hayabusa2", "osirisapex", "solarorbiter", "roadster"] as const;

/**
 * The name of a craft: `voyager1`, `cassini`, `webb`...
 *
 * @example
 * ```ts
 * import { SPACECRAFT_IDS, type SpacecraftId } from "@johnmorrisdotca/wakusei-planets/spacecraft";
 *
 * const id: SpacecraftId = SPACECRAFT_IDS[0];
 * console.log(id);
 * ```
 */
export type SpacecraftId = (typeof SPACECRAFT_IDS)[number];

/**
 * One thing that happened on a craft's voyage.
 *
 * @example
 * ```ts
 * import { SPACECRAFT, type SpacecraftEvent } from "@johnmorrisdotca/wakusei-planets/spacecraft";
 *
 * const jupiter: SpacecraftEvent = SPACECRAFT.voyager1.events.find((e) => e.body === "jupiter")!;
 * console.log(new Date(jupiter.date).toISOString(), jupiter.name.en);
 * ```
 */
export interface SpacecraftEvent {
  /** What happened: launch, flyby, orbit insertion, arrival at a destination or boundary, deployment of another craft, end of mission, perihelion or aphelion. */
  kind: "launch" | "flyby" | "orbit-insertion" | "arrival" | "deployment" | "end" | "perihelion" | "aphelion";
  /** The moment, in milliseconds since 1970 (UTC). Where `precision` is "day", only the date is known: this is that day's noon. */
  date: number;
  /** "minute" where the page gives a time, "day" where it gives only a date. */
  precision: "minute" | "day";
  /** The name of the event in English, Japanese and French. */
  name: { en: string; ja: string; fr: string };
  /** The planet (or Pluto) the event is at, when it is at one. Moons and smaller targets are named in the event's name. */
  body?: PlanetId;
  /** The reported closest distance in kilometres, measured above the surface or cloud tops for close passes and from the target for distant passes. */
  distanceKm?: number;
}

/**
 * Facts about one craft.
 *
 * @example
 * ```ts
 * import { SPACECRAFT, type SpacecraftFacts } from "@johnmorrisdotca/wakusei-planets/spacecraft";
 *
 * const cassini: SpacecraftFacts = SPACECRAFT.cassini;
 * console.log(cassini.name.ja, cassini.agency, cassini.status);
 * ```
 */
export interface SpacecraftFacts {
  id: SpacecraftId;
  /** The craft's name in English, Japanese and French. */
  name: { en: string; ja: string; fr: string };
  /** Other names a search should find. Left off when the craft has none. */
  otherNames?: readonly string[];
  /**
   * What sort of craft it is. Left off for a probe. `observatory` is a telescope that stays put (the James Webb Space Telescope). `other` is the Roadster: a car, not a probe.
   */
  kind?: "probe" | "observatory" | "other";
  /** The agency or agencies. */
  agency: string;
  /** The launch: when, from where and on what. */
  launch: { date: number; precision: "minute" | "day"; site: { en: string; ja: string; fr: string }; vehicle: string };
  /** The end of the mission (the last signal, or the planned plunge), in milliseconds since 1970 (UTC), or `undefined` while it goes on. */
  end: number | undefined;
  /** "active" while NASA's page lists the mission as active, else "ended". */
  status: "active" | "ended";
  /** The mission's page: NASA's, or the lead agency's (ESA's or JAXA's) where NASA has none. */
  url: string;
  /** The craft's number in JPL Horizons. */
  horizons: string;
  /** The span of Horizons' record of the craft, in milliseconds since 1970 (UTC), which is the span `spacecraftPosition` answers for. The record begins about an hour after the launch; for a craft still flying, its end is Horizons' predicted path. */
  record: { start: number; end: number };
  /** Places where Horizons' record steps by more than the fit's error because two solutions meet there: at `date` (milliseconds since 1970, UTC) the position jumps by `km` kilometres, and a line drawn through the path should break. Empty where the record is smooth. */
  joins: readonly { date: number; km: number }[];
  /** The voyage, in order. */
  events: readonly SpacecraftEvent[];
}

const T = Date.UTC;
const noon = (y: number, m: number, d: number): number => T(y, m - 1, d, 12);
const ev = (kind: SpacecraftEvent["kind"], date: number, precision: SpacecraftEvent["precision"], en: string, ja: string, fr: string, more: { body?: PlanetId; distanceKm?: number } = {}): SpacecraftEvent => ({ kind, date, precision, name: { en, ja, fr }, ...more });
const flyby = (date: number, precision: SpacecraftEvent["precision"], en: string, ja: string, fr: string, body?: PlanetId, distanceKm?: number): SpacecraftEvent => ev("flyby", date, precision, en, ja, fr, { ...(body === undefined ? {} : { body }), ...(distanceKm === undefined ? {} : { distanceKm }) });

// The completed Parker perihelia, numbered by the mission. Distances are above the solar surface.
const parkerPerihelia: readonly [date: number, distanceKm: number, precision?: SpacecraftEvent["precision"]][] = [
  [T(2018, 10, 6, 3, 28), 24_123_000],
  [T(2019, 3, 4, 22, 41), 24_123_000],
  [T(2019, 8, 1, 17, 51), 24_122_000],
  [T(2020, 0, 29, 9, 38), 18_697_000],
  [T(2020, 5, 7, 8, 24), 18_696_000],
  [T(2020, 8, 27, 9, 17), 13_463_000],
  [T(2021, 0, 17, 17, 40), 13_463_000],
  [T(2021, 3, 29, 8, 48), 10_418_000],
  [T(2021, 7, 9, 19, 12), 10_418_000],
  [T(2021, 10, 21, 8, 26), 8_542_000],
  [T(2022, 1, 25, 15, 37), 8_542_000],
  [T(2022, 5, 1, 22, 51), 8_542_000],
  [T(2022, 8, 6, 6, 5), 8_542_000],
  [T(2022, 11, 11, 13, 17), 8_543_000],
  [T(2023, 2, 17, 20, 32), 8_544_000],
  [T(2023, 5, 22, 3, 47), 8_544_000],
  [T(2023, 8, 27, 23, 29), 7_260_000],
  [T(2023, 11, 29, 1, 11), 7_260_000],
  [T(2024, 2, 30, 2, 23), 7_260_000],
  [noon(2024, 6, 30), 7_260_000, "day"],
  [T(2024, 8, 30, 5, 15), 7_260_000],
  [noon(2024, 12, 24), 6_160_000, "day"],
  [T(2025, 2, 22, 22, 42), 6_160_000],
  [T(2025, 5, 19, 9, 31), 6_160_000],
  [T(2025, 8, 15, 20, 22), 6_200_000],
  [T(2025, 11, 13, 7, 11), 6_200_000],
  [noon(2026, 3, 11), 6_200_000, "day"],
  [noon(2026, 6, 8), 6_200_000, "day"],
  [T(2026, 8, 4, 14, 53), 6_200_000],
];

const MISSIONS: Readonly<Record<SpacecraftId, SpacecraftFacts>> = {
  voyager1: {
    id: "voyager1",
    name: { en: "Voyager 1", ja: "ボイジャー1号", fr: "Voyager 1" },
    agency: "NASA",
    launch: { date: T(1977, 8, 5, 12, 56, 1), precision: "minute", site: { en: "Cape Canaveral, Florida (Launch Complex 41)", ja: "ケープカナベラル 41番発射施設 (フロリダ州)", fr: "Cap Canaveral (Floride), complexe de lancement 41" }, vehicle: "Titan IIIE-Centaur" },
    end: undefined,
    status: "active",
    url: "https://science.nasa.gov/mission/voyager/voyager-1/",
    horizons: "-31",
    record: { start: 242_315_917_199, end: 4_102_444_730_199 },
    joins: [{ date: 347_155_166_199, km: 65_200 }],
    events: [
      ev("launch", T(1977, 8, 5, 12, 56, 1), "minute", "Launch", "打ち上げ", "Lancement"),
      flyby(T(1979, 2, 5, 12, 5), "minute", "Jupiter flyby", "木星フライバイ", "Survol de Jupiter", "jupiter", 280_000),
      flyby(T(1980, 10, 12, 23, 46), "minute", "Saturn flyby", "土星フライバイ", "Survol de Saturne", "saturn", 126_000),
      ev("arrival", noon(2012, 8, 25), "day", "Entered interstellar space", "恒星間空間に到達", "Entrée dans l'espace interstellaire"),
    ],
  },
  voyager2: {
    id: "voyager2",
    name: { en: "Voyager 2", ja: "ボイジャー2号", fr: "Voyager 2" },
    agency: "NASA",
    launch: { date: T(1977, 7, 20, 14, 29, 44), precision: "minute", site: { en: "Cape Canaveral, Florida (Launch Complex 41)", ja: "ケープカナベラル 41番発射施設 (フロリダ州)", fr: "Cap Canaveral (Floride), complexe de lancement 41" }, vehicle: "Titan IIIE-Centaur" },
    end: undefined,
    status: "active",
    url: "https://science.nasa.gov/mission/voyager/voyager-2/",
    horizons: "-32",
    record: { start: 240_939_104_999, end: 4_102_444_729_999 },
    joins: [{ date: 620_380_819_999, km: 13_700 }],
    events: [
      ev("launch", T(1977, 7, 20, 14, 29, 44), "minute", "Launch", "打ち上げ", "Lancement"),
      flyby(T(1979, 6, 9, 22, 29), "minute", "Jupiter flyby", "木星フライバイ", "Survol de Jupiter", "jupiter", 645_000),
      flyby(noon(1981, 8, 26), "day", "Saturn flyby", "土星フライバイ", "Survol de Saturne", "saturn", 101_000),
      flyby(T(1986, 0, 24, 17, 59), "minute", "Uranus flyby", "天王星フライバイ", "Survol d'Uranus", "uranus", 81_500),
      flyby(T(1989, 7, 25, 3, 56), "minute", "Neptune flyby", "海王星フライバイ", "Survol de Neptune", "neptune", 4_800),
      ev("arrival", noon(2018, 11, 5), "day", "Entered interstellar space", "恒星間空間に到達", "Entrée dans l'espace interstellaire"),
    ],
  },
  newhorizons: {
    id: "newhorizons",
    name: { en: "New Horizons", ja: "ニュー・ホライズンズ", fr: "New Horizons" },
    agency: "NASA",
    launch: { date: T(2006, 0, 19, 19, 0, 0), precision: "minute", site: { en: "Cape Canaveral, Florida (Launch Complex 41)", ja: "ケープカナベラル 41番発射施設 (フロリダ州)", fr: "Cap Canaveral (Floride), complexe de lancement 41" }, vehicle: "Atlas V 551" },
    end: undefined,
    status: "active",
    url: "https://science.nasa.gov/mission/new-horizons/",
    horizons: "-98",
    record: { start: 1_137_700_214_146, end: 2_524_607_930_146 },
    joins: [],
    events: [
      ev("launch", T(2006, 0, 19, 19, 0, 0), "minute", "Launch", "打ち上げ", "Lancement"),
      flyby(noon(2006, 6, 13), "day", "Flyby of asteroid 132524 APL", "小惑星 132524 APL フライバイ", "Survol de l'astéroïde 132524 APL", undefined, 101_867),
      flyby(T(2007, 1, 28, 5, 43, 40), "minute", "Jupiter flyby", "木星フライバイ", "Survol de Jupiter", "jupiter"),
      flyby(T(2015, 6, 14, 11, 49), "minute", "Pluto flyby", "冥王星フライバイ", "Survol de Pluton", "pluto", 12_500),
      flyby(noon(2019, 1, 1), "day", "Flyby of Arrokoth", "アロコス フライバイ", "Survol d'Arrokoth", undefined, 3_500),
    ],
  },
  pioneer10: {
    id: "pioneer10",
    name: { en: "Pioneer 10", ja: "パイオニア10号", fr: "Pioneer 10" },
    agency: "NASA",
    launch: { date: T(1972, 2, 3, 1, 49, 4), precision: "minute", site: { en: "Cape Canaveral, Florida (Launch Complex 36A)", ja: "ケープカナベラル 36A発射施設 (フロリダ州)", fr: "Cap Canaveral (Floride), complexe de lancement 36A" }, vehicle: "Atlas-Centaur" },
    end: T(2003, 0, 23, 12),
    status: "ended",
    url: "https://science.nasa.gov/mission/pioneer-10/",
    horizons: "-23",
    record: { start: 68_436_241_001, end: 2_524_607_931_001 },
    joins: [{ date: 70_284_612_001, km: 6_500 }, { date: 125_539_174_001, km: 19_400 }, { date: 424_224_010_001, km: 126_400 }, { date: 631_238_409_001, km: 31_900 }],
    events: [
      ev("launch", T(1972, 2, 3, 1, 49, 4), "minute", "Launch", "打ち上げ", "Lancement"),
      flyby(T(1973, 11, 4, 2, 26), "minute", "Jupiter flyby", "木星フライバイ", "Survol de Jupiter", "jupiter", 130_354),
      ev("end", T(2003, 0, 23, 12), "day", "Last signal received", "最後の電波を受信", "Dernier signal reçu"),
    ],
  },
  pioneer11: {
    id: "pioneer11",
    name: { en: "Pioneer 11", ja: "パイオニア11号", fr: "Pioneer 11" },
    agency: "NASA",
    launch: { date: T(1973, 3, 6, 2, 11), precision: "minute", site: { en: "Cape Canaveral, Florida (Launch Complex 36B)", ja: "ケープカナベラル 36B発射施設 (フロリダ州)", fr: "Cap Canaveral (Floride), complexe de lancement 36B" }, vehicle: "Atlas-Centaur" },
    end: T(1995, 8, 30, 12),
    status: "ended",
    url: "https://science.nasa.gov/mission/pioneer-11/",
    horizons: "-24",
    record: { start: 102_911_101_002, end: 2_524_607_931_002 },
    joins: [{ date: 135_622_819_002, km: 64_200 }, { date: 155_797_215_002, km: 3_300 }, { date: 201_943_154_002, km: 458_900 }, { date: 269_136_019_002, km: 12_100 }, { date: 310_262_422_002, km: 32_100 }, { date: 473_299_210_002, km: 376_100 }],
    events: [
      ev("launch", T(1973, 3, 6, 2, 11), "minute", "Launch", "打ち上げ", "Lancement"),
      flyby(T(1974, 11, 3, 5, 22), "minute", "Jupiter flyby", "木星フライバイ", "Survol de Jupiter", "jupiter", 42_500),
      flyby(T(1979, 8, 1, 16, 31), "minute", "Saturn flyby", "土星フライバイ", "Survol de Saturne", "saturn", 20_900),
      ev("end", T(1995, 8, 30, 12), "day", "Last contact", "最後の通信", "Dernier contact"),
    ],
  },
  cassini: {
    id: "cassini",
    name: { en: "Cassini", ja: "カッシーニ", fr: "Cassini" },
    agency: "NASA, ESA, ASI",
    launch: { date: noon(1997, 10, 15), precision: "day", site: { en: "Cape Canaveral, Florida", ja: "ケープカナベラル (フロリダ州)", fr: "Cap Canaveral (Floride)" }, vehicle: "Titan IVB/Centaur" },
    end: noon(2017, 9, 15),
    status: "ended",
    url: "https://science.nasa.gov/mission/cassini/",
    horizons: "-82",
    record: { start: 876_907_569_388, end: 1_505_476_609_388 },
    joins: [{ date: 1_018_483_137_388, km: 6_200 }],
    events: [
      ev("launch", noon(1997, 10, 15), "day", "Launch", "打ち上げ", "Lancement"),
      flyby(noon(1998, 4, 26), "day", "Venus flyby", "金星フライバイ", "Survol de Vénus", "venus", 284),
      flyby(noon(1999, 6, 24), "day", "Second Venus flyby", "2回目の金星フライバイ", "Deuxième survol de Vénus", "venus", 600),
      flyby(noon(1999, 8, 18), "day", "Earth flyby", "地球フライバイ", "Survol de la Terre", "earth", 1_100),
      flyby(T(2000, 0, 23, 9, 58), "minute", "Flyby of asteroid 2685 Masursky", "小惑星マスルスキー フライバイ", "Survol de l'astéroïde 2685 Masursky", undefined, 1_500_000),
      flyby(noon(2000, 12, 30), "day", "Jupiter flyby", "木星フライバイ", "Survol de Jupiter", "jupiter", 10_000_000),
      ev("orbit-insertion", noon(2004, 7, 1), "day", "Saturn orbit insertion", "土星周回軌道に入る", "Mise en orbite autour de Saturne", { body: "saturn" }),
      ev("deployment", T(2004, 11, 25, 2, 0), "minute", "Released the Huygens probe", "ホイヘンス探査機を分離", "Largage de la sonde Huygens"),
      ev("arrival", T(2005, 0, 14, 11, 38, 11), "minute", "Huygens landed on Titan", "ホイヘンス探査機がタイタンに着陸", "Huygens se pose sur Titan"),
      ev("end", noon(2017, 9, 15), "day", "Grand Finale: plunge into Saturn", "グランドフィナーレ: 土星に突入", "Grand Finale : plongée dans Saturne"),
    ],
  },
  galileo: {
    id: "galileo",
    name: { en: "Galileo", ja: "ガリレオ", fr: "Galileo" },
    agency: "NASA",
    launch: { date: T(1989, 9, 18, 16, 54), precision: "minute", site: { en: "Kennedy Space Center, Florida", ja: "ケネディ宇宙センター (フロリダ州)", fr: "Centre spatial Kennedy (Floride)" }, vehicle: "Space Shuttle Atlantis (STS-34)" },
    end: noon(2003, 9, 21),
    status: "ended",
    url: "https://science.nasa.gov/mission/galileo/",
    horizons: "-77",
    record: { start: 624_763_718_076, end: 1_064_923_135_076 },
    joins: [],
    events: [
      ev("launch", T(1989, 9, 18, 16, 54), "minute", "Launch", "打ち上げ", "Lancement"),
      flyby(noon(1990, 2, 10), "day", "Venus flyby", "金星フライバイ", "Survol de Vénus", "venus", 16_000),
      flyby(noon(1990, 12, 8), "day", "Earth flyby", "地球フライバイ", "Survol de la Terre", "earth", 960),
      flyby(noon(1991, 10, 29), "day", "Flyby of asteroid Gaspra", "小惑星ガスプラ フライバイ", "Survol de l'astéroïde Gaspra", undefined, 1_601),
      flyby(noon(1992, 12, 8), "day", "Second Earth flyby", "2回目の地球フライバイ", "Deuxième survol de la Terre", "earth", 303),
      flyby(noon(1993, 8, 28), "day", "Flyby of asteroid Ida", "小惑星イダ フライバイ", "Survol de l'astéroïde Ida", undefined, 2_400),
      ev("orbit-insertion", noon(1995, 12, 7), "day", "Jupiter orbit insertion", "木星周回軌道に入る", "Mise en orbite autour de Jupiter", { body: "jupiter" }),
      ev("end", noon(2003, 9, 21), "day", "Plunge into Jupiter", "木星に突入", "Plongée dans Jupiter"),
    ],
  },
  juno: {
    id: "juno",
    name: { en: "Juno", ja: "ジュノー", fr: "Juno" },
    agency: "NASA",
    launch: { date: T(2011, 7, 5, 16, 25), precision: "minute", site: { en: "Cape Canaveral, Florida (Launch Complex 41)", ja: "ケープカナベラル 41番発射施設 (フロリダ州)", fr: "Cap Canaveral (Floride), complexe de lancement 41" }, vehicle: "Atlas V 551" },
    end: undefined,
    status: "active",
    url: "https://science.nasa.gov/mission/juno/",
    horizons: "-61",
    record: { start: 1_312_564_686_999, end: 1_851_471_472_999 },
    joins: [],
    events: [
      ev("launch", T(2011, 7, 5, 16, 25), "minute", "Launch", "打ち上げ", "Lancement"),
      flyby(T(2013, 9, 9, 19, 21), "minute", "Earth flyby", "地球フライバイ", "Survol de la Terre", "earth", 559),
      ev("orbit-insertion", noon(2016, 7, 5), "day", "Jupiter orbit insertion", "木星周回軌道に入る", "Mise en orbite autour de Jupiter", { body: "jupiter", distanceKm: 4_200 }),
      flyby(T(2021, 5, 7, 16, 56), "minute", "Ganymede flyby", "ガニメデ フライバイ", "Survol de Ganymède", undefined, 1_038),
      flyby(T(2022, 8, 29, 9, 36), "minute", "Europa flyby", "エウロパ フライバイ", "Survol de la lune Europe", undefined, 352),
      flyby(T(2023, 11, 30, 8, 36), "minute", "Io flyby", "イオ フライバイ", "Survol d'Io", undefined, 1_500),
      flyby(T(2024, 1, 3, 17, 49), "minute", "Second close Io flyby", "イオへの2回目の接近フライバイ", "Deuxième survol rapproché d'Io", undefined, 1_500),
    ],
  },
  parker: {
    id: "parker",
    name: { en: "Parker Solar Probe", ja: "パーカー・ソーラー・プローブ", fr: "Sonde solaire Parker" },
    agency: "NASA",
    launch: { date: T(2018, 7, 12, 7, 31), precision: "minute", site: { en: "Cape Canaveral, Florida", ja: "ケープカナベラル (フロリダ州)", fr: "Cap Canaveral (Floride)" }, vehicle: "Delta IV Heavy" },
    end: undefined,
    status: "active",
    url: "https://science.nasa.gov/mission/parker-solar-probe/",
    horizons: "-96",
    record: { start: 1_534_061_715_159, end: 1_893_455_931_159 },
    joins: [{ date: 1_750_831_215_159, km: 79_800 }, { date: 1_802_822_412_159, km: 7_600 }],
    events: [
      ev("launch", T(2018, 7, 12, 7, 31), "minute", "Launch", "打ち上げ", "Lancement"),
      flyby(noon(2018, 10, 3), "day", "Venus flyby", "金星フライバイ", "Survol de Vénus", "venus", 2_500),
      flyby(noon(2019, 12, 26), "day", "Second Venus flyby", "2回目の金星フライバイ", "Deuxième survol de Vénus", "venus", 3_000),
      flyby(noon(2020, 7, 11), "day", "Third Venus flyby", "3回目の金星フライバイ", "Troisième survol de Vénus", "venus", 800),
      flyby(noon(2021, 2, 20), "day", "Fourth Venus flyby", "4回目の金星フライバイ", "Quatrième survol de Vénus", "venus", 2_400),
      flyby(noon(2021, 10, 16), "day", "Fifth Venus flyby", "5回目の金星フライバイ", "Cinquième survol de Vénus", "venus", 3_800),
      flyby(noon(2023, 8, 21), "day", "Sixth Venus flyby", "6回目の金星フライバイ", "Sixième survol de Vénus", "venus", 3_900),
      flyby(noon(2024, 11, 6), "day", "Seventh Venus flyby", "7回目の金星フライバイ", "Septième survol de Vénus", "venus", 300),
      ...parkerPerihelia.map(([date, distanceKm, precision = "minute"], i) => ev("perihelion", date, precision, `Perihelion ${i + 1}`, `第${i + 1}回近日点通過`, `Périhélie ${i + 1}`, { distanceKm })),
    ].sort((first, second) => first.date - second.date),
  },
  webb: {
    id: "webb",
    kind: "observatory",
    name: { en: "James Webb Space Telescope", ja: "ジェイムズ・ウェッブ宇宙望遠鏡", fr: "Télescope spatial James-Webb" },
    agency: "NASA, ESA, CSA",
    launch: { date: T(2021, 11, 25, 12, 20), precision: "minute", site: { en: "Kourou, French Guiana (ELA-3)", ja: "クールー (フランス領ギアナ) ELA-3", fr: "Kourou (Guyane française), ELA-3" }, vehicle: "Ariane 5" },
    end: undefined,
    status: "active",
    url: "https://science.nasa.gov/mission/webb/",
    horizons: "-170",
    record: { start: 1_640_437_201_000, end: 1_951_343_999_000 },
    joins: [],
    events: [
      ev("launch", T(2021, 11, 25, 12, 20), "minute", "Launch", "打ち上げ", "Lancement"),
      ev("arrival", noon(2022, 1, 24), "day", "Arrival at the Sun–Earth second Lagrange point (L2)", "太陽・地球系の第2ラグランジュ点 (L2) に到着", "Arrivée au deuxième point de Lagrange Soleil-Terre (L2)"),
    ],
  },
  bepicolombo: {
    id: "bepicolombo",
    name: { en: "BepiColombo", ja: "ベピコロンボ", fr: "BepiColombo" },
    agency: "ESA, JAXA",
    launch: { date: T(2018, 9, 20, 1, 45, 28), precision: "minute", site: { en: "Kourou, French Guiana (ELA-3)", ja: "クールー (フランス領ギアナ) ELA-3", fr: "Kourou (Guyane française), ELA-3" }, vehicle: "Ariane 5 ECA" },
    end: undefined,
    status: "active",
    url: "https://www.esa.int/Science_Exploration/Space_Science/BepiColombo",
    horizons: "-121",
    record: { start: 1_540_001_540_535, end: 1_807_401_598_535 },
    joins: [],
    events: [
      ev("launch", T(2018, 9, 20, 1, 45, 28), "minute", "Launch", "打ち上げ", "Lancement"),
      flyby(noon(2020, 4, 10), "day", "Earth flyby", "地球フライバイ", "Survol de la Terre", "earth", 12_700),
      flyby(noon(2020, 10, 15), "day", "Venus flyby", "金星フライバイ", "Survol de Vénus", "venus", 10_700),
      flyby(noon(2021, 8, 10), "day", "Second Venus flyby", "2回目の金星フライバイ", "Deuxième survol de Vénus", "venus", 550),
      flyby(noon(2021, 10, 1), "day", "Mercury flyby", "水星フライバイ", "Survol de Mercure", "mercury", 200),
      flyby(noon(2022, 6, 23), "day", "Second Mercury flyby", "2回目の水星フライバイ", "Deuxième survol de Mercure", "mercury", 200),
      flyby(noon(2023, 6, 19), "day", "Third Mercury flyby", "3回目の水星フライバイ", "Troisième survol de Mercure", "mercury", 236),
      flyby(noon(2024, 9, 4), "day", "Fourth Mercury flyby", "4回目の水星フライバイ", "Quatrième survol de Mercure", "mercury", 165),
      flyby(noon(2024, 12, 1), "day", "Fifth Mercury flyby", "5回目の水星フライバイ", "Cinquième survol de Mercure", "mercury", 37_600),
      flyby(noon(2025, 1, 8), "day", "Sixth Mercury flyby", "6回目の水星フライバイ", "Sixième survol de Mercure", "mercury", 295),
    ],
  },
  psyche: {
    id: "psyche",
    name: { en: "Psyche", ja: "プシケ", fr: "Psyché" },
    agency: "NASA",
    launch: { date: T(2023, 9, 13, 14, 19), precision: "minute", site: { en: "Kennedy Space Center, Florida (Launch Complex 39A)", ja: "ケネディ宇宙センター 39A発射施設 (フロリダ州)", fr: "Centre spatial Kennedy (Floride), complexe de lancement 39A" }, vehicle: "Falcon Heavy" },
    end: undefined,
    status: "active",
    url: "https://science.nasa.gov/mission/psyche/",
    horizons: "-255",
    record: { start: 1_697_210_508_955, end: 1_866_668_591_955 },
    joins: [{ date: 1_803_902_406_955, km: 1_968_170 }],
    events: [ev("launch", T(2023, 9, 13, 14, 19), "minute", "Launch", "打ち上げ", "Lancement"), flyby(noon(2026, 5, 15), "day", "Mars flyby", "火星フライバイ", "Survol de Mars", "mars", 4_609)],
  },
  europaclipper: {
    id: "europaclipper",
    name: { en: "Europa Clipper", ja: "エウロパ・クリッパー", fr: "Europa Clipper" },
    agency: "NASA",
    launch: { date: T(2024, 9, 14, 16, 6), precision: "minute", site: { en: "Kennedy Space Center, Florida (Launch Complex 39A)", ja: "ケネディ宇宙センター 39A発射施設 (フロリダ州)", fr: "Centre spatial Kennedy (Floride), complexe de lancement 39A" }, vehicle: "Falcon Heavy" },
    end: undefined,
    status: "active",
    url: "https://science.nasa.gov/mission/europa-clipper/",
    horizons: "-159",
    record: { start: 1_728_922_435_528, end: 2_040_871_502_528 },
    joins: [{ date: 1_800_662_414_528, km: 3_985 }],
    events: [
      ev("launch", T(2024, 9, 14, 16, 6), "minute", "Launch", "打ち上げ", "Lancement"),
      flyby(noon(2025, 3, 1), "day", "Mars flyby", "火星フライバイ", "Survol de Mars", "mars", 884),
      flyby(T(2026, 11, 3, 20, 14), "minute", "Earth flyby", "地球フライバイ", "Survol de la Terre", "earth", 3_228),
    ],
  },
  lucy: {
    id: "lucy",
    name: { en: "Lucy", ja: "ルーシー", fr: "Lucy" },
    agency: "NASA",
    launch: { date: T(2021, 9, 16, 9, 34), precision: "minute", site: { en: "Cape Canaveral, Florida (Space Launch Complex 41)", ja: "ケープカナベラル 41番発射施設 (フロリダ州)", fr: "Cap Canaveral (Floride), complexe de lancement spatial 41" }, vehicle: "Atlas V 401" },
    end: undefined,
    status: "active",
    url: "https://science.nasa.gov/mission/lucy/",
    horizons: "-49",
    record: { start: 1_634_380_320_099, end: 1_994_344_859_099 },
    joins: [],
    events: [
      ev("launch", T(2021, 9, 16, 9, 34), "minute", "Launch", "打ち上げ", "Lancement"),
      flyby(noon(2022, 10, 16), "day", "Earth flyby", "地球フライバイ", "Survol de la Terre", "earth", 350),
      flyby(noon(2023, 11, 1), "day", "Flyby of the asteroid Dinkinesh", "小惑星ディンキネシュのフライバイ", "Survol de l'astéroïde Dinkinesh"),
      flyby(noon(2024, 12, 13), "day", "Second Earth flyby", "2回目の地球フライバイ", "Deuxième survol de la Terre", "earth", 360),
      flyby(noon(2025, 4, 20), "day", "Flyby of the asteroid Donaldjohanson", "小惑星ドナルドジョハンソンのフライバイ", "Survol de l'astéroïde Donaldjohanson"),
      flyby(noon(2027, 8, 11), "day", "Flyby of the Jupiter trojan Eurybates", "木星トロヤ群のエウリュバテスのフライバイ", "Survol d'Eurybate, troyen de Jupiter"),
      flyby(noon(2027, 9, 15), "day", "Flyby of the Jupiter trojan Polymele", "木星トロヤ群のポリュメレのフライバイ", "Survol de Polymélé, troyen de Jupiter"),
      flyby(noon(2028, 4, 18), "day", "Flyby of the Jupiter trojan Leucus", "木星トロヤ群のレウコスのフライバイ", "Survol de Leucos, troyen de Jupiter"),
      flyby(noon(2028, 11, 11), "day", "Flyby of the Jupiter trojan Orus", "木星トロヤ群のオルスのフライバイ", "Survol d'Orus, troyen de Jupiter"),
      flyby(noon(2033, 2, 27), "day", "Flyby of the Jupiter trojan Patroclus and its moon Menoetius", "木星トロヤ群のパトロクロスと衛星メノイティオスのフライバイ", "Survol de Patrocle, troyen de Jupiter, et de sa lune Ménétios"),
    ],
  },
  juice: {
    id: "juice",
    name: { en: "JUICE (Jupiter Icy Moons Explorer)", ja: "ジュース (木星氷衛星探査機)", fr: "JUICE (explorateur des lunes glacées de Jupiter)" },
    agency: "ESA",
    launch: { date: T(2023, 3, 14, 12, 14, 36), precision: "minute", site: { en: "Kourou, French Guiana (ELA-3)", ja: "クールー (フランス領ギアナ) ELA-3", fr: "Kourou (Guyane française), ELA-3" }, vehicle: "Ariane 5 ECA+" },
    end: undefined,
    status: "active",
    url: "https://www.esa.int/Science_Exploration/Space_Science/Juice",
    horizons: "-28",
    record: { start: 1_681_476_138_659, end: 1_942_381_664_659 },
    joins: [],
    events: [
      ev("launch", T(2023, 3, 14, 12, 14, 36), "minute", "Launch", "打ち上げ", "Lancement"),
      flyby(noon(2024, 8, 19), "day", "Moon flyby", "月フライバイ", "Survol de la Lune"),
      flyby(noon(2024, 8, 20), "day", "Earth flyby", "地球フライバイ", "Survol de la Terre", "earth", 6_800),
      flyby(noon(2025, 8, 31), "day", "Venus flyby", "金星フライバイ", "Survol de Vénus", "venus", 5_000),
      flyby(noon(2026, 9, 28), "day", "Second Earth flyby", "2回目の地球フライバイ", "Deuxième survol de la Terre", "earth"),
      flyby(noon(2029, 1, 17), "day", "Third Earth flyby", "3回目の地球フライバイ", "Troisième survol de la Terre", "earth"),
    ],
  },
  hayabusa2: {
    id: "hayabusa2",
    name: { en: "Hayabusa2", ja: "はやぶさ2", fr: "Hayabusa2" },
    agency: "JAXA",
    launch: { date: T(2014, 11, 3, 4, 22, 4), precision: "minute", site: { en: "Tanegashima Space Center, Japan", ja: "種子島宇宙センター (鹿児島県)", fr: "Centre spatial de Tanegashima (Japon)" }, vehicle: "H-IIA" },
    end: undefined,
    status: "active",
    url: "https://www.hayabusa2.jaxa.jp/en/",
    horizons: "-37",
    record: { start: 1_417_587_226_999, end: 1_801_180_729_999 },
    joins: [{ date: 1_417_737_616_999, km: 2_185 }, { date: 1_418_083_216_999, km: 1_859 }, { date: 1_435_802_403_999, km: 85_277 }, { date: 1_461_887_936_999, km: 29_220 }, { date: 1_472_601_540_999, km: 476_604 }, { date: 1_481_846_346_999, km: 846_314 }, { date: 1_520_380_743_999, km: 39_005 }, { date: 1_574_812_736_999, km: 3_170 }, { date: 1_629_244_750_999, km: 5_730 }, { date: 1_660_694_341_999, km: 1_937 }, { date: 1_661_903_933_999, km: 3_572 }, { date: 1_708_473_544_999, km: 1_970 }, { date: 1_710_892_750_999, km: 1_914 }, { date: 1_715_731_141_999, km: 6_222 }, { date: 1_717_545_540_999, km: 6_692 }, { date: 1_719_359_939_999, km: 2_423 }, { date: 1_748_390_345_999, km: 2_376 }, { date: 1_750_204_744_999, km: 1_950 }, { date: 1_755_043_134_999, km: 2_491 }, { date: 1_785_887_940_999, km: 5_934 }, { date: 1_786_492_746_999, km: 3_540 }, { date: 1_787_702_339_999, km: 3_833 }, { date: 1_788_307_145_999, km: 1_926 }, { date: 1_788_911_931_999, km: 2_361 }, { date: 1_789_516_738_999, km: 2_300 }, { date: 1_793_145_536_999, km: 2_217 }],
    events: [
      ev("launch", T(2014, 11, 3, 4, 22, 4), "minute", "Launch", "打ち上げ", "Lancement"),
      flyby(noon(2015, 12, 3), "day", "Earth flyby", "地球スイングバイ", "Survol de la Terre", "earth", 3_090),
      ev("arrival", noon(2018, 6, 27), "day", "Arrival at the asteroid Ryugu", "小惑星リュウグウに到着", "Arrivée à l'astéroïde Ryugu"),
      flyby(T(2026, 6, 5, 9, 30), "minute", "Flyby of the asteroid Torifune", "小惑星トリフネのフライバイ", "Survol de l'astéroïde Torifune"),
    ],
  },
  osirisapex: {
    id: "osirisapex",
    name: { en: "OSIRIS-APEX (OSIRIS-REx)", ja: "オシリス・エイペックス (オシリス・レックス)", fr: "OSIRIS-APEX (OSIRIS-REx)" },
    agency: "NASA",
    launch: { date: T(2016, 8, 8, 23, 5), precision: "minute", site: { en: "Cape Canaveral, Florida (Space Launch Complex 41)", ja: "ケープカナベラル 41番発射施設 (フロリダ州)", fr: "Cap Canaveral (Floride), complexe de lancement spatial 41" }, vehicle: "Atlas V 411" },
    end: undefined,
    status: "active",
    url: "https://science.nasa.gov/mission/osiris-apex/",
    horizons: "-64",
    record: { start: 1_473_375_901_098, end: 1_900_439_930_098 },
    joins: [{ date: 1_728_518_339_098, km: 2_622 }],
    events: [
      ev("launch", T(2016, 8, 8, 23, 5), "minute", "Launch", "打ち上げ", "Lancement"),
      flyby(noon(2017, 9, 22), "day", "Earth flyby", "地球フライバイ", "Survol de la Terre", "earth", 17_200),
      ev("arrival", noon(2018, 12, 3), "day", "Arrival at the asteroid Bennu", "小惑星ベンヌに到着", "Arrivée à l'astéroïde Bennu"),
    ],
  },
  solarorbiter: {
    id: "solarorbiter",
    name: { en: "Solar Orbiter", ja: "ソーラー・オービター", fr: "Solar Orbiter" },
    agency: "ESA, NASA",
    launch: { date: T(2020, 1, 10, 4, 3), precision: "minute", site: { en: "Cape Canaveral, Florida (Space Launch Complex 41)", ja: "ケープカナベラル 41番発射施設 (フロリダ州)", fr: "Cap Canaveral (Floride), complexe de lancement spatial 41" }, vehicle: "Atlas V 411" },
    end: undefined,
    status: "active",
    url: "https://www.esa.int/Science_Exploration/Space_Science/Solar_Orbiter",
    horizons: "-144",
    record: { start: 1_581_310_550_671, end: 1_921_380_611_671 },
    joins: [],
    events: [
      ev("launch", T(2020, 1, 10, 4, 3), "minute", "Launch", "打ち上げ", "Lancement"),
      flyby(noon(2020, 12, 27), "day", "Venus flyby", "金星フライバイ", "Survol de Vénus", "venus", 7_500),
      flyby(noon(2021, 8, 9), "day", "Second Venus flyby", "2回目の金星フライバイ", "Deuxième survol de Vénus", "venus", 7_995),
      flyby(noon(2021, 11, 27), "day", "Earth flyby", "地球フライバイ", "Survol de la Terre", "earth", 460),
      flyby(noon(2022, 9, 4), "day", "Third Venus flyby", "3回目の金星フライバイ", "Troisième survol de Vénus", "venus"),
      flyby(noon(2025, 2, 18), "day", "Fourth Venus flyby", "4回目の金星フライバイ", "Quatrième survol de Vénus", "venus", 379),
      flyby(noon(2026, 12, 24), "day", "Fifth Venus flyby", "5回目の金星フライバイ", "Cinquième survol de Vénus", "venus"),
      flyby(noon(2030, 9, 3), "day", "Eighth Venus flyby", "8回目の金星フライバイ", "Huitième survol de Vénus", "venus"),
    ],
  },
  roadster: {
    id: "roadster",
    name: { en: "Starman", ja: "スターマン", fr: "Starman" },
    otherNames: ["Tesla Roadster", "Starman", "Tesla"],
    kind: "other",
    agency: "SpaceX",
    launch: { date: T(2018, 1, 6, 20, 45), precision: "minute", site: { en: "Kennedy Space Center, Launch Complex 39A", ja: "ケネディ宇宙センター 39A発射施設", fr: "Centre spatial Kennedy, complexe de lancement 39A" }, vehicle: "Falcon Heavy" },
    end: undefined,
    status: "active",
    url: "https://ssd.jpl.nasa.gov/api/horizons.api",
    horizons: "-143205",
    // filled from ROADSTER.record when the path is loaded, so this file does not carry the 20 kB table
    record: { start: 0, end: 0 },
    joins: [],
    events: [ev("launch", T(2018, 1, 6, 20, 45), "minute", "Launch", "打ち上げ", "Lancement")],
  },
};

// The agency mission pages linked above describe these roles beyond the events in our track span.
const plannedOrbiters = new Set<SpacecraftId>(["bepicolombo", "psyche", "europaclipper", "juice", "osirisapex"]);
const outerMissions = new Set<SpacecraftId>(["lucy", "europaclipper", "juice"]);
const outerBodies = new Set<PlanetId>(["jupiter", "saturn", "uranus", "neptune", "pluto"]);
const flybyMissions = new Set<SpacecraftId>(["voyager1", "voyager2", "newhorizons", "pioneer10", "pioneer11", "lucy"]);

function missionTags(craft: SpacecraftFacts): readonly WakuseiTagId[] {
  const kinds: WakuseiTagId[] = ["spacecraft"];
  if (craft.kind === "observatory") kinds.push("space-telescope");
  if (flybyMissions.has(craft.id)) kinds.push("flyby-probe");
  if (plannedOrbiters.has(craft.id) || craft.events.some((event) => event.kind === "orbit-insertion")) kinds.push("orbiter");
  // The Cassini–Huygens mission carried the Titan lander.
  if (craft.id === "cassini") kinds.push("lander");
  if (outerMissions.has(craft.id) || craft.events.some((event) => event.body !== undefined && outerBodies.has(event.body))) kinds.push("outer-solar-system");
  return tagIds(...kinds);
}

/**
 * The nineteen craft and their facts, keyed by id.
 *
 * @example
 * ```ts
 * import { SPACECRAFT } from "@johnmorrisdotca/wakusei-planets/spacecraft";
 *
 * console.log(SPACECRAFT.voyager1.name.ja, new Date(SPACECRAFT.voyager1.launch.date).toISOString());
 * ```
 */
export const SPACECRAFT = Object.fromEntries(
  SPACECRAFT_IDS.map((id) => [id, { ...MISSIONS[id], tags: missionTags(MISSIONS[id]) }]),
) as Readonly<Record<SpacecraftId, Tagged<SpacecraftFacts>>>;
