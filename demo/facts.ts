// The fact sheets as a page: a row of buttons for the Sun, the planets and Pluto, and for the one chosen its painted picture beside the sheet. The address holds the choice (`?body=`).
import { WORDS } from "./words.js";
import { setThreeLoader, type WakuseiBody } from "../src/element.ts";
import "../src/element.ts";
import "../src/bodies/sun.ts";
import "../src/bodies/mercury.ts";
import "../src/bodies/venus.ts";
import "../src/bodies/earth-look.ts";
import "../src/bodies/mars.ts";
import "../src/bodies/jupiter.ts";
import "../src/bodies/saturn.ts";
import "../src/bodies/uranus.ts";
import "../src/bodies/neptune.ts";
import "../src/bodies/pluto.ts";
import { BODIES, ringReach } from "../src/facts.ts";
import { FACT_SHEET_IDS, MOONS_READ_ON, factSheet, type FactSheetId } from "../src/fact-sheets.ts";
import { picturesCredit } from "../src/picture-credits.ts";

setThreeLoader(() => import("./three-subset.ts"));

const pick = document.querySelector<HTMLDivElement>("#facts-pick")!;
const globe = document.querySelector<WakuseiBody>("#facts-body")!;
const list = document.querySelector<HTMLDListElement>("#facts-list")!;
const GRAVITY_EARTH = 9.80665;

const lang = (): "en" | "ja" => (document.documentElement.lang === "ja" ? "ja" : "en");

function phrase(key: string, vars?: Record<string, string | number>): string {
  let text = WORDS[lang()][key] ?? WORDS.en[key] ?? key;
  if (vars !== undefined) for (const [name, value] of Object.entries(vars)) text = text.replaceAll(`{${name}}`, String(value));
  return text;
}

const number = (value: number, digits = 0): string => value.toLocaleString(lang() === "ja" ? "ja-JP" : "en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits });

/** A long distance the way the language writes it: 149.6 million km, or 1億4960万 km. */
function distance(km: number): string {
  if (lang() === "en") return `${number(km / 1e6, 1)} ${phrase("fs_million")} km`;
  const man = Math.round(km / 1e4);
  const oku = Math.floor(man / 1e4);
  return `${oku > 0 ? `${oku}億` : ""}${man % 1e4 > 0 || oku === 0 ? `${number(man % 1e4)}万` : ""} km`;
}

function chosen(): FactSheetId {
  const asked = new URLSearchParams(location.search).get("body");
  return (FACT_SHEET_IDS as readonly string[]).includes(asked ?? "") ? (asked as FactSheetId) : "earth";
}

let current = chosen();

function rows(id: FactSheetId): [string, string][] {
  const sheet = factSheet(id);
  const year = sheet.yearDays === null ? phrase("fs_none") : sheet.yearDays < 1000 ? phrase("fs_days", { n: number(sheet.yearDays, 1) }) : phrase("fs_years", { n: number(sheet.yearDays / 365.25, 1) });
  const turn = sheet.rotationHours < 48 ? phrase("fs_hours", { n: number(sheet.rotationHours, 1) }) : phrase("fs_days", { n: number(sheet.rotationHours / 24, 1) });
  return [
    [phrase("fs_radius"), `${number(sheet.radius.km)} km (${number(sheet.radius.miles)} ${phrase("fs_miles")})`],
    [phrase("fs_distance"), id === "sun" ? phrase("fs_none") : `${distance(sheet.distanceFromSun.km)} (${number(sheet.distanceFromSun.au, 2)} au)`],
    [phrase("fs_year"), year],
    [phrase("fs_day"), sheet.retrograde ? `${turn}${phrase("fs_join")}${phrase("fs_backwards")}` : turn],
    [phrase("fs_moons"), sheet.knownMoons === 0 ? phrase("fs_none") : number(sheet.knownMoons)],
    [phrase("fs_gravity"), `${number(sheet.gravityMs2, 2)} m/s² (${phrase("fs_times", { n: number(sheet.gravityMs2 / GRAVITY_EARTH, 2) })})`],
  ];
}

function paint(): void {
  const sheet = factSheet(current);
  for (const button of pick.querySelectorAll<HTMLButtonElement>("button")) {
    const id = button.dataset["body"] as FactSheetId;
    button.textContent = BODIES[id].name[lang()];
    button.setAttribute("aria-pressed", String(id === current));
  }
  document.querySelector("#facts-name")!.textContent = sheet.name[lang()];
  document.querySelector("#facts-about")!.textContent = sheet.description[lang()];
  list.replaceChildren(...rows(current).flatMap(([term, value]) => {
    const dt = document.createElement("dt");
    dt.textContent = term;
    const dd = document.createElement("dd");
    dd.textContent = value;
    return [dt, dd];
  }));
  document.querySelector<HTMLAnchorElement>("#facts-nasa")!.href = sheet.nasaPage;
  document.querySelector("#facts-source")!.textContent = phrase("fs_source", { date: MOONS_READ_ON });
  document.querySelector("#facts-credit")!.textContent = picturesCredit([sheet.picture.body], lang());
  document.body.dataset["ready"] = "true";
}

function show(id: FactSheetId): void {
  current = id;
  globe.setAttribute("body", id);
  // the globe fills the frame and the rings run to its edge
  globe.setView({ zoom: id === "saturn" || id === "uranus" || id === "neptune" ? Math.max(1.06, ringReach(BODIES[id]) * 1.04) : 1 });
  const url = new URL(location.href);
  url.searchParams.set("body", id);
  history.replaceState(null, "", url);
  paint();
}

for (const id of FACT_SHEET_IDS) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "fam-chip";
  button.dataset["body"] = id;
  button.addEventListener("click", () => show(id));
  pick.append(button);
}

globe.setAttribute("body", current);
show(current);
window.addEventListener("wakusei-language", paint);
