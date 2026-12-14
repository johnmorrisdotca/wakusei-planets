// Which body's surface picture comes from which source, written from the rows of NOTICE.md (the "Surface pictures" table). Pure: no DOM, no three.js.
// A page that shows a body names only that body's row. The English credit is the table's credit column, unchanged; the Japanese and the French say the same fact.
import { BODIES, type BodyId } from "./facts.ts";

/**
 * One body's surface picture: who made the map, the licence named in `NOTICE.md`, and, for a CC BY 4.0 map, what this package changed.
 *
 * @example
 * ```ts
 * import { PICTURE_CREDITS, type PictureCredit } from "@johnmorrisdotca/wakusei-planets";
 *
 * const jupiter: PictureCredit = PICTURE_CREDITS.find((row) => row.id === "jupiter")!;
 * console.log(jupiter.licence);
 * ```
 */
export interface PictureCredit {
  /** The body, as `BODY_IDS` names it. */
  readonly id: BodyId;
  /** The licence of that body's map in `NOTICE.md`: `CC BY 4.0` or `Public domain`. */
  readonly licence: "CC BY 4.0" | "Public domain";
  /** The credit column of `NOTICE.md` for this picture, in English, and the same fact in Japanese and French. */
  readonly credit: { readonly en: string; readonly ja: string; readonly fr: string };
  /** What this package changed, from the table's "What was done" column. Present for a CC BY 4.0 map, which asks that changes be named, and for Pluto, whose south was not photographed and whose far side was seen only at low resolution. */
  readonly changes?: { readonly en: string; readonly ja: string; readonly fr: string };
  /** Another picture drawn with the body (Saturn's rings), with its own credit and licence. */
  readonly also?: { readonly en: string; readonly ja: string; readonly fr: string };
}

const cc = (
  id: BodyId,
  en: string,
  ja: string,
  fr: string,
  changesEn: string,
  changesJa: string,
  changesFr: string,
  also?: { en: string; ja: string; fr: string },
): PictureCredit => ({
  id,
  licence: "CC BY 4.0",
  credit: { en, ja, fr },
  changes: { en: changesEn, ja: changesJa, fr: changesFr },
  ...(also === undefined ? {} : { also: { en: also.en, ja: also.ja, fr: also.fr } }),
});

const pd = (id: BodyId, en: string, ja: string, fr: string): PictureCredit => ({ id, licence: "Public domain", credit: { en, ja, fr } });

/**
 * The surface picture of every body that has one, in the order of the table in `NOTICE.md`. A body with no row is drawn from numbers and has no picture to credit.
 * The English of a CC BY 4.0 row is that table's credit column. Jupiter and Uranus keep the authors' own attribution sentences, including the spelling of the name.
 *
 * @example
 * ```ts
 * import { PICTURE_CREDITS } from "@johnmorrisdotca/wakusei-planets";
 *
 * console.log(PICTURE_CREDITS.filter((row) => row.licence === "CC BY 4.0").map((row) => row.id).join(","));
 * ```
 */
