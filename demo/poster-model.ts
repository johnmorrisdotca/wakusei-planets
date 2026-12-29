import { allMoonPoster } from "../src/all-moons.ts";
import { BODIES, type BodyId, DWARF_IDS, type HostId, PLANET_IDS } from "../src/facts.ts";
import { jupiterMoonChart } from "../src/jupiter-chart.ts";
import { type CatalogueMoon, catalogueMoonsOf, MOON_CATALOGUE, moonCounts } from "../src/moon-catalogue.ts";
import { moonCountGrid } from "../src/moon-counts.ts";
import { moonDotColumn } from "../src/moon-dots.ts";
import { moonGroupPoster } from "../src/moon-groups.ts";
import { MOON_PAGE_HOSTS, type MoonPageHost, moonPage } from "../src/moon-pages/data.ts";
import { HERO_ARC } from "../src/moon-pages/hero.ts";
import { type Background, PRESETS, reachOf } from "../src/portrait/model.ts";

export const WIDTH = 1600;
export const HEIGHT = 900;
export const layouts = ["edge", "poster", "groups", "table", "counts", "dots", "distance", "chart", "above", "tilted", "side", "row", "arc", "grid"] as const;
export type Layout = (typeof layouts)[number];
export const backgrounds: Background[] = ["stars", "black", "gradient", "transparent"];
const counts = moonCounts();
export const hosts = [...PLANET_IDS, ...DWARF_IDS].filter((id) => counts[id] || PLANET_IDS.some((planet) => planet === id));
export const moons = new Map(MOON_CATALOGUE.map((moon) => [moon.id, moon]));
export const isGiant = (id: string): id is MoonPageHost => MOON_PAGE_HOSTS.some((host) => host === id);
export const multi = (layout: Layout): boolean => ["counts", "poster", "table"].includes(layout);
export const needsGiant = (layout: Layout): boolean => ["above", "tilted", "side", "groups", "dots"].includes(layout);

export interface Spot {
  id: string;
  x: number;
  y: number;
  r: number;
}

export interface Poster {
  host: HostId;
  layout: Layout;
  bg: Background;
  labels: boolean;
  trueSize: boolean;
  spots: Spot[];
}

export function initialIds(host: HostId, layout: Layout): string[] {
  if (multi(layout)) {
    const ids = layout === "counts" ? moonCountGrid().map((row) => row.id)
      : layout === "table" ? allMoonPoster().flatMap((row) => [row.id, ...row.shown.map((moon) => moon.id)])
      : PRESETS.find((preset) => preset.id === "moons-by-planet")!.scene.items.map((item) => item.body);
    return ids.includes(host) ? ids : [...ids, host];
  }
  if (layout === "dots" && isGiant(host)) return [host, ...moonDotColumn(host).map((moon) => moon.id)];
  if (layout === "edge" && isGiant(host)) return [host, ...HERO_ARC[host]];
  if (layout === "groups" && isGiant(host)) return [host, ...moonGroupPoster(host).flatMap((group) => group.moons.map((moon) => moon.id))];
  const own = catalogueMoonsOf(host);
  return [host, ...own.filter((moon) => layout !== "edge" || moon.full).map((moon) => moon.id)];
}

const radius = (id: string): number => moons.get(id)?.radiusKm ?? BODIES[id as BodyId]?.radiusKm ?? 1;
const reach = (id: string): number => moons.has(id) ? 1 : reachOf(id as HostId);
const distance = (moon: CatalogueMoon | undefined): number => moon?.orbit?.a ?? Infinity;

export function orbitView(host: MoonPageHost, layout: Layout, ids: Set<string>) {
  const page = moonPage(host);
  const selected = page.moons.filter((m) => ids.has(m.id));
  const extent = Math.max(1, ...selected.map((m) => Math.max(...(m.orbit ?? [0]).map(Math.abs), ...(m.at ?? [0]).map(Math.abs))));
  const angle = layout === "above" ? Math.PI / 2 : layout === "tilted" ? Math.PI / 6 : 0;
  const project = (x: number, y: number, z: number) => ({
    x: 800 + (x * 360) / extent,
    y: 420 - ((y * Math.sin(angle) + z * Math.cos(angle)) * 360) / extent,
  });
  return { selected, project };
}

