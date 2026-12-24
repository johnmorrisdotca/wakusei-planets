// Fact sheets and solar-system definitions, as plain data.
// Every number is the package's own (radius and rotation from the IAU working group's report, the distance from JPL's approximate elements) or a published figure with its source named here: the sidereal
// year from NASA's planetary fact sheets (https://nssdc.gsfc.nasa.gov/planetary/factsheet/, read 2026-11-17), the moon counts from JPL's planetary satellite page (read 2026-11-18, the same read as `/moon-catalogue`),
// the page links to NASA's own page for each body (each fetched 2026-11-17). The descriptions are written here in our own words; no text of NASA's, the IAU's or an encyclopedia's is copied.
// Pure: no DOM, no clock reads, no three.js.
import { DWARF_ELEMENTS } from "./data/dwarf.ts";
import { MINOR_ELEMENTS } from "./data/minor.ts";
import { ORBITS } from "./data/orbits.ts";
import { BODIES, DWARF_IDS, MINOR_IDS, type MoonId, type PlanetId } from "./facts.ts";
import { journeyStop } from "./stops.ts";
import { moment, type When } from "./when.ts";

/**
 * The eight terms explained by `solarSystemDefinition`, in reading order.
 *
 * @example
 * ```ts
 * import { SOLAR_SYSTEM_TERMS } from "@johnmorrisdotca/wakusei-planets/fact-sheets";
 *
 * console.log(SOLAR_SYSTEM_TERMS.join(", "));
 * ```
 */
export const SOLAR_SYSTEM_TERMS = ["planet", "dwarf-planet", "moon", "asteroid", "comet", "meteoroid", "meteor", "meteorite"] as const;

/**
 * One of the eight keys for `solarSystemDefinition`.
 *
 * @example
 * ```ts
 * import { solarSystemDefinition, type SolarSystemTerm } from "@johnmorrisdotca/wakusei-planets/fact-sheets";
 *
 * const term: SolarSystemTerm = "comet";
 * console.log(solarSystemDefinition(term).name.ja);
 * ```
 */
export type SolarSystemTerm = (typeof SOLAR_SYSTEM_TERMS)[number];

/**
 * The English, Japanese and French name and definition of a solar-system term, with its named sources.
 *
 * @example
 * ```ts
 * import { solarSystemDefinition, type SolarSystemDefinition } from "@johnmorrisdotca/wakusei-planets/fact-sheets";
 *
 * const meteor: SolarSystemDefinition = solarSystemDefinition("meteor");
 * console.log(meteor.description.en, meteor.sources.map((source) => source.url));
 * ```
 */
export interface SolarSystemDefinition {
  term: SolarSystemTerm;
  name: { en: string; ja: string; fr: string };
  description: { en: string; ja: string; fr: string };
  sources: { name: string; url: string }[];
}

const IAU_PLANETS = {
  name: "IAU General Assembly Resolution 5A (2006)",
  url: "https://www.iau.org/IAU/Iau/News/PR2006/iau-2006-general-assembly-resolution-votes.aspx",
};
const IAU_METEORS = {
  name: "IAU Commission F1, Definitions of Terms in Meteor Astronomy (2017)",
  url: "https://www.iau.org/common/Uploaded%20files/Definitions%20of%20terms%20in%20meteor%20astronomy_F1.pdf",
};
const NASA_METEORS = {
  name: "NASA Science, Meteors and Meteorites",
  url: "https://science.nasa.gov/solar-system/meteors-meteorites/",
};