export const PICTURE_CREDITS: readonly PictureCredit[] = [
  cc(
    "mercury",
    "Shady Tex and Solar System Scope",
    "Shady TexとSolar System Scope",
    "Shady Tex et Solar System Scope",
    "Natural grey, resized to 512, 1024 and 2048. The normal map is not used.",
    "自然な灰色にし、512、1024、2048に縮小しました。法線マップは使っていません。",
    "Teinte grise naturelle, redimensionnée à 512, 1024 et 2048. La carte des normales n'est pas utilisée.",
  ),
  pd("venus", "NASA / Jet Propulsion Laboratory, Magellan radar", "NASA / Jet Propulsion Laboratory（マゼランのレーダー画像）", "NASA / Jet Propulsion Laboratory, radar de Magellan"),
  pd("mars", "NASA / Jet Propulsion Lab / USGS", "NASA / Jet Propulsion Lab / USGS", "NASA / Jet Propulsion Lab / USGS"),
  cc(
    "jupiter",
    'This work is based on "Jupiter" (https://sketchfab.com/3d-models/jupiter-6380860bdb4247b98b30643615c3afab) by Nestaeric (https://sketchfab.com/Nestaeric) licensed under CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/)',
    "Nestaeric（https://sketchfab.com/Nestaeric）による「Jupiter」（https://sketchfab.com/3d-models/jupiter-6380860bdb4247b98b30643615c3afab）をもとにしています。ライセンスは CC-BY-4.0（http://creativecommons.org/licenses/by/4.0/）です",
    "Cette œuvre est basée sur «\u00a0Jupiter\u00a0» (https://sketchfab.com/3d-models/jupiter-6380860bdb4247b98b30643615c3afab) de Nestaeric (https://sketchfab.com/Nestaeric), sous licence CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/)",
    "The band half of the texture, with the Great Red Spot and turbulent detail, resized to 512, 1024 and 2048.",
    "大赤斑と細かい乱れのある帯の半分を使い、512、1024、2048に縮小しました。",
    "La moitié de la texture qui porte les bandes, avec la Grande Tache rouge et les détails turbulents, redimensionnée à 512, 1024 et 2048.",
  ),
  cc(
    "saturn",
    "Solar System Scope; pole caps by Nestaeric",
    "Solar System Scope。極の冠はNestaeric",
    "Solar System Scope; calottes polaires de Nestaeric",
    "The bands are Solar System Scope's map. The last 20 degrees at each pole are reprojected from Nestaeric's caps, and the north cap has the hexagon.",
    "縞はSolar System Scopeの地図です。両極の端の20度はNestaericの冠を張り直し、北の冠には六角形があります。",
    "Les bandes viennent de la carte de Solar System Scope. Les 20 derniers degrés à chaque pôle sont reprojetés à partir des calottes de Nestaeric, et la calotte nord porte l'hexagone.",
    {
      en: "Rings: NASA / JPL / Space Science Institute (public domain).",
      ja: "環：NASA / JPL / Space Science Institute（パブリックドメイン）。",
      fr: "Anneaux\u00a0: NASA / JPL / Space Science Institute (domaine public).",
    },
  ),
  cc(
    "uranus",
    'This work is based on "Uranus" (https://sketchfab.com/3d-models/uranus-0009a69dbace44608c0bd09af9ba20db) by NestaEric (https://sketchfab.com/Nestaeric) licensed under CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/)',
    "NestaEric（https://sketchfab.com/Nestaeric）による「Uranus」（https://sketchfab.com/3d-models/uranus-0009a69dbace44608c0bd09af9ba20db）をもとにしています。ライセンスは CC-BY-4.0（http://creativecommons.org/licenses/by/4.0/）です",
    "Cette œuvre est basée sur «\u00a0Uranus\u00a0» (https://sketchfab.com/3d-models/uranus-0009a69dbace44608c0bd09af9ba20db) de NestaEric (https://sketchfab.com/Nestaeric), sous licence CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/)",
    "The band half of the texture, which has a bright spot, resized to 512, 1024 and 2048.",
    "明るい斑のある帯の半分を使い、512、1024、2048に縮小しました。",
    "La moitié de la texture qui porte les bandes, avec une tache brillante, redimensionnée à 512, 1024 et 2048.",
  ),
  cc(
    "neptune",
    "Solar System Scope",
    "Solar System Scope",
    "Solar System Scope",
    "Equirectangular map, resized to 512, 1024 and 2048.",
    "正距円筒図法の地図を、512、1024、2048に縮小しました。",
    "Carte équirectangulaire, redimensionnée à 512, 1024 et 2048.",
  ),
  {
    ...pd(
      "pluto",
      "NASA / Johns Hopkins University Applied Physics Laboratory / Southwest Research Institute",
      "NASA / Johns Hopkins University Applied Physics Laboratory / Southwest Research Institute",
      "NASA / Johns Hopkins University Applied Physics Laboratory / Southwest Research Institute",
    ),
    changes: {
      en: "South of about 30 degrees S was not photographed by New Horizons, and the far side only at low resolution; those parts are painted with an image model to continue the photographed ground, keeping the far side's observed broad pattern, and are not observed in detail.",
      ja: "南緯約30度より南はニュー・ホライズンズが撮影しておらず、反対側も低い解像度でしか撮影されていません。それらの部分は、撮影された地面に続くように画像生成モデルで描いたもので、反対側の観測された大まかな模様を保っていますが、細部は観測されたものではありません。撮影された部分は NASA の画像で、パブリックドメインです。",
      fr: "New Horizons n'a pas photographié le sol au sud d'environ 30° S, et n'a vu la face cachée qu'à basse résolution; ces parties sont peintes à l'aide d'un modèle de génération d'images pour prolonger le sol photographié, en gardant le motif général observé de la face cachée, et ne sont pas observées en détail.",
    },
  },
  cc("sun", "Solar System Scope", "Solar System Scope", "Solar System Scope", "Equirectangular map, resized to 512, 1024 and 2048.", "正距円筒図法の地図を、512、1024、2048に縮小しました。", "Carte équirectangulaire, redimensionnée à 512, 1024 et 2048."),
  pd(
    "moon",
    "NASA's Scientific Visualization Studio (Ernie Wright, Noah Petro); Lunar Reconnaissance Orbiter Camera. Polar elevations from the LOLA Team (NASA/GSFC), via NASA PDS",
    "NASA Scientific Visualization Studio（Ernie Wright、Noah Petro）、Lunar Reconnaissance Orbiter Camera。極域の標高データは LOLA チーム（NASA/GSFC）が作成し、NASA PDS が公開",
    "Scientific Visualization Studio de la NASA (Ernie Wright, Noah Petro); Lunar Reconnaissance Orbiter Camera. Altitudes polaires de l'équipe LOLA (NASA/GSFC), via le NASA PDS",
  ),
  pd("io", "NASA / JPL / USGS Astrogeology, Voyager 1 and Galileo SSI", "NASA / JPL / USGS Astrogeology（ボイジャー1号とガリレオSSI）", "NASA / JPL / USGS Astrogeology, Voyager 1 et Galileo SSI"),
  pd("europa", "NASA / JPL / U.S. Geological Survey Astrogeology, Voyager and Galileo SSI", "NASA / JPL / U.S. Geological Survey Astrogeology（ボイジャーとガリレオSSI）", "NASA / JPL / U.S. Geological Survey Astrogeology, Voyager et Galileo SSI"),
  pd("ganymede", "NASA / JPL / USGS Astrogeology, Voyager 1 and 2 and Galileo SSI", "NASA / JPL / USGS Astrogeology（ボイジャー1号・2号とガリレオSSI）", "NASA / JPL / USGS Astrogeology, Voyager 1 et 2 et Galileo SSI"),
  pd("callisto", "NASA / JPL / USGS Astrogeology, Voyager 1 and 2 and Galileo SSI", "NASA / JPL / USGS Astrogeology（ボイジャー1号・2号とガリレオSSI）", "NASA / JPL / USGS Astrogeology, Voyager 1 et 2 et Galileo SSI"),
  pd("titan", "NASA / JPL-Caltech / Space Science Institute, Cassini ISS, via USGS Astrogeology", "NASA / JPL-Caltech / Space Science Institute、Cassini ISS（USGS Astrogeology経由）", "NASA / JPL-Caltech / Space Science Institute, Cassini ISS, via USGS Astrogeology"),
  pd("earth", "NASA Earth Observatory (Reto Stockli), Blue Marble", "NASA Earth Observatory（Reto Stockli）、Blue Marble", "NASA Earth Observatory (Reto Stockli), Blue Marble"),
  pd("rhea", "NASA/JPL-Caltech/Space Science Institute/Lunar and Planetary Institute", "NASA/JPL-Caltech/Space Science Institute/Lunar and Planetary Institute", "NASA/JPL-Caltech/Space Science Institute/Lunar and Planetary Institute"),
  pd("enceladus", "NASA/JPL-Caltech/Space Science Institute/Lunar and Planetary Institute", "NASA/JPL-Caltech/Space Science Institute/Lunar and Planetary Institute", "NASA/JPL-Caltech/Space Science Institute/Lunar and Planetary Institute"),
  pd("mimas", "NASA/JPL/Space Science Institute", "NASA/JPL/Space Science Institute", "NASA/JPL/Space Science Institute"),
  pd("ceres", "NASA / JPL-Caltech / UCLA / MPS / DLR / IDA, Dawn FC2 (Roatsch et al.)", "NASA / JPL-Caltech / UCLA / MPS / DLR / IDA、ドーンFC2（Roatschほか）", "NASA / JPL-Caltech / UCLA / MPS / DLR / IDA, Dawn FC2 (Roatsch et coll.)"),
  pd(
    "vesta",
    "NASA/JPL-Caltech/UCLA/MPS/DLR/IDA (as the file page gives it; hosted by the USGS Astrogeology Science Center's Gazetteer of Planetary Nomenclature)",
    "NASA/JPL-Caltech/UCLA/MPS/DLR/IDA（ファイルのページの表記。USGS Astrogeology Science CenterのGazetteer of Planetary Nomenclatureが公開）",
    "NASA/JPL-Caltech/UCLA/MPS/DLR/IDA (tel qu'indiqué sur la page du fichier; hébergé par le Gazetteer of Planetary Nomenclature de l'USGS Astrogeology Science Center)",
  ),
  pd(
    "phobos",
    "USGS Astrogeology Science Center, P. Stooke (DLR control), from Viking Orbiter images, NASA/JPL",
    "USGS Astrogeology Science Center、P. Stooke（DLRの制御点）、Viking Orbiterの画像（NASA/JPL）",
    "USGS Astrogeology Science Center, P. Stooke (points de contrôle du DLR), à partir d'images de Viking Orbiter, NASA/JPL",
  ),
  pd(
    "deimos",
    "USGS Astrogeology Science Center, P. Stooke, from Viking Orbiter images, NASA/JPL",
    "USGS Astrogeology Science Center、P. Stooke、Viking Orbiterの画像（NASA/JPL）",
    "USGS Astrogeology Science Center, P. Stooke, à partir d'images de Viking Orbiter, NASA/JPL",
  ),
  pd(
    "phoebe",
    "NASA/JPL/Space Science Institute, Cassini ISS mosaic (DLR and the Cassini ISS team, 2006)",
    "NASA/JPL/Space Science Institute、Cassini ISSのモザイク（DLRとCassini ISSチーム、2006年）",
    "NASA/JPL/Space Science Institute, mosaïque de Cassini ISS (DLR et l'équipe de Cassini ISS, 2006)",
  ),
  pd("tethys", "NASA/JPL-Caltech/Space Science Institute/Lunar and Planetary Institute", "NASA/JPL-Caltech/Space Science Institute/Lunar and Planetary Institute", "NASA/JPL-Caltech/Space Science Institute/Lunar and Planetary Institute"),
  pd("dione", "NASA/JPL-Caltech/Space Science Institute/Lunar and Planetary Institute", "NASA/JPL-Caltech/Space Science Institute/Lunar and Planetary Institute", "NASA/JPL-Caltech/Space Science Institute/Lunar and Planetary Institute"),
  pd("iapetus", "NASA/JPL-Caltech/Space Science Institute/Lunar and Planetary Institute", "NASA/JPL-Caltech/Space Science Institute/Lunar and Planetary Institute", "NASA/JPL-Caltech/Space Science Institute/Lunar and Planetary Institute"),
  pd("ariel", "NASA / JPL / USGS Astrogeology, Voyager 2 mosaic (Tammy Becker)", "NASA / JPL / USGS Astrogeology（ボイジャー2号モザイク、Tammy Becker）", "NASA / JPL / USGS Astrogeology, mosaïque de Voyager 2 (Tammy Becker)"),
  pd("miranda", "NASA / JPL / USGS Astrogeology, Voyager 2 mosaic (Tammy Becker)", "NASA / JPL / USGS Astrogeology（ボイジャー2号モザイク、Tammy Becker）", "NASA / JPL / USGS Astrogeology, mosaïque de Voyager 2 (Tammy Becker)"),
  pd("umbriel", "NASA / JPL / USGS Astrogeology, Voyager 2 mosaic (Tammy Becker)", "NASA / JPL / USGS Astrogeology（ボイジャー2号モザイク、Tammy Becker）", "NASA / JPL / USGS Astrogeology, mosaïque de Voyager 2 (Tammy Becker)"),
  pd("titania", "NASA / JPL / USGS Astrogeology, Voyager 2 mosaic (Tammy Becker)", "NASA / JPL / USGS Astrogeology（ボイジャー2号モザイク、Tammy Becker）", "NASA / JPL / USGS Astrogeology, mosaïque de Voyager 2 (Tammy Becker)"),
  pd("oberon", "NASA / JPL / USGS Astrogeology, Voyager 2 mosaic (Tammy Becker)", "NASA / JPL / USGS Astrogeology（ボイジャー2号モザイク、Tammy Becker）", "NASA / JPL / USGS Astrogeology, mosaïque de Voyager 2 (Tammy Becker)"),
  pd("triton", "NASA / JPL-Caltech / Lunar & Planetary Institute, Paul Schenk, from Voyager 2", "NASA / JPL-Caltech / Lunar & Planetary Institute、Paul Schenk（ボイジャー2号）", "NASA / JPL-Caltech / Lunar & Planetary Institute, Paul Schenk, d'après Voyager 2"),
  pd("charon", "NASA / JHUAPL / SwRI / USGS Astrogeology, New Horizons LORRI and MVIC", "NASA / JHUAPL / SwRI / USGS Astrogeology（ニュー・ホライズンズのLORRIとMVIC）", "NASA / JHUAPL / SwRI / USGS Astrogeology, New Horizons LORRI et MVIC"),
];

