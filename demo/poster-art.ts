import { BODIES, type BodyId } from "../src/facts.ts";
import { lineSvg } from "../src/line.ts";
import { moonCounts } from "../src/moon-catalogue.ts";
import { MOON_PAGE_TIME } from "../src/moon-pages/data.ts";
import { HERO_POSE } from "../src/moon-pages/hero.ts";
import { MOON_PAGE_WORDS } from "../src/moon-pages/words.ts";
import { reachOf } from "../src/portrait/model.ts";
import { starfield } from "../src/portrait/overlay.ts";
import { estimatedRock, estimatedRockLine } from "../src/scene/estimated-rock.ts";
import { groupBands, HEIGHT, isGiant, moons, orbitView, type Poster, WIDTH } from "./poster-model.ts";
import { WORDS } from "./words.ts";

type Lang = "en" | "ja";
const counts = moonCounts();
const sky = starfield().map((s) => `<circle cx="${s.x * WIDTH}" cy="${s.y * HEIGHT}" r="${s.r * HEIGHT}" fill="white" opacity="${s.a}"/>`).join("");
const escaped = (text: string): string => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

export function nameOf(id: string, lang: Lang): string {
  const moon = moons.get(id);
  if (!moon) return BODIES[id as BodyId].name[lang];
  const name = lang === "ja" ? moon.ja ?? moon.label : moon.label;
  return moon.full ? name : `${name}*`;
}

function drawing(id: string, r: number, lang: Lang): string {
  const rock = estimatedRock(id);
  const pose = isGiant(id) ? HERO_POSE[id] : undefined;
  const body = id as BodyId;
  const facts = BODIES[body];
  const fill = rock ? 0.72 : 0.94 / Math.max(reachOf(body), ...(facts.axesKm ?? []).map((axis) => axis / facts.radiusKm));
  const size = 2 * r / fill;
  const svg = rock ? estimatedRockLine(rock, 320) : lineSvg(body, { lang, size: 320, fill, spin: pose?.meridian, pitch: pose?.pitch, tilt: pose?.tilt });
  // The rocks use the enclosing SVG's size unless given a viewport of their own.
  const picture = rock ? svg.replace("<svg ", '<svg width="320" height="320" ') : svg;
  return `<g transform="scale(${size / 320}) translate(-160 -160)" pointer-events="none">${picture}</g>`;
}