const DEFINITIONS: Record<SolarSystemTerm, Omit<SolarSystemDefinition, "term">> = {
  planet: {
    name: { en: "Planet", ja: "惑星", fr: "Planète" },
    description: {
      en: "In the Solar System, a planet orbits the Sun, pulls itself into a nearly round shape by its own gravity, and gravitationally dominates the small bodies near its orbit.",
      ja: "太陽系の惑星は、太陽のまわりを回り、自身の重力でほぼ丸くなった天体です。軌道の周辺では、その惑星の重力が小天体の運動を支配しています。",
      fr: "Dans le système solaire, une planète tourne autour du Soleil, prend une forme presque ronde grâce à sa propre gravité et domine, par sa gravité, les petits corps proches de son orbite.",
    },
    sources: [IAU_PLANETS],
  },
  "dwarf-planet": {
    name: { en: "Dwarf planet", ja: "準惑星", fr: "Planète naine" },
    description: {
      en: "A dwarf planet goes around the Sun in its own right and is nearly round because of its gravity. It shares the neighbourhood of its orbit with other bodies whose motion it does not dominate.",
      ja: "準惑星は、衛星ではなく太陽のまわりを直接回る天体で、自身の重力でほぼ丸くなっています。軌道の周辺にはほかの天体があり、それらの運動を重力で支配するまでには至っていません。",
      fr: "Une planète naine tourne autour du Soleil de plein droit et est presque ronde à cause de sa gravité. Elle partage le voisinage de son orbite avec d'autres corps dont elle ne domine pas le mouvement.",
    },
    sources: [IAU_PLANETS],
  },
  moon: {
    name: { en: "Moon", ja: "衛星", fr: "Satellite naturel" },
    description: {
      en: "A moon is a natural satellite. Gravity keeps it in orbit around a planet, a dwarf planet or another body such as an asteroid.",
      ja: "衛星は、惑星や準惑星、小惑星などの天体のまわりを、重力に引かれて回る自然の天体です。",
      fr: "Un satellite naturel, ou lune, est un corps que la gravité garde en orbite autour d'une planète, d'une planète naine ou d'un autre corps, comme un astéroïde.",
    },
    sources: [{ name: "NASA Science, Moons", url: "https://science.nasa.gov/solar-system/moons/" }],
  },
  asteroid: {
    name: { en: "Asteroid", ja: "小惑星", fr: "Astéroïde" },
    description: {
      en: "An asteroid is a small body orbiting the Sun, usually made chiefly of rock or metal. Many asteroids travel in the belt between Mars and Jupiter.",
      ja: "小惑星は太陽のまわりを回る小天体で、たいていは岩石や金属が主な成分です。火星と木星の間にある小惑星帯には、多くの小惑星が集まっています。",
      fr: "Un astéroïde est un petit corps qui tourne autour du Soleil, le plus souvent composé surtout de roche ou de métal. Beaucoup d'astéroïdes se déplacent dans la ceinture d'astéroïdes, entre Mars et Jupiter.",
    },
    sources: [{ name: "NASA Science, Asteroids", url: "https://science.nasa.gov/solar-system/asteroids/" }],
  },
  comet: {
    name: { en: "Comet", ja: "彗星", fr: "Comète" },
    description: {
      en: "A comet is a small body made of ice, dust and rock. When it passes near the Sun, warmth can release gas and dust, forming a cloud around its solid centre and tails that stretch away from the Sun.",
      ja: "彗星は氷やちり、岩石でできた小天体です。太陽に近づいて温まると、ガスやちりが出て中心の核を包み、太陽と反対の方向に尾が伸びることがあります。",
      fr: "Une comète est un petit corps fait de glace, de poussière et de roche. Quand elle passe près du Soleil, la chaleur peut libérer du gaz et de la poussière, qui forment un nuage autour de son noyau solide et des queues qui s'étirent à l'opposé du Soleil.",
    },
    sources: [{ name: "NASA Science, Comets", url: "https://science.nasa.gov/solar-system/comets/" }],
  },
  meteoroid: {
    name: { en: "Meteoroid", ja: "流星体", fr: "Météoroïde" },
    description: {
      en: "A meteoroid is a natural piece of solid matter travelling in or arriving from the space between planets. The usual size range is about 30 micrometres to 1 metre.",
      ja: "流星体は、惑星と惑星の間の空間を飛んでいる、またはそこから来た自然の固体です。大きさの目安は約30マイクロメートルから1メートルです。",
      fr: "Un météoroïde est un morceau naturel de matière solide qui voyage dans l'espace entre les planètes ou qui en provient. Sa taille va habituellement d'environ 30 micromètres à 1 mètre.",
    },
    sources: [IAU_METEORS, NASA_METEORS],
  },
  meteor: {
    name: { en: "Meteor", ja: "流星", fr: "Météore" },
    description: {
      en: "A meteor is the light, heat and other effects that a solid object from space produces when it enters an atmosphere at high speed. The streak we see in Earth's night sky is also called a shooting star.",
      ja: "流星は、宇宙から来た固体が高速で大気に飛び込んだときに生じる光や熱などの現象です。地球の夜空で見える光の筋は、流れ星とも呼ばれます。",
      fr: "Un météore est la lumière, la chaleur et les autres effets que produit un objet solide venu de l'espace quand il entre à grande vitesse dans une atmosphère. La traînée que l'on voit dans le ciel nocturne de la Terre s'appelle aussi une étoile filante.",
    },
    sources: [IAU_METEORS, NASA_METEORS],
  },
  meteorite: {
    name: { en: "Meteorite", ja: "隕石", fr: "Météorite" },
    description: {
      en: "A meteorite is a solid piece of a natural object from space that makes it through the meteor phase of atmospheric entry. A fragment recovered on the ground is one example.",
      ja: "隕石は、宇宙から来た自然の物体が大気に入り、流星を生じる段階を経ても、蒸発しきらずに残った固体です。地表まで落ちて、そこで見つかるものもあります。",
      fr: "Une météorite est un morceau solide d'un objet naturel venu de l'espace qui survit à la phase de météore pendant son entrée dans l'atmosphère. Un fragment retrouvé au sol en est un exemple.",
    },
    sources: [IAU_METEORS, NASA_METEORS],
  },
};