const BY_ID = new Map(PICTURE_CREDITS.map((row) => [row.id, row]));

/**
 * The credit for Mercury's finer map tiles. Their detail is a public-domain map, and their colour is the 2048 picture, which is CC BY 4.0, so the tiles carry that credit too.
 * The words are the Mercury row of `NOTICE.md`'s "Finer map tiles" table.
 *
 * @param lang - `en`, `ja` or `fr`.
 * @returns The one sentence.
 *
 * @example
 * ```ts
 * import { mercuryTilesCredit } from "@johnmorrisdotca/wakusei-planets";
 *
 * console.log(mercuryTilesCredit("en").includes("CC BY 4.0"));
 * ```
 */
export function mercuryTilesCredit(lang: "en" | "ja" | "fr"): string {
  return lang === "ja"
    ? "水星の細かい地図のタイルの色は、2048の絵（Solar System Scopeの地図、CC BY 4.0）の色です。タイルもその出典を持ちます。"
    : lang === "fr"
      ? "La couleur des tuiles de carte plus détaillées de Mercure est celle de l'image 2048 (carte de Solar System Scope, CC BY 4.0); ces tuiles portent donc aussi cette mention."
      : "The colour of Mercury's finer map tiles is the 2048 picture's (Solar System Scope's map, CC BY 4.0), so these tiles carry that credit too.";
}