export function groupBands(host: MoonPageHost, ids: Set<string>) {
  const groups = moonGroupPoster(host).map((group) => ({
    name: group.name,
    ids: group.moons.map((moon) => moon.id).filter((id) => ids.has(id)),
  })).filter((group) => group.ids.length > 0);
  const weight = groups.reduce((sum, group) => sum + Math.sqrt(group.ids.length), 0);
  let top = 0;
  return groups.map((group) => {
    const height = 22 + (840 - 22 * groups.length) * Math.sqrt(group.ids.length) / weight;
    const band = { ...group, top, height };
    top += height;
    return band;
  });
}

export function arrange(p: Poster, ids: string[]): Poster {
  const { layout, host } = p;
  const spots: Spot[] = ids.map((id) => ({ id, x: 0, y: 0, r: radius(id) }));
  const n = spots.length;
  const maximum = Math.max(...spots.map((s) => s.r));
  const byId = new Map(spots.map((s) => [s.id, s]));
  const size = (s: Spot, limit: number): void => {
    s.r = (p.trueSize ? s.r / maximum : 0.28 + 0.72 * Math.sqrt(s.r / maximum)) * limit;
  };
  const grid = (items: Spot[], left: number, top: number, width: number, height: number, cols: number): void => {
    const dx = width / cols;
    const dy = height / Math.ceil(items.length / cols);
    for (const [i, s] of items.entries()) {
      s.x = left + (i % cols + 0.5) * dx;
      s.y = top + (Math.floor(i / cols) + 0.39) * dy;
      size(s, Math.min(dx, dy) * 0.34 / reach(s.id));
    }
  };
  const planet = byId.get(host);
  if (layout === "groups" && isGiant(host) && planet) {
    grid([planet], 0, 0, 210, 840, 1);
    for (const band of groupBands(host, new Set(ids))) {
      const cols = Math.ceil(Math.sqrt(band.ids.length * 1390 / (band.height - 22)));
      grid(band.ids.map((id) => byId.get(id)!), 210, band.top + 22, 1390, band.height - 22, cols);
    }
  } else if (multi(layout)) {
    const worlds = spots.filter((s) => !moons.has(s.id));
    const groups = worlds.map((world) => [world, ...spots.filter((s) => moons.get(s.id)?.host === world.id)]);
    const cols = layout === "counts" ? 3 : 1;
    const w = WIDTH / cols;
    const h = 840 / Math.ceil(worlds.length / cols);
    for (const [i, group] of groups.entries()) {
      const left = (i % cols) * w;
      const top = Math.floor(i / cols) * h;
      const rows = Math.max(1, Math.round(Math.sqrt(group.length * h / w)));
      grid(group, left, top, w, h, Math.ceil(group.length / rows));
    }
  } else if ((layout === "distance" || layout === "dots") && planet) {
    const list = spots.filter((s) => s !== planet).sort((a, b) => distance(moons.get(a.id)) - distance(moons.get(b.id)));
    const cols = Math.max(1, Math.ceil(Math.sqrt(list.length / 13)));
    const rows = Math.max(1, Math.ceil(list.length / cols));
    const dx = 1150 / cols;
    const dy = 800 / rows;
    planet.x = 1550;
    planet.y = 410;
    size(planet, 360 / reach(host));
    for (const [i, s] of list.entries()) {
      s.x = 55 + Math.floor(i / rows) * dx;
      s.y = 30 + (i % rows + 0.5) * dy;
      const least = p.trueSize ? 0 : Math.min((planet.r * s.r) / maximum, dy * 0.42);
      size(s, Math.min(36, dy * 0.42));
      s.r = Math.max(s.r, least);
      s.x = Math.max(s.x, s.r + 15);
    }
  } else if (layout === "edge" && planet && n <= 12) {
    planet.x = 1580;
    planet.y = 410;
    size(planet, 360 / Math.sqrt(reach(host)));
    const arc = spots.filter((s) => s !== planet).sort((a, b) => distance(moons.get(b.id)) - distance(moons.get(a.id)));
    const largest = Math.max(...arc.map((s) => s.r), 1);
    for (const [i, s] of arc.entries()) {
      const t = arc.length === 1 ? 0.5 : i / (arc.length - 1);
      s.x = 300 + 650 * t ** 1.6;
      s.y = 120 + 590 * t;
      s.r = p.trueSize ? planet.r * s.r / maximum : Math.min(100, 280 / arc.length) * Math.max(0.45, s.r / largest);
    }
  } else if (layout === "chart" && host === "jupiter") {
    const chart = jupiterMoonChart();
    for (const dot of [chart.planet, ...chart.dots]) {
      const s = byId.get("id" in dot ? dot.id : host);
      if (s) {
        s.x = 800 + (dot.x - chart.width / 2) * 0.64;
        s.y = 10 + dot.y * 0.64;
        s.r = p.trueSize ? 22 * s.r / maximum : dot.r * 0.64;
      }
    }
  } else if ((layout === "above" || layout === "tilted" || layout === "side") && isGiant(host) && planet) {
    const { selected, project } = orbitView(host, layout, new Set(ids));
    planet.x = 800;
    planet.y = 420;
    size(planet, 42);
    const missing: Spot[] = [];
    for (const s of spots) {
      if (s === planet) continue;
      const at = selected.find((m) => m.id === s.id)?.at;
      if (!at) {
        missing.push(s);
        continue;
      }
      Object.assign(s, project(...at));
      size(s, p.trueSize ? 42 : 18);
    }
    if (missing.length) grid(missing, 0, 740, WIDTH, 100, missing.length);
  } else if (layout === "arc" || layout === "edge") {
    const rings = Math.ceil(Math.sqrt(n / 10));
    const perRing = Math.ceil(n / rings);
    for (const [i, s] of spots.entries()) {
      const count = Math.min(perRing, n - Math.floor(i / perRing) * perRing);
      const angle = count === 1 ? Math.PI / 2 : ((i % perRing) * Math.PI) / (count - 1);
      const span = 1 - Math.floor(i / perRing) / (rings + 1);
      s.x = 800 - 610 * span * Math.cos(angle);
      s.y = 660 - 460 * span * Math.sin(angle);
      size(s, Math.min(150, 650 * span / count, 160 / rings) / reach(s.id));
    }
  } else {
    const cols = layout === "row" ? n : Math.ceil(Math.sqrt(n * WIDTH / 840));
    grid(spots, 0, 0, WIDTH, 840, cols);
    if (layout === "row") for (const spot of spots) spot.y = 420;
  }
  if (p.trueSize) {
    const scale = Math.min(...spots.map((s) => s.r / radius(s.id)));
    for (const s of spots) s.r = radius(s.id) * scale;
  }
  return { ...p, spots };
}