/**
 * Looks up an original definition in English, Japanese and French, and its sources.
 *
 * @param term - One of `SOLAR_SYSTEM_TERMS`.
 * @returns A new definition, including copies of its source entries.
 * @throws {RangeError} For an unknown term.
 *
 * @example
 * ```ts
 * import { solarSystemDefinition } from "@johnmorrisdotca/wakusei-planets/fact-sheets";
 *
 * const { name, description } = solarSystemDefinition("meteoroid");
 * console.log(name.en, description.en);
 * ```
 */
export function solarSystemDefinition(term: SolarSystemTerm): SolarSystemDefinition {
  if (!Object.hasOwn(DEFINITIONS, term)) throw new RangeError(`Unknown solar-system term "${String(term)}". Use one of ${SOLAR_SYSTEM_TERMS.join(", ")}.`);
  const { name, description, sources } = DEFINITIONS[term];
  return { term, name: { ...name }, description: { ...description }, sources: sources.map((source) => ({ ...source })) };
}

const KM_PER_MILE = 1.609344;
const AU_KM = 149_597_870.7;

/**
 * The bodies that have a fact sheet: the Sun, the eight planets and Pluto.
 *
 * @example
 * ```ts
 * import { FACT_SHEET_IDS } from "@johnmorrisdotca/wakusei-planets/fact-sheets";
 *
 * console.log(FACT_SHEET_IDS.join(", "));
 * ```
 */
export const FACT_SHEET_IDS = ["sun", "mercury", "venus", "earth", "mars", "jupiter", "saturn", "uranus", "neptune", "pluto"] as const;

/**
 * The name of a body that has a fact sheet.
 *
 * @example
 * ```ts
 * import { FACT_SHEET_IDS, type FactSheetId } from "@johnmorrisdotca/wakusei-planets/fact-sheets";
 *
 * const id: FactSheetId = FACT_SHEET_IDS[3];
 * console.log(id);
 * ```
 */
export type FactSheetId = (typeof FACT_SHEET_IDS)[number];

/**
 * A number in kilometres and in miles.
 *
 * @example
 * ```ts
 * import { factSheet, type Length } from "@johnmorrisdotca/wakusei-planets/fact-sheets";
 *
 * const radius: Length = factSheet("earth").radius;
 * console.log(Math.round(radius.km), Math.round(radius.miles));
 * ```
 */
export interface Length {
  km: number;
  miles: number;
}