const phrase = (row: PictureCredit, lang: "en" | "ja" | "fr"): string => {
  const name = BODIES[row.id].name[lang];
  if (lang === "ja") {
    const licence = row.licence === "CC BY 4.0" ? "CC BY 4.0" : "パブリックドメイン";
    const changes = row.changes === undefined ? "" : `変更：${row.changes.ja}`;
    const also = row.also === undefined ? "" : row.also.ja;
    return `${name}：${row.credit.ja}（${licence}）。${changes}${also}`;
  }
  if (lang === "fr") {
    const licence = row.licence === "CC BY 4.0" ? "CC BY 4.0" : "domaine public";
    const changes = row.changes === undefined ? "" : ` Modifications apportées\u00a0: ${row.changes.fr}`;
    const also = row.also === undefined ? "" : ` ${row.also.fr}`;
    return `${name}\u00a0: ${row.credit.fr} (${licence}).${changes}${also}`;
  }
  const licence = row.licence === "CC BY 4.0" ? "CC BY 4.0" : "public domain";
  const changes = row.changes === undefined ? "" : ` Changes made: ${row.changes.en}`;
  const also = row.also === undefined ? "" : ` ${row.also.en}`;
  return `${name}: ${row.credit.en} (${licence}).${changes}${also}`;
};

