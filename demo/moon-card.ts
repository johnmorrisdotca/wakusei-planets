import { constellationAt } from "@johnmorrisdotca/hoshi-stars/boundaries";
import "../src/bodies/moons-earth.ts";
import { surfacePoint } from "../src/pose.ts";
import { setThreeLoader, type WakuseiPortrait } from "../src/portrait/element.ts";
import { addBody, defaultPortrait, resolve, setItem, toScreen } from "../src/portrait/model.ts";
import { moonCardData, type MoonCardData } from "../src/sky.ts";
import { DEG } from "../src/vec.ts";
import { WORDS } from "./words.ts";

setThreeLoader(() => import("./three-subset.ts"));
const $ = <T extends Element = HTMLElement>(selector: string): T => document.querySelector<T>(selector)!;
const lang = (): "en" | "ja" => document.documentElement.lang === "ja" ? "ja" : "en";
const say = (key: string): string => WORDS[lang()][key] ?? key;
const date = $<HTMLInputElement>("#moon-date");
const lat = $<HTMLInputElement>("#moon-lat");
const lon = $<HTMLInputElement>("#moon-lon");
const view = $<WakuseiPortrait>("#moon-date-view");
const grid = $<SVGPathElement>("#moon-date-grid path");
const facts = $("#moon-date-facts");
const status = $("#moon-date-status");
const saveButtons = [...document.querySelectorAll<HTMLButtonElement>("[data-moon-save]")];
const sizes = { wide: [1920, 1080], tall: [1080, 1920], square: [1080, 1080] } as const;
const base = addBody({ ...defaultPortrait(), aspect: 1, labels: false, orbits: false, bg: "transparent" }, "moon");
const query = new URLSearchParams(location.search);
const requested = Date.parse(query.get("t") ?? "");
const start = new Date(Number.isFinite(requested) ? requested : Date.now());
date.value = new Date(start.getTime() - start.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
lat.value = query.get("lat") ?? "";
lon.value = query.get("lon") ?? "";

let rows: readonly (readonly [string, string])[] = [];
let card: MoonCardData | undefined;
let exporting = false;

function latitudeRings(data: MoonCardData, centreX: number, centreY: number, radius: number): string {
  const paths: string[] = [];
  for (const lat of [-60, -30, 0, 30, 60]) {
    let previousVisible = false;
    for (let point = 0; point <= 120; point += 1) {
      const [x, y, z] = surfacePoint(data.pose, point * 3, lat);
      if (z >= 0) paths.push(`${previousVisible ? "L" : "M"}${(centreX + x * radius).toFixed(2)} ${(centreY - y * radius).toFixed(2)}`);
      previousVisible = z >= 0;
    }
  }
  return paths.join("");
}

function render(): void {
  const at = Date.parse(date.value);
  const located = lat.value !== "" || lon.value !== "";
  const valid = date.validity.valid && Number.isFinite(at) && (!located || (lat.validity.valid && lon.validity.valid && Number.isFinite(lat.valueAsNumber) && Number.isFinite(lon.valueAsNumber)));
  for (const button of saveButtons) button.disabled = !valid || exporting;
  if (!valid) {
    card = undefined;
    status.textContent = say("mc_invalid");
    return;
  }
  card = moonCardData(at, located ? { observer: { latitude: lat.valueAsNumber, longitude: lon.valueAsNumber } } : {});
  status.textContent = "";
  const { pose, subObserver } = card;
  const scene = setItem({ ...base, light: { az: Math.atan2(pose.light[0], pose.light[1]) * DEG, el: Math.asin(pose.light[2]) * DEG } }, 0, {
    tilt: Math.atan2(pose.pole[0], pose.pole[1]) * DEG, pitch: subObserver.latitude, spin: subObserver.longitude,
  });
  view.portrait = scene;
  const layout = resolve(scene);
  const place = layout.placed[0]!;
  const screen = toScreen(layout.camera, 480, 480);
  grid.setAttribute("d", latitudeRings(card, screen.px(place.x), screen.py(place.y), place.r * screen.scale));
  const l = lang();
  const number = (n: number, digits = 1): string => n.toLocaleString(l, { maximumFractionDigits: digits });
  const angles = ({ latitude, longitude }: { latitude: number; longitude: number }): string => `${number(latitude, 2)}°, ${number(longitude, 2)}°`;
  const constellation = constellationAt(card.equatorialJ2000);
  rows = [
    [say("mc_local"), card.time.toLocaleString(l, { dateStyle: "medium", timeStyle: "short" })],
    [say("mc_phase"), `${card.phaseName[l]} · ${number(card.illumination * 100)}%`],
    [say("mc_age"), number(card.ageDays, 2)], [say("mc_lunation"), String(card.lunation)],
    [say("mc_constellation"), l === "ja" ? constellation.japanese : constellation.name],
    [say("mc_magnitude"), number(card.magnitude, 2)],
    [say("mc_diameter"), `${number(card.angularDiameterArcsec / 60, 2)}′`], [say("mc_distance"), `${number(card.distanceKm, 0)} km`],
    [say("mc_earth"), angles(card.subEarth)], [say("mc_solar"), angles(card.subSolar)],
    ...(card.horizontal === undefined ? [] : [
      [say("mc_observer"), angles(card.subObserver)] as const,
      [say("mc_altaz"), `${number(card.horizontal.altitude, 2)}°, ${number(card.horizontal.azimuth, 2)}°`] as const,
    ]),
  ];
  facts.replaceChildren(...rows.flatMap(([label, value]) => {
    const term = document.createElement("dt");
    term.textContent = label;
    const item = document.createElement("dd");
    item.textContent = value;
    return [term, item];
  }));
}

async function save(format: string): Promise<void> {
  if (card === undefined || exporting) return;
  const selected = card;
  exporting = true;
  for (const button of saveButtons) button.disabled = true;
  const labels = rows;
  const rings = grid.getAttribute("d") ?? "";
  const title = say("mc_title");
  const [width, height] = sizes[$<HTMLSelectElement>("#moon-date-size").value as keyof typeof sizes];
  const vertical = width < 1500;
  try {
    view.scrollIntoView({ block: "nearest" });
    const portrait = await view.toPng(2);
    if (card !== selected) return;
    const href = await new Promise<string>((done, reject) => {
      const reader = new FileReader();
      reader.onload = () => done(String(reader.result));
      reader.onerror = reject;
      reader.readAsDataURL(portrait);
    });
    const edge = vertical ? Math.round(height * 0.45) : height - 80;
    const pictureX = vertical ? (width - edge) / 2 : 40;
    const pictureY = 36;
    const textX = vertical ? 72 : edge + 110;
    const textY = vertical ? edge + 80 : 165;
    const gap = Math.min(60, (height - textY - 92) / (labels.length + 1));
    const xml = (text: string): string => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const text = labels.map(([label, value], index) => `<text x="${textX}" y="${textY + (index + 1) * gap}">${xml(label)} · ${xml(value)}</text>`).join("");
    const markup = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><rect width="100%" height="100%" fill="#090f19"/><image x="${pictureX}" y="${pictureY}" width="${edge}" height="${edge}" href="${href}"/><path d="${rings}" transform="translate(${pictureX} ${pictureY}) scale(${edge / 480})" fill="none" stroke="#b6c7e0" stroke-opacity=".55"/><g fill="#edf3fb" font-family="sans-serif" font-size="${Math.min(32, gap * 0.63)}"><text x="${textX}" y="${textY - 16}" font-size="42" font-weight="bold">${xml(title)}</text>${text}<text x="${textX}" y="${height - 35}" font-size="20">${xml(say("mc_credit"))}</text></g></svg>`;
    const svg = new Blob([markup], { type: "image/svg+xml" });
    let image = svg;
    if (format !== "svg") {
      const url = URL.createObjectURL(svg);
      try {
        const img = new Image();
        img.src = url;
        await img.decode();
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        canvas.getContext("2d")!.drawImage(img, 0, 0);
        image = await new Promise<Blob>((done, reject) => canvas.toBlob((blob) => blob ? done(blob) : reject(new Error("image")), `image/${format}`, 0.92));
      } finally { URL.revokeObjectURL(url); }
    }
    const url = URL.createObjectURL(image);
    const link = document.createElement("a");
    link.href = url;
    link.download = `wakusei-moon.${format}`;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  } catch {
    status.textContent = say("pt_failed");
  } finally {
    exporting = false;
    for (const button of saveButtons) button.disabled = card === undefined;
  }
}

for (const input of [date, lat, lon]) input.addEventListener("change", render);
for (const button of saveButtons) button.addEventListener("click", () => void save(button.dataset["moonSave"]!));
window.addEventListener("wakusei-language", render);
render();