/**
 * A fact sheet: what a page about a body usually says, as data.
 *
 * `radius` is the equatorial radius. `distanceFromSun` is the mean distance (zero for the Sun). `yearDays` is the sidereal year in Earth days (the time to go once round the Sun; `null` for the Sun) and
 * `rotationHours` the time to turn once on its axis against the stars (as distinct from the time between successive solar noons), with `retrograde` true for a body
 * that turns backwards (Venus, Uranus and Pluto). `knownMoons` is the number of moons known on `moonsReadOn` (a date: the count moves as moons are found). `nasaPage` is NASA's own page about the body.
 * `picture` names the body's painted picture (the id and the look a page draws it with). `description` is a short description in our own words. `gravityMs2` is the mean surface gravity in metres per second squared, the same figure `/body-physics` holds (for the giant planets, the mean at the 1 bar level; for the Sun, the equatorial surface gravity).
 *
 * @example
 * ```ts
 * import { factSheet, type FactSheet } from "@johnmorrisdotca/wakusei-planets/fact-sheets";
 *
 * const mars: FactSheet = factSheet("mars");
 * console.log(mars.name.en, mars.knownMoons, mars.nasaPage);
 * ```
 */
export interface FactSheet {
  id: FactSheetId;
  name: { en: string; ja: string; fr: string };
  kind: "star" | "planet" | "dwarf-planet";
  radius: Length;
  distanceFromSun: Length & { au: number };
  yearDays: number | null;
  rotationHours: number;
  retrograde: boolean;
  knownMoons: number;
  moonsReadOn: string;
  nasaPage: string;
  /** Mean surface gravity, m/s², the same figure as `/body-physics`. Giant planets: the mean at 1 bar. The Sun: equatorial. */
  gravityMs2: number;
  /** The picture a page shows beside the sheet: the body drawn in the `painted` look, as `<wakusei-body body="{id}" look="painted">` takes it; its credit is `picturesCredit([id], lang)`. */
  picture: { body: FactSheetId; look: "painted" };
  description: { en: string; ja: string; fr: string };
}

/**
 * The date the moon counts were read from JPL's planetary satellite page, the same read as `/moon-catalogue`'s `MOON_CATALOGUE_FETCHED`.
 *
 * @example
 * ```ts
 * import { MOONS_READ_ON } from "@johnmorrisdotca/wakusei-planets/fact-sheets";
 *
 * console.log("moon counts read on", MOONS_READ_ON);
 * ```
 */
export const MOONS_READ_ON = "2026-11-18";

// The sidereal year in Earth days, NASA planetary fact sheets (orbital period).
const YEAR_DAYS: Record<Exclude<FactSheetId, "sun">, number> = {
  mercury: 87.969,
  venus: 224.701,
  earth: 365.256,
  mars: 686.98,
  jupiter: 4332.589,
  saturn: 10759.22,
  uranus: 30685.4,
  neptune: 60189,
  pluto: 90560,
};

// The same figures `/body-physics` holds (NASA's fact sheets, read 2026-11-18). A test fails if the two drift. Kept here so this entry does not bundle the physics sheet.
const GRAVITY_MS2: Record<FactSheetId, number> = { sun: 274, mercury: 3.7, venus: 8.87, earth: 9.82, mars: 3.73, jupiter: 25.92, saturn: 11.19, uranus: 9.01, neptune: 11.27, pluto: 0.62 };
const MOON_GRAVITY = 1.62;
const MOON_YEAR_DAYS = 27.3217;
const DAY_MS = 86_400_000;


// The known moons on MOONS_READ_ON (JPL's planetary satellite page); a test holds these to `/moon-catalogue`.
const MOONS: Record<FactSheetId, number> = { sun: 0, mercury: 0, venus: 0, earth: 1, mars: 2, jupiter: 115, saturn: 293, uranus: 29, neptune: 16, pluto: 5 };