/**
 * The credit line for the surface pictures of the named bodies, in one language. A name is a body id in any case (`Jupiter`, `moon`). A body with no picture is left out.
 * Only the named bodies are credited: Jupiter names Nestaeric and CC BY 4.0, and the Moon and Mars, whose maps are public domain, name no CC BY 4.0 source.
 * An empty list, or a list of bodies with no pictures, is an empty string.
 *
 * @param bodies - The bodies a page is showing.
 * @param lang - `en`, `ja` or `fr`.
 * @returns The line, or `""` when none of the bodies has a picture.
 *
 * @example
 * ```ts
 * import { picturesCredit } from "@johnmorrisdotca/wakusei-planets";
 *
 * console.log(picturesCredit(["Jupiter"], "en").includes("Nestaeric"));
 * console.log(picturesCredit(["Moon", "Mars"], "en").includes("CC BY") === false);
 * ```
 */
export function picturesCredit(bodies: readonly string[], lang: "en" | "ja" | "fr"): string {
  const seen = new Set<string>();
  const rows: PictureCredit[] = [];
  for (const name of bodies) {
    const id = name.toLowerCase();
    if (seen.has(id)) continue;
    seen.add(id);
    const row = BY_ID.get(id as BodyId);
    if (row !== undefined) rows.push(row);
  }
  if (rows.length === 0) return "";
  const head = lang === "ja" ? "表面の地図：" : lang === "fr" ? "Cartes de surface\u00a0: " : "Surface pictures: ";
  return head + rows.map((row) => phrase(row, lang)).join(lang === "ja" ? "" : " ");
}
