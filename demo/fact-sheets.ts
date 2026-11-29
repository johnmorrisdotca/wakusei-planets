import { createAddressState } from "@johnmorrisdotca/kazoku-ui/address-state";
import { FACT_SHEET_IDS, factSheet } from "../src/fact-sheets.ts";
import { WORDS } from "./words.js";

const address = createAddressState({ defaults: { body: "earth" } });
const sheets = FACT_SHEET_IDS.map(factSheet);
const find = <T extends HTMLElement = HTMLElement>(id: string): T => document.getElementById(id) as T;
const picker = find("fs-picker");
const picture = find<HTMLImageElement>("fs-picture");
const nasa = find<HTMLAnchorElement>("fs-nasa");
const kindWords = { star: "fs_star", planet: "fs_planet", "dwarf-planet": "fs_dwarf" } as const;

const buttons = sheets.map((sheet) => {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "fam-button";
  button.addEventListener("click", () => {
    address.set("body", sheet.id);
    address.flush();
  });
  return button;
});
picker.replaceChildren(...buttons);

function value(id: string, main: string, ...details: (string | HTMLElement)[]): void {
  const display = find(id);
  display.textContent = main;
  for (const detail of details) {
    const line = document.createElement("small");
    line.append(detail);
    display.append(line);
  }
}

function render(): void {
  const selected = address.get("body");
  const sheet = sheets.find(({ id }) => id === selected) ?? factSheet("earth");
  const lang = document.documentElement.lang === "ja" ? "ja" : "en";
  const locale = lang === "ja" ? "ja-JP" : "en-CA";
  const words = WORDS[lang];
  const format = new Intl.NumberFormat(locale, { maximumSignificantDigits: 5 });
  const distance = new Intl.NumberFormat(locale, { notation: "compact", compactDisplay: "long", maximumSignificantDigits: 3 });
  const concise = (number: number): string => format.format(number);

  buttons.forEach((button, i) => {
    const item = sheets[i]!;
    button.textContent = item.name[lang];
    button.setAttribute("aria-pressed", String(item.id === sheet.id));
  });

  picture.src = sheet.picture.path;
  picture.alt = sheet.picture.alt[lang];
  find("fs-name").textContent = sheet.name[lang];
  find("fs-kind").textContent = words[kindWords[sheet.kind]];
  find("fs-description").textContent = sheet.description[lang];
  value("fs-radius", `${concise(sheet.radius.km)} km`, `${concise(sheet.radius.miles)}${words.fs_miles}`);
  if (sheet.id === "sun") value("fs-distance", "—");
  else value("fs-distance", `${distance.format(sheet.distanceFromSun.au)} au`, `${distance.format(sheet.distanceFromSun.km)} km · ${distance.format(sheet.distanceFromSun.miles)}${words.fs_miles}`);
  value("fs-year", sheet.yearDays === null ? "—" : words.fs_days.replace("{value}", concise(sheet.yearDays)));
  value("fs-rotation", words.fs_hours.replace("{value}", concise(sheet.rotationHours)), ...(sheet.retrograde ? [words.fs_retrograde] : []));
  value("fs-gravity", `${concise(sheet.gravityMs2)} m/s²`);
  const date = document.createElement("time");
  date.dateTime = sheet.moonsReadOn;
  date.textContent = words.fs_moonsDate.replace("{date}", new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(new Date(sheet.moonsReadOn)));
  value("fs-moons", concise(sheet.knownMoons), date);
  nasa.href = sheet.nasaPage;
  nasa.textContent = words.fs_nasa.replace("{body}", sheet.name[lang]);
}

address.subscribe(render, ["body"]);
window.addEventListener("wakusei-language", render);
render();