const NASA: Record<FactSheetId, string> = {
  sun: "https://science.nasa.gov/sun/",
  mercury: "https://science.nasa.gov/mercury/",
  venus: "https://science.nasa.gov/venus/",
  earth: "https://science.nasa.gov/earth/",
  mars: "https://science.nasa.gov/mars/",
  jupiter: "https://science.nasa.gov/jupiter/",
  saturn: "https://science.nasa.gov/saturn/",
  uranus: "https://science.nasa.gov/uranus/",
  neptune: "https://science.nasa.gov/neptune/",
  pluto: "https://science.nasa.gov/dwarf-planets/pluto/",
};

const DESCRIPTION: Record<FactSheetId, { en: string; ja: string; fr: string }> = {
  sun: {
    en: "The star at the centre of the solar system. It holds almost all of the system's mass and its light and heat keep every planet going.",
    ja: "太陽系の中心にある恒星です。太陽系の質量のほぼすべてを占め、その光と熱がすべての惑星を支えています。",
    fr: "L'étoile au centre du système solaire. Elle contient presque toute la masse du système, et sa lumière et sa chaleur alimentent chaque planète.",
  },
  mercury: {
    en: "The smallest planet and the nearest to the Sun. It is a dry, cratered rock with almost no air, so its days are scorching and its nights bitterly cold.",
    ja: "いちばん小さく、太陽にいちばん近い惑星です。クレーターだらけの乾いた岩の星で、空気がほとんどないため、昼はとても暑く、夜はとても寒くなります。",
    fr: "La plus petite planète et la plus proche du Soleil. C'est un caillou sec et criblé de cratères, presque sans air, si bien que ses jours sont brûlants et ses nuits glaciales.",
  },
  venus: {
    en: "A rocky planet almost the size of the Earth, wrapped in thick clouds and a heavy carbon dioxide atmosphere that makes it the hottest planet. It turns backwards, very slowly.",
    ja: "地球とほぼ同じ大きさの岩の惑星です。厚い雲と二酸化炭素の濃い大気に包まれ、惑星の中でいちばん高温です。とてもゆっくり、逆向きに自転します。",
    fr: "Une planète rocheuse presque aussi grosse que la Terre, enveloppée de nuages épais et d'une lourde atmosphère de dioxyde de carbone, ce qui en fait la planète la plus chaude. Elle tourne à l'envers, très lentement.",
  },
  earth: {
    en: "Our home, the only place known to have life. It is the one planet with liquid water on its surface, and it has one large Moon.",
    ja: "私たちの住む星で、生命が確認されている唯一の場所です。表面に液体の水がある唯一の惑星で、大きな衛星を1つ持っています。",
    fr: "Notre maison, le seul endroit connu où il y a de la vie. C'est la seule planète qui a de l'eau liquide à la surface, et elle a une grande Lune.",
  },
  mars: {
    en: "A cold, dry, rusty-red desert planet with a thin air of carbon dioxide, the tallest volcano known and two small moons. Robots have explored its surface for decades.",
    ja: "二酸化炭素の薄い大気を持つ、冷たく乾いた赤さび色の砂漠の惑星です。知られている中で最も高い火山と、2つの小さな衛星があります。何十年も前からロボットが地表を調べています。",
    fr: "Une planète désertique froide, sèche et rouge rouille, avec une mince atmosphère de dioxyde de carbone, le plus haut volcan connu et deux petites lunes. Des robots explorent sa surface depuis des dizaines d'années.",
  },
  jupiter: {
    en: "The largest planet, a giant ball of hydrogen and helium with bands of cloud and a storm bigger than the Earth that has raged for centuries. It has a faint ring and a great many moons.",
    ja: "最大の惑星で、水素とヘリウムでできた巨大なガスの球です。雲の縞模様と、地球より大きく、何百年も続く嵐があります。かすかな環と、たくさんの衛星を持っています。",
    fr: "La plus grosse planète, une immense boule d'hydrogène et d'hélium avec des bandes de nuages et une tempête plus grande que la Terre qui fait rage depuis des siècles. Elle a un anneau ténu et un très grand nombre de lunes.",
  },
  saturn: {
    en: "A giant planet of hydrogen and helium, famous for its wide, bright rings of ice. It is light enough that it would float in a big enough bath, and it has more known moons than any other planet.",
    ja: "水素とヘリウムでできた巨大な惑星で、氷でできた広く明るい環で知られています。密度が水より小さく、十分に大きなお風呂があれば浮かぶほどです。知られている衛星の数は惑星の中でいちばん多いです。",
    fr: "Une planète géante d'hydrogène et d'hélium, célèbre pour ses larges anneaux brillants faits de glace. Elle est si légère qu'elle flotterait dans une baignoire assez grande, et elle compte plus de lunes connues que toute autre planète.",
  },
  uranus: {
    en: "A cold blue-green giant that spins on its side, as if rolling round the Sun. Its air of hydrogen, helium and methane gives it its colour, and it has faint rings and many moons.",
    ja: "冷たい青緑色の巨大な惑星で、横倒しになって、転がるように太陽のまわりを回ります。水素とヘリウム、メタンの大気が、この色のもとです。かすかな環と多くの衛星があります。",
    fr: "Une géante froide bleu-vert qui tourne sur le côté, comme si elle roulait autour du Soleil. Son atmosphère d'hydrogène, d'hélium et de méthane lui donne sa couleur, et elle a des anneaux ténus et beaucoup de lunes.",
  },
  neptune: {
    en: "The farthest planet from the Sun, a deep blue giant with the fastest winds known on any planet. It takes about 165 years to go once round the Sun and has faint rings and many moons.",
    ja: "太陽からいちばん遠い惑星で、濃い青色の巨大な惑星です。知られている中で最も速い風が吹きます。太陽を1周するのに約165年かかり、かすかな環と多くの衛星があります。",
    fr: "La planète la plus éloignée du Soleil, une géante d'un bleu profond où soufflent les vents les plus rapides connus sur une planète. Elle met environ 165 ans à faire le tour du Soleil et elle a des anneaux ténus et beaucoup de lunes.",
  },
  pluto: {
    en: "A small, icy dwarf planet in the Kuiper belt beyond Neptune, with a heart-shaped bright plain, a thin air that freezes and falls as snow when it moves away from the Sun, and five known moons.",
    ja: "海王星より外側のカイパーベルトにある、小さな氷の準惑星です。ハート形の明るい平原があり、薄い大気は太陽から遠ざかると凍って雪になって降ります。知られている衛星は5つです。",
    fr: "Une petite planète naine glacée de la ceinture de Kuiper, au-delà de Neptune, avec une plaine brillante en forme de cœur, une mince atmosphère qui gèle et tombe en neige quand elle s'éloigne du Soleil, et cinq lunes connues.",
  },
};

