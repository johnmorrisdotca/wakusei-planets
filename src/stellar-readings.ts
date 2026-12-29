import { rowsForInterior } from "./interior-profile.ts";
import type { StellarExample } from "./stellar-interiors.ts";

type Language = "en" | "ja" | "fr";

const solarTemperatures = [
  { en: "Base about 2 million K", ja: "底部は約200万 K", fr: "Environ 2 millions K à la base" },
  { en: "About 2–7 million K", ja: "約200万〜700万 K", fr: "Environ 2 à 7 millions K" },
  { en: "Centre about 15 million K", ja: "中心は約1500万 K", fr: "Environ 15 millions K au centre" },
];

export function stellarReadings(example: StellarExample, lang: Language) {
  if (example.interior.body === "sun") return solarTemperatures.map((row) => ({ temperature: row[lang], below: undefined }));
  const ranges = example.layerTemperaturesK;
  const format = (n: number) => n.toLocaleString(lang, { maximumSignificantDigits: 3 });
  return rowsForInterior(example.interior, lang).map(({ depth }, index) => {
    const range = ranges?.[example.interior.layers.length - index - 1];
    const temperature = range === undefined ? undefined : `${format(range[0])}–${format(range[1])} K`;
    const below = lang === "ja" ? `（深さ ${depth}）` : lang === "fr" ? `(profondeur ${depth})` : `(depth ${depth})`;
    return { below, temperature };
  });
}

const photosphereKm = 400;
const chromosphereKm = 2000;
const topKm = photosphereKm + chromosphereKm;
const atmosphere = [
  { id: "photosphere", colour: "#ffe68c", km: photosphereKm, en: "Photosphere", ja: "光球", fr: "Photosphère", temperature: "4,400–6,600 K" },
  { id: "chromosphere", colour: "#e76355", km: chromosphereKm, en: "Chromosphere", ja: "彩層", fr: "Chromosphère", temperature: "≈ 6,300–20,300 K" },
  { id: "corona", colour: "#9ebee8", km: undefined, en: "Corona", ja: "コロナ", fr: "Couronne", temperature: "≈ 1,000,000 K" },
];

export function solarAtmosphere(surface: HTMLElement, lang: Language): void {
  const label = document.createElement("b");
  label.textContent = lang === "ja" ? "太陽の大気（拡大図）・光球の底からの高さ" : lang === "fr" ? "Atmosphère agrandie • hauteur au-dessus de la base de la photosphère" : "Atmosphere enlarged • height from the base of the photosphere";
  const strip = document.createElement("div");
  strip.dataset.atmosphere = "";
  strip.setAttribute("aria-hidden", "true");
  surface.append(label, strip);
  let start = 0;
  for (const layer of atmosphere) {
    const segment = document.createElement("span");
    segment.dataset.band = layer.id;
    segment.style.background = layer.km === undefined ? `linear-gradient(to right, ${layer.colour}, transparent)` : layer.colour;
    // The fade needs room on the page even though the corona has no fixed outer edge.
    segment.style.flexGrow = String(layer.km ?? topKm / 4);
    strip.append(segment);
    const row = document.createElement("div");
    row.dataset.atmosphereLayer = layer.id;
    const name = document.createElement("b");
    name.textContent = layer[lang];
    const end = start + (layer.km ?? 0);
    const height = layer.km === undefined ? `>${topKm.toLocaleString(lang)}` : `≈ ${start}–${end.toLocaleString(lang)}`;
    const swatch = document.createElement("span");
    swatch.dataset.swatch = "";
    swatch.style.background = layer.colour;
    row.append(swatch, " ", name, ` ${height} km · ${layer.temperature}`);
    surface.append(row);
    start = end;
  }
  const caption = document.createElement("div");
  caption.textContent = lang === "ja" ? "コロナはさらに外まで広がります。薄い遷移層は省略しました。" : lang === "fr" ? "La couronne s'étend au-delà du dessin. La fine zone de transition est omise." : "The corona extends beyond the strip. The thin transition region is omitted.";
  surface.append(caption);
  for (const [name, href] of [
    ["NASA", "https://solarscience.msfc.nasa.gov/interior.shtml"],
    [atmosphere[0]![lang], "https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html"],
    [atmosphere[1]![lang], "https://solarscience.msfc.nasa.gov/chromos.shtml"],
    [atmosphere[2]![lang], "https://solarscience.msfc.nasa.gov/corona.shtml"],
    ["OpenStax", "https://openstax.org/books/astronomy-2e/pages/15-1-the-structure-and-composition-of-the-sun"],
  ] as const) {
    const link = document.createElement("a");
    link.href = href;
    link.target = "_blank";
    link.rel = "noopener";
    link.textContent = name;
    surface.append(link, " ");
  }
}
