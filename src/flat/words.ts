// The flat map's own words, in English, Japanese and French. The names of the bodies, the orbiters and the places come from the package's own tables (`BODIES`, `ORBITER_FACTS`, each place's `name`), not from here.
// The keys that chikyu-earth's flat map also has (`map`, `controls`, `myPlace`, `footprint`, `groundTrack`, `zoomIn`, `zoomOut`, `all`, `help`, `lookGroup`, `lookMap`, `lookPhoto`, `key`, `keyShow`, `keyHide`, `keyMarks`) say the same thing in the same words, so a page that swaps one map for the other keeps its wording.

/**
 * The three languages the flat map's words come in.
 *
 * @example
 * ```ts
 * import { FLAT_WORDS, type FlatLang } from "@johnmorrisdotca/wakusei-planets/flat";
 *
 * const lang: FlatLang = "ja";
 * console.log(FLAT_WORDS[lang].zoomIn);
 * ```
 */
export type FlatLang = "en" | "ja" | "fr";

/**
 * The words the flat map writes, one table for each language: `{body}`, `{name}`, `{altitude}` and the like are filled in. The Japanese is standard, polite Japanese and the French is Canadian French.
 *
 * @example
 * ```ts
 * import { FLAT_WORDS } from "@johnmorrisdotca/wakusei-planets/flat";
 *
 * console.log(FLAT_WORDS.en.footprint, FLAT_WORDS.ja.footprint);
 * ```
 */