export function posterSvg(p: Poster, lang: Lang, interactive = false): string {
  const names = WORDS[lang];
  const isOrbit = ["above", "tilted", "side"].includes(p.layout);
  const ink = p.bg === "transparent" ? "#17243a" : "#edf4ff";
  const shadow = p.bg === "transparent" ? "#fff" : "#0b1424";
  const colour = p.bg === "gradient" ? "url(#poster-sky)" : p.bg === "black" ? "#000" : "#040911";
  const bg = p.bg === "transparent" ? "" : `<rect width="100%" height="100%" fill="${colour}"/>`;
  const gradient = p.bg === "gradient" ? '<defs><radialGradient id="poster-sky" cx="30%" cy="20%" r="110%"><stop stop-color="#1c3358"/><stop offset="1" stop-color="#050914"/></radialGradient></defs>' : "";
  const art = [gradient, bg, p.bg === "stars" ? sky : ""];
  const notes: string[] = [];
  const style = `fill="${ink}" stroke="${shadow}" stroke-width="3" paint-order="stroke" stroke-linejoin="round"`;
  const ids = new Set(p.spots.map((s) => s.id));
  if (p.layout === "groups" && isGiant(p.host) && p.labels) {
    for (const band of groupBands(p.host, ids)) {
      art.push(`<text ${style} x="220" y="${band.top + 18}" font-size="17">${escaped(band.name[lang])} · ${band.ids.length}</text>`);
    }
  }
  if (isOrbit && isGiant(p.host)) {
    const { selected, project } = orbitView(p.host, p.layout, ids);
    for (const moon of selected) {
      const orbit = moon.orbit;
      if (!orbit) continue;
      const points: string[] = [];
      for (let i = 0; i < orbit.length; i += 3) {
        const { x, y } = project(orbit[i], orbit[i + 1], orbit[i + 2]);
        points.push(`${x.toFixed(1)},${y.toFixed(1)}`);
      }
      art.push(`<polygon fill="none" stroke="${moon.colour.direction}" stroke-opacity=".5" points="${points.join(" ")}"/>`);
    }
    notes.push(`${new Date(MOON_PAGE_TIME).toISOString().slice(0, 10)} UTC`);
  }
  if (p.spots.some((s) => moons.get(s.id)?.full === false)) notes.push(MOON_PAGE_WORDS[lang].hero_estimated);
  const list = p.layout === "distance" || p.layout === "dots";
  const font = Math.max(10, Math.min(24, 210 / Math.sqrt(p.spots.length)));
  const columns = Math.max(1, Math.ceil(Math.sqrt((p.spots.length - 1) / 13)));
  for (const { id, x, y, r } of p.spots) {
    const moon = moons.get(id);
    const name = nameOf(id, lang);
    const count = counts[id as keyof typeof counts]?.total ?? 0;
    const total = count === 1 ? names.ct_one : names.ct_moons.replace("{n}", String(count));
    const suffix = (p.layout === "counts" || p.layout === "table") && !moon ? ` · ${total}` : "";
    const distance = list && moon ? ` · ${moon.orbit ? `${moon.orbit.a.toLocaleString(lang)} km` : names.sp_group_none}` : "";
    const label = p.labels ? name + suffix + distance : moon && !moon.full ? "*" : "";
    const hint = escaped(`${name}${moon && !moon.full ? ` ${estimatedRock(id)!.note[lang]}` : ""}`);
    const hit = interactive ? `<circle r="${Math.max(12, r)}" fill="transparent"/>` : "";
    const attrs = interactive ? `data-body="${id}" role="button" tabindex="0" aria-label="${hint}"` : "";
    const beside = list && moon;
    const next = Math.min(...p.spots.filter((s) => s.id !== id && Math.abs(s.y - y) < 2 * font).map((s) => Math.abs(s.x - x)));
    const maxWidth = beside ? 1150 / columns - 50 : Math.min(190, Math.max(24, next - 6));
    // Latin letters are about 0.6 of the font size wide, Japanese ones a full size.
    const long = [...label].reduce((sum, c) => sum + (c < "\u2000" ? 0.6 : 1), 0) * font;
    const width = Math.min(long, maxWidth);
    const size = long > maxWidth ? Number(((font * maxWidth) / long).toFixed(2)) : font;
    const left = beside && x + r + 8 + width > WIDTH;
    const tx = beside ? (left ? -r - 8 : r + 8) : Math.min(WIDTH - width / 2 - 4, Math.max(width / 2 + 4, x)) - x;
    const dy = y + r + 2 * font > HEIGHT - 38 ? -r - 8 : r + font + 4;
    const ty = Math.max(font - y, Math.min(840 - y, beside ? font / 3 : dy));
    const anchor = beside ? (left ? "end" : "start") : "middle";
    const text = label ? `<text ${style} x="${tx}" y="${ty}" text-anchor="${anchor}" font-size="${size}">${escaped(label)}</text>` : "";
    art.push(`<g ${attrs} transform="translate(${x} ${y})"><title>${hint}</title>${drawing(id, r, lang)}${hit}${text}</g>`);
  }
  if (notes.length) art.push(`<text ${style} x="800" y="875" font-size="20" text-anchor="middle">${escaped(notes.join(" · "))}</text>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" width="${WIDTH}" height="${HEIGHT}" font-family="system-ui,sans-serif">${art.join("")}</svg>`;
}