export function start(host: HostId, layout: Layout, previous?: Poster): Poster {
  if (layout === "chart") host = "jupiter";
  if (!isGiant(host) && needsGiant(layout)) layout = "edge";
  return arrange({ host, layout, bg: previous?.bg ?? "stars", labels: previous?.labels ?? true, trueSize: previous?.trueSize ?? false, spots: [] }, initialIds(host, layout));
}

export function encodePoster(p: Poster): URLSearchParams {
  const places = p.spots.map(({ id, x, y, r }) => [id, x, y, r].join(":")).join(",");
  return new URLSearchParams({ poster: p.layout, host: p.host, bg: p.bg, names: p.labels ? "1" : "0", scale: p.trueSize ? "true" : "readable", places });
}

export function decodePoster(query: URLSearchParams): Poster {
  const host = hosts.find((id) => id === query.get("host")) ?? "jupiter";
  const layout = layouts.find((id) => id === query.get("poster")) ?? "edge";
  const bg = backgrounds.find((id) => id === query.get("bg")) ?? "stars";
  const p: Poster = { host, layout, bg, labels: query.get("names") !== "0", trueSize: query.get("scale") === "true", spots: [] };
  const places = query.get("places");
  if (!places) return start(host, layout, p);
  const seen = new Set<string>();
  const spots: Spot[] = [];
  for (const record of places.split(",")) {
    const [id, a, b, c] = record.split(":");
    if (seen.has(id) || !(moons.has(id) || hosts.some((world) => world === id))) continue;
    const moon = moons.get(id);
    if (moon && !seen.has(moon.host)) continue;
    const x = Number(a);
    const y = Number(b);
    const r = Number(c);
    if (!(x >= 0 && x <= WIDTH && y >= 0 && y <= HEIGHT && r > 0 && r <= 800)) continue;
    seen.add(id);
    spots.push({ id, x, y, r });
  }
  return seen.has(host) && (layout !== "chart" || host === "jupiter") && (!needsGiant(layout) || isGiant(host))
    ? { ...p, spots }
    : start(host, layout, p);
}