export const FLAT_WORDS: Readonly<Record<FlatLang, Readonly<Record<string, string>>>> = {
  en: {
    map: "Flat map of {body}",
    controls: "Map controls",
    myPlace: "My place",
    centreHome: "Centre the map on my place",
    centreOn: "Centre the map on {where}",
    nearSide: "Near side",
    farSide: "Far side",
    primeMeridian: "Prime meridian",
    layersFilter: "What to show",
    orbiters: "Orbiters",
    landing: "Landing and rover sites",
    crash: "Crash and impact sites",
    planned: "Planned landings",
    feature: "Named features",
    footprint: "Footprint",
    groundTrack: "Ground track",
    zoomIn: "Zoom in",
    zoomOut: "Zoom out",
    all: "All",
    kind_crewed: "crewed landing",
    kind_landing: "landing",
    kind_rover: "rover",
    kind_crash: "crash",
    kind_impact: "impact",
    kind_entry: "entry",
    kind_planned: "planned landing",
    kind_feature: "named feature",
    kind_hardware: "hardware",
    kind_orbiter: "orbiter",
    status_tracked: "path fitted to tracking",
    status_predicted: "path extrapolated from tracking",
    status_modelled: "mean orbit only, position approximate",
    status_none: "no public path",
    announceOrbiter: "{name}, orbiting {body}, {altitude} km up{note}",
    announcePlace: "{name}, {kind} on {body}, {lat}, {lon}",
    approximate: ", position approximate",
    mapMissing: "The map picture could not be loaded. The marks are still in place.",
    nothing: "Nothing to show.",
    help: "Arrow keys move from one orbiter or mark to the next, Enter chooses it, plus and minus zoom.",
    shown: "{orbiters} orbiters and {places} places shown",
    oppositeMeridian: "Opposite side",
    lookGroup: "Look of the map",
    lookMap: "Map",
    lookPhoto: "Photo",
    key: "Key",
    keyShow: "Show the key to the map",
    keyHide: "Hide the key to the map",
    keyMarks: "What the marks on the map are",
    keySun: "The Sun is overhead",
    keyNight: "The night side, darker",
    keySunrise: "Sunrise or sunset line: the Sun is on the horizon",
    keyHome: "My place",
    keyOrbiter: "An orbiter",
    keyOrbiterApprox: "An orbiter whose position is approximate",
    keyRing: "What you chose",
    keyFootprint: "Footprint: the area that can see the orbiter",
    keyTrack: "Ground track: dashed behind the orbiter, solid ahead",
    creditShort: "{body}: {who}",
    creditWide: "{body}: {who} ({licence})",
    announceMark: "{name}, {lat}, {lon}",
    kind_mark: "mark",
    moons: "Moons",
    keyMoon: "A moon, over the place on the ground it is straight above",
    keyMoonTrack: "A moon's track over the ground: dashed behind it, solid ahead",
    announceMoon: "{name}, a moon of {body}, straight above {lat}, {lon}, {km} km from the centre",
  },
  ja: {
    map: "{body}の平面地図",
    controls: "地図の操作",
    myPlace: "自分の場所",
    centreHome: "地図の中心を自分の場所にする",
    centreOn: "地図の中心を{where}にする",
    nearSide: "表側",
    farSide: "裏側",
    primeMeridian: "本初子午線",
    layersFilter: "表示するもの",
    orbiters: "周回機",
    landing: "着陸地点と探査車の地点",
    crash: "墜落・衝突地点",
    planned: "着陸予定地点",
    feature: "地形の名前",
    footprint: "可視範囲",
    groundTrack: "地上軌跡",
    zoomIn: "拡大",
    zoomOut: "縮小",
    all: "すべて",
    kind_crewed: "有人着陸",
    kind_landing: "着陸",
    kind_rover: "探査車",
    kind_crash: "墜落",
    kind_impact: "衝突",
    kind_entry: "大気圏突入",
    kind_planned: "着陸予定",
    kind_feature: "地形",
    kind_hardware: "機器・部品",
    kind_orbiter: "周回機",
    status_tracked: "追跡データに合わせた軌道",
    status_predicted: "追跡データから延長した軌道",
    status_modelled: "平均軌道のみ、位置はおおよそ",
    status_none: "公開された軌道データなし",
    announceOrbiter: "{name}、{body}の周回機、高度 {altitude} km{note}",
    announcePlace: "{name}、{body}の{kind}、{lat}、{lon}",
    approximate: "、位置はおおよそ",
    mapMissing: "地図の画像を読み込めませんでした。印はそのまま表示します。",
    nothing: "表示するものがありません。",
    help: "矢印キーで次の周回機や印へ移り、Enter キーで選びます。プラスとマイナスのキーで拡大・縮小します。",
    shown: "周回機{orbiters}機と地点{places}か所を表示中",
    oppositeMeridian: "反対側",
    lookGroup: "地図の見た目",
    lookMap: "地図",
    lookPhoto: "写真",
    key: "凡例",
    keyShow: "地図の凡例を表示する",
    keyHide: "地図の凡例を閉じる",
    keyMarks: "地図の印が表すもの",
    keySun: "太陽が真上にある場所",
    keyNight: "夜の側：暗くなっています",
    keySunrise: "日の出・日の入りの線：太陽が地平線にあるところ",
    keyHome: "自分の場所",
    keyOrbiter: "周回機",
    keyOrbiterApprox: "位置がおおよその周回機",
    keyRing: "選んだもの",
    keyFootprint: "可視範囲：その周回機が見える範囲",
    keyTrack: "地上軌跡：周回機の後ろは点線、前は実線",
    creditShort: "{body}：{who}",
    creditWide: "{body}：{who}（{licence}）",
    announceMark: "{name}、{lat}、{lon}",
    kind_mark: "印",
    moons: "衛星",
    keyMoon: "衛星：その真下にある地表の場所に描きます",
    keyMoonTrack: "衛星の地上軌跡：後ろは点線、前は実線",
    announceMoon: "{name}、{body}の衛星、真下は{lat}、{lon}、中心から {km} km",
  },
  fr: {
    map: "Carte plane : {body}",
    controls: "Commandes de la carte",
    myPlace: "Mon emplacement",
    centreHome: "Centrer la carte sur mon emplacement",
    centreOn: "Centrer la carte : {where}",
    nearSide: "Face visible",
    farSide: "Face cachée",
    primeMeridian: "Méridien d'origine",
    layersFilter: "Éléments à afficher",
    orbiters: "Orbiteurs",
    landing: "Sites d'atterrissage et d'astromobiles",
    crash: "Sites d'écrasement et d'impact",
    planned: "Atterrissages prévus",
    feature: "Formations nommées",
    footprint: "Zone de visibilité",
    groundTrack: "Trace au sol",
    zoomIn: "Zoom avant",
    zoomOut: "Zoom arrière",
    all: "Tout",
    kind_crewed: "atterrissage habité",
    kind_landing: "atterrissage",
    kind_rover: "astromobile",
    kind_crash: "écrasement",
    kind_impact: "impact",
    kind_entry: "entrée atmosphérique",
    kind_planned: "atterrissage prévu",
    kind_feature: "formation nommée",
    kind_hardware: "équipement",
    kind_orbiter: "orbiteur",
    status_tracked: "trajectoire ajustée d'après le suivi",
    status_predicted: "trajectoire prolongée à partir du suivi",
    status_modelled: "orbite moyenne seulement, position approximative",
    status_none: "aucune trajectoire publique",
    announceOrbiter: "{name}, en orbite : {body}, à {altitude} km d'altitude{note}",
    announcePlace: "{name}, {kind}, {body}, {lat}, {lon}",
    approximate: ", position approximative",
    mapMissing: "L'image de la carte n'a pas pu être chargée. Les repères sont toujours en place.",
    nothing: "Rien à afficher.",
    help: "Les touches fléchées passent d'un orbiteur ou d'un repère au suivant, Entrée le sélectionne, plus et moins zooment.",
    shown: "Orbiteurs affichés : {orbiters}; lieux affichés : {places}",
    oppositeMeridian: "Côté opposé",
    lookGroup: "Apparence de la carte",
    lookMap: "Carte",
    lookPhoto: "Photo",
    key: "Légende",
    keyShow: "Afficher la légende de la carte",
    keyHide: "Masquer la légende de la carte",
    keyMarks: "Ce que représentent les repères de la carte",
    keySun: "Le Soleil est au zénith",
    keyNight: "Le côté nuit, plus sombre",
    keySunrise: "Ligne du lever ou du coucher du Soleil : le Soleil est à l'horizon",
    keyHome: "Mon emplacement",
    keyOrbiter: "Un orbiteur",
    keyOrbiterApprox: "Un orbiteur dont la position est approximative",
    keyRing: "Ce que vous avez choisi",
    keyFootprint: "Zone de visibilité : la région d'où l'on voit l'orbiteur",
    keyTrack: "Trace au sol : en pointillés derrière l'orbiteur, en trait plein devant",
    creditShort: "{body} : {who}",
    creditWide: "{body} : {who} ({licence})",
    announceMark: "{name}, {lat}, {lon}",
    kind_mark: "repère",
    moons: "Lunes",
    keyMoon: "Une lune, placée à la verticale du point du sol situé juste en dessous d'elle",
    keyMoonTrack: "La trace d'une lune au-dessus du sol : en pointillés derrière elle, en trait plein devant",
    announceMoon: "{name}, lune, {body}, juste au-dessus de {lat}, {lon}, à {km} km du centre",
  },
};