/**
 * The fact sheet of the Sun, a planet or Pluto.
 *
 * @param id - `"sun"`, `"mercury"` to `"neptune"`, or `"pluto"`.
 * @returns The sheet (a new object each call).
 * @throws {RangeError} For an id that has no fact sheet, naming it.
 *
 * @example
 * ```ts
 * import { factSheet } from "@johnmorrisdotca/wakusei-planets/fact-sheets";
 *
 * const venus = factSheet("venus");
 * console.log(venus.yearDays, venus.retrograde, venus.description.en);
 * ```
 */
export function factSheet(id: FactSheetId): FactSheet {
  if (!FACT_SHEET_IDS.includes(id)) throw new RangeError(`There is no fact sheet for "${String(id)}"; there are fact sheets for ${FACT_SHEET_IDS.join(", ")}.`);
  const facts = BODIES[id];
  const au = id === "sun" ? 0 : journeyStop(id).sunAu;
  const km = (value: number): Length => ({ km: value, miles: value / KM_PER_MILE });
  return {
    id,
    name: { ...facts.name },
    kind: facts.kind === "star" ? "star" : facts.kind === "dwarf-planet" ? "dwarf-planet" : "planet",
    radius: km(facts.radiusKm),
    distanceFromSun: { ...km(au * AU_KM), au },
    yearDays: id === "sun" ? null : YEAR_DAYS[id as PlanetId],
    rotationHours: Math.abs(facts.rotationHours),
    retrograde: facts.rotationHours < 0,
    knownMoons: MOONS[id],
    moonsReadOn: MOONS_READ_ON,
    nasaPage: NASA[id],
    gravityMs2: GRAVITY_MS2[id],
    picture: { body: id, look: "painted" },
    description: { ...DESCRIPTION[id] },
  };
}

/**
 * The dwarf planets besides Pluto, and the minor bodies the package draws, nearest the Sun first within each group.
 *
 * @example
 * ```ts
 * import { MINOR_FACT_IDS } from "@johnmorrisdotca/wakusei-planets/fact-sheets";
 *
 * console.log(MINOR_FACT_IDS.includes("ceres"), MINOR_FACT_IDS.includes("halley"));
 * ```
 */
export const MINOR_FACT_IDS = [...DWARF_IDS, ...MINOR_IDS] as const;

/**
 * The name of a dwarf planet besides Pluto, or of a minor body, that has an orbit fact.
 *
 * @example
 * ```ts
 * import { MINOR_FACT_IDS, type MinorFactId } from "@johnmorrisdotca/wakusei-planets/fact-sheets";
 *
 * const id: MinorFactId = MINOR_FACT_IDS[0];
 * console.log(id);
 * ```
 */
export type MinorFactId = (typeof MINOR_FACT_IDS)[number];

/**
 * The orbit a card can print for a dwarf planet besides Pluto, or for a minor body: the osculating ellipse the package already stores, not a new fit.
 *
 * `aAu` is the semi-major axis and `perihelionAu` the closest the ellipse comes to the Sun, both in astronomical units. `periodDays` is the sidereal period, 360 degrees divided by the mean motion in degrees a day.
 * `epochMs` is the epoch of those elements, in milliseconds since 1970. Pluto is not here: its fact sheet carries the year, and its place is the fitted table, not one ellipse. Discovery is `discoveryOf` in `/discovery`.
 *
 * @example
 * ```ts
 * import { minorFact, type MinorFact } from "@johnmorrisdotca/wakusei-planets/fact-sheets";
 *
 * const vesta: MinorFact = minorFact("vesta");
 * console.log(vesta.aAu, vesta.periodDays);
 * ```
 */
export interface MinorFact {
  id: MinorFactId;
  name: { en: string; ja: string; fr: string };
  kind: "dwarf-planet" | "asteroid" | "centaur" | "comet";
  aAu: number;
  perihelionAu: number;
  periodDays: number;
  epochMs: number;
}

/**
 * The orbit fact for a dwarf planet besides Pluto, or for a minor body the package draws.
 *
 * @param id - One of {@link MINOR_FACT_IDS} (`ceres`, `vesta`, `halley`).
 * @returns The fact (a new object each call).
 * @throws {RangeError} For an id that has none, naming it. Pluto's sheet is `factSheet("pluto")`.
 *
 * @example
 * ```ts
 * import { minorFact } from "@johnmorrisdotca/wakusei-planets/fact-sheets";
 *
 * const halley = minorFact("halley");
 * console.log(halley.perihelionAu < 1, halley.kind);
 * ```
 */
export function minorFact(id: MinorFactId): MinorFact {
  if (!(MINOR_FACT_IDS as readonly string[]).includes(id)) throw new RangeError(`There is no orbit fact for "${String(id)}"; there are orbit facts for ${MINOR_FACT_IDS.join(", ")}.`);
  const elements = (DWARF_IDS as readonly string[]).includes(id) ? DWARF_ELEMENTS[id as (typeof DWARF_IDS)[number]] : MINOR_ELEMENTS[id as (typeof MINOR_IDS)[number]];
  const facts = BODIES[id];
  const kind = facts.kind;
  if (kind !== "dwarf-planet" && kind !== "asteroid" && kind !== "centaur" && kind !== "comet") throw new RangeError(`"${id}" is not a dwarf planet or a minor body.`);
  return {
    id,
    name: { en: facts.name.en, ja: facts.name.ja, fr: facts.name.fr },
    kind,
    aAu: elements.a,
    perihelionAu: elements.a * (1 - elements.e),
    periodDays: 360 / elements.n,
    epochMs: elements.epoch,
  };
}