/**
 * Returns a message with its `{name}` placeholders filled in. A key missing in the language falls back to English, and a key missing from both is returned unchanged.
 *
 * @param lang - `en`, `ja` or `fr`.
 * @param key - A key of `FLAT_WORDS`.
 * @param values - The values for the `{...}` placeholders.
 * @returns The sentence.
 *
 * @example
 * ```ts
 * import { say } from "@johnmorrisdotca/wakusei-planets/flat";
 *
 * console.log(say("en", "map", { body: "Mars" }), "|", say("ja", "map", { body: "火星" }), "|", say("fr", "map", { body: "Mars" }));
 * ```
 */
export const say = (lang: FlatLang, key: string, values: Record<string, string | number> = {}): string =>
  (FLAT_WORDS[lang][key] ?? FLAT_WORDS.en[key] ?? key).replace(/\{(\w+)\}/g, (all, name: string) => String(values[name] ?? all));

/**
 * A latitude or longitude with its hemisphere, in the language's way: `3.01° S` and `23.47° E`, `南緯3.01°` and `東経23.47°`, or `3,01° S` and `23,47° E` (west is `O`, for ouest, in French).
 *
 * @param lang - `en`, `ja` or `fr`.
 * @param axis - `lat` or `lon`.
 * @param degrees - Degrees, north and east positive.
 * @returns The text.
 *
 * @example
 * ```ts
 * import { coordinateText } from "@johnmorrisdotca/wakusei-planets/flat";
 *
 * console.log(coordinateText("en", "lat", -3.01), "|", coordinateText("ja", "lon", 23.47), "|", coordinateText("fr", "lon", -12.5));
 * ```
 */
export function coordinateText(lang: FlatLang, axis: "lat" | "lon", degrees: number): string {
  const value = Math.abs(degrees).toFixed(2);
  if (lang === "ja") return `${axis === "lat" ? (degrees < 0 ? "南緯" : "北緯") : degrees < 0 ? "西経" : "東経"}${value}°`;
  if (lang === "fr") return `${value.replace(".", ",")}° ${axis === "lat" ? (degrees < 0 ? "S" : "N") : degrees < 0 ? "O" : "E"}`;
  return `${value}° ${axis === "lat" ? (degrees < 0 ? "S" : "N") : degrees < 0 ? "W" : "E"}`;
}

/**
 * A latitude or longitude as a short label for the map's grid: `30°N` and `60°W`, `北緯30°` and `西経60°`, or `30°N` and `60°O` in French; `0°` for the equator and the prime meridian, and `180°` for the opposite meridian.
 *
 * @param lang - `en`, `ja` or `fr`.
 * @param axis - `lat` or `lon`.
 * @param degrees - Degrees, north and east positive.
 * @returns The label.
 *
 * @example
 * ```ts
 * import { gridText } from "@johnmorrisdotca/wakusei-planets/flat";
 *
 * console.log(gridText("en", "lat", 30), gridText("en", "lon", -60), gridText("ja", "lat", -30), gridText("fr", "lon", -60), gridText("en", "lon", 0));
 * ```
 */
export function gridText(lang: FlatLang, axis: "lat" | "lon", degrees: number): string {
  const value = Math.abs(Math.round(degrees));
  if (value === 0 || (axis === "lon" && value === 180)) return `${value}°`;
  if (lang === "ja") return `${axis === "lat" ? (degrees < 0 ? "南緯" : "北緯") : degrees < 0 ? "西経" : "東経"}${value}°`;
  if (lang === "fr") return `${value}°${axis === "lat" ? (degrees < 0 ? "S" : "N") : degrees < 0 ? "O" : "E"}`;
  return `${value}°${axis === "lat" ? (degrees < 0 ? "S" : "N") : degrees < 0 ? "W" : "E"}`;
}