/**
 * A fact-sheet body or one of the drawn moons. Some moons have an orbital period without a surface gravity estimate.
 *
 * @example
 * ```ts
 * import { weightOn, type WorldId } from "@johnmorrisdotca/wakusei-planets/fact-sheets";
 *
 * const id: WorldId = "moon";
 * console.log(weightOn(id, 40) < 40);
 * ```
 */
export type WorldId = FactSheetId | MoonId;

/**
 * An Earth scale's equivalent reading on another world, in kilograms. The Sun, planets, Pluto and Moon use the gravity in `/body-physics`. For other moons the estimate is GM divided by the square of the radius in the journey facts.
 *
 * @param id - A fact-sheet body or drawn moon with a gravity estimate.
 * @param kilograms - A weight on Earth, zero or more.
 * @returns The weight on that world.
 * @throws {RangeError} For a body without a gravity estimate, or a weight that is not a finite number of zero or more.
 * @example
 * ```ts
 * import { weightOn } from "@johnmorrisdotca/wakusei-planets/fact-sheets";
 *
 * console.log(weightOn("mars", 40) < 40, weightOn("moon", 40) < weightOn("mars", 40));
 * ```
 */
export function weightOn(id: WorldId, kilograms: number): number {
  if (!(kilograms >= 0) || !Number.isFinite(kilograms)) throw new RangeError(`kilograms must be a finite number of zero or more, got ${String(kilograms)}`);
  const earth = GRAVITY_MS2.earth;
  return kilograms * gravityOf(id) / earth;
}

/**
 * An age in that world's years, and the next birthday there. A planet's year is its sidereal year. Each moon uses its mean sidereal period about its host. The Sun has no year.
 *
 * @param id - A fact-sheet body or drawn moon.
 * @param born - The birthday, a `Date` or milliseconds.
 * @param on - The date to calculate the age for, a `Date` or milliseconds, not before `born`.
 * @returns The age in that world's years and the next whole year, or `null` for the Sun.
 * @throws {RangeError} For an unknown id, or an `on` before `born`.
 * @example
 * ```ts
 * import { worldAge } from "@johnmorrisdotca/wakusei-planets/fact-sheets";
 *
 * const age = worldAge("mars", Date.UTC(2016, 0, 1), Date.UTC(2026, 0, 1));
 * console.log(age !== null && age.years < 6, age?.nextBirthday instanceof Date);
 * ```
 */
export function worldAge(id: WorldId, born: When, on: When): { years: number; nextBirthday: Date } | null {
  const yearDays = yearOf(id);
  const start = moment(born, "born");
  const at = moment(on, "on");
  if (yearDays === null) return null;
  if (at < start) throw new RangeError(`on must not be before born, got born ${new Date(start).toISOString()} and on ${new Date(at).toISOString()}`);
  const years = (at - start) / (yearDays * DAY_MS);
  const yearMs = yearDays * DAY_MS;
  const into = (at - start) % yearMs;
  const nextBirthday = new Date(into < 1 ? at : at + (yearMs - into));
  return { years, nextBirthday };
}

function gravityOf(id: WorldId): number {
  if (id === "moon") return MOON_GRAVITY;
  if (Object.hasOwn(GRAVITY_MS2, id)) return GRAVITY_MS2[id as FactSheetId];
  if (Object.hasOwn(BODIES, id) && BODIES[id].kind === "moon") {
    const { gmKm3s2, radiusKm } = journeyStop(id);
    if (gmKm3s2 !== null) return 1000 * gmKm3s2 / radiusKm ** 2;
  }
  throw new RangeError(`There is no surface gravity estimate for "${String(id)}".`);
}

function yearOf(id: WorldId): number | null {
  if (id === "moon") return MOON_YEAR_DAYS;
  if (id === "sun") return null;
  if (Object.hasOwn(YEAR_DAYS, id)) return YEAR_DAYS[id as Exclude<FactSheetId, "sun">];
  if (Object.hasOwn(ORBITS, id)) return 360 / Math.abs(ORBITS[id]!.sid);
  throw new RangeError(`There is no world called "${String(id)}".`);
}
