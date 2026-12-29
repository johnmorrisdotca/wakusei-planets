import { catalogueMoonsOf, findCatalogueMoons } from "../src/moon-catalogue.ts";
import { MOON_PAGE_WORDS } from "../src/moon-pages/words.ts";
import { estimatedRock } from "../src/scene/estimated-rock.ts";
import { nameOf, posterSvg } from "./poster-art.ts";
import { arrange, backgrounds, decodePoster, encodePoster, HEIGHT, hosts, isGiant, type Layout, layouts, moons, multi, needsGiant, type Poster, start, WIDTH } from "./poster-model.ts";
import { WORDS } from "./words.ts";

const get = <T extends HTMLElement = HTMLElement>(id: string): T => document.querySelector<T>(`#poster-${id}`)!;
const panel = document.querySelector<HTMLElement>("#poster")!;
const art = get("art");
const host = get<HTMLSelectElement>("host");
const layout = get<HTMLSelectElement>("layout");
const body = get<HTMLSelectElement>("body");
const size = get<HTMLInputElement>("size");
const bg = get<HTMLSelectElement>("bg");
const scale = get<HTMLSelectElement>("scale");
const labels = get<HTMLInputElement>("labels");
const search = get<HTMLInputElement>("search");
const list = get("moons");
const undo = get<HTMLButtonElement>("undo");
const full = get<HTMLButtonElement>("full");
const code = get<HTMLTextAreaElement>("code");
const status = get("status");
const lang = (): "en" | "ja" => document.documentElement.lang === "ja" ? "ja" : "en";
const say = (key: string): string => WORDS[lang()][key];
const ids = (): string[] => poster.spots.map((spot) => spot.id);
let poster = decodePoster(new URLSearchParams(location.search));
let chosen: string = poster.host;
const history: Poster[] = [];

function remember(): void {
  history.push(poster);
  if (history.length > 50) history.shift();
  undo.disabled = false;
}

function share(): void {
  const url = new URL("embed.html", location.href);
  const params = encodePoster(poster);
  params.set("lang", lang());
  url.search = params.toString();
  code.value = `<iframe src="${url.href.replaceAll("&", "&amp;")}" title="${say("mp_title")}" width="800" height="450" style="max-width:100%;border:0" allowfullscreen></iframe>`;
  status.textContent = "";
}

function select(id: string): void {
  chosen = id;
  body.value = id;
  const spot = poster.spots.find((s) => s.id === id)!;
  size.value = String(Math.log10(spot.r));
  get("note").textContent = estimatedRock(id)?.note[lang()] ?? "";
  art.querySelector('[aria-pressed="true"]')?.setAttribute("aria-pressed", "false");
  art.querySelector(`[data-body="${id}"]`)!.setAttribute("aria-pressed", "true");
  const ring = art.querySelector("circle.poster-ring")!;
  ring.setAttribute("cx", String(spot.x));
  ring.setAttribute("cy", String(spot.y));
  ring.setAttribute("r", String(Math.max(14, spot.r + 6)));
}

function filter(): void {
  const matches = new Set(findCatalogueMoons(search.value, { host: poster.host }).map((moon) => moon.id));
  for (const row of list.querySelectorAll("label")) row.hidden = !matches.has(row.dataset.id!);
  get("key").textContent = matches.size ? MOON_PAGE_WORDS[lang()].hero_estimated : say("mp_no_match");
}

function choices(): void {
  host.replaceChildren(...hosts.map((id) => new Option(nameOf(id, lang()), id)));
  host.value = poster.host;
  const references = layouts.filter((id) => !["arc", "row", "grid"].includes(id) && (!needsGiant(id) || isGiant(poster.host)));
  const titles = MOON_PAGE_WORDS[lang()];
  const options = references.map((id) => {
    const label = id === "above" || id === "tilted" || id === "side" ? titles[id]
      : id === "groups" ? say("gp_title") : id === "chart" ? say("jc_title") : say(`mp_${id}`);
    return new Option(label, id);
  });
  layout.replaceChildren(new Option(say("mp_blank"), ""), ...options);
  const own = catalogueMoonsOf(poster.host);
  list.replaceChildren(...own.map((moon) => {
    const row = document.createElement("label");
    row.dataset.id = moon.id;
    const check = document.createElement("input");
    check.type = "checkbox";
    check.value = moon.id;
    row.append(check, nameOf(moon.id, lang()));
    return row;
  }));
  filter();
}

function draw(): void {
  art.innerHTML = posterSvg(poster, lang(), true);
  art.querySelector("svg")!.insertAdjacentHTML("beforeend", '<circle class="poster-ring" fill="none" stroke="#60c6ff" stroke-width="3" pointer-events="stroke" cursor="grab"/>');
  select(chosen);
  share();
}

function render(): void {
  if (!ids().includes(chosen)) chosen = poster.host;
  const active = new Set(ids());
  const checks = list.querySelectorAll<HTMLInputElement>("input");
  let count = 0;
  for (const check of checks) {
    check.checked = active.has(check.value);
    if (check.checked) count += 1;
  }
  get("count").textContent = `${count} / ${checks.length}`;
  body.replaceChildren(...ids().map((id) => new Option(nameOf(id, lang()), id)));
  layout.value = ["arc", "row", "grid"].includes(poster.layout) ? "" : poster.layout;
  scale.value = poster.trueSize ? "true" : "readable";
  bg.value = poster.bg;
  labels.checked = poster.labels;
  undo.disabled = !history.length;
  for (const button of panel.querySelectorAll<HTMLButtonElement>("[data-arrange]")) {
    button.setAttribute("aria-pressed", String(button.dataset.arrange === poster.layout));
  }
  draw();
}

function change(next: Poster, pick = chosen): void {
  remember();
  const switchHost = next.host !== poster.host;
  poster = next;
  chosen = pick;
  if (switchHost) {
    search.value = "";
    choices();
  }
  render();
}

host.onchange = () => {
  const next = hosts.find((id) => id === host.value)!;
  if (multi(poster.layout) && ids().includes(next)) change({ ...poster, host: next }, next);
  else change(start(next, poster.layout === "chart" ? "edge" : poster.layout, poster), next);
};
layout.onchange = () => {
  if (layout.value) change(start(poster.host, layout.value as Layout, poster), poster.host);
};
for (const button of panel.querySelectorAll<HTMLButtonElement>("[data-arrange]")) {
  button.onclick = () => change(arrange({ ...poster, layout: button.dataset.arrange as Layout }, ids()));
}
scale.onchange = () => change(arrange({ ...poster, trueSize: scale.value === "true" }, ids()));
bg.onchange = () => change({ ...poster, bg: backgrounds.find((value) => value === bg.value)! });
labels.onchange = () => change({ ...poster, labels: labels.checked });
body.onchange = () => select(body.value);
search.oninput = filter;

function pickMoons(keep: string[], pick: string): void {
  const others = ids().filter((id) => moons.get(id)?.host !== poster.host);
  change(arrange(poster, [...others, ...keep]), pick);
}

list.onchange = (event) => {
  const input = event.target as HTMLInputElement;
  const keep = [...list.querySelectorAll<HTMLInputElement>("input:checked")].map((check) => check.value);
  pickMoons(keep, input.checked ? input.value : chosen);
};
get("all").onclick = () => pickMoons(catalogueMoonsOf(poster.host).map((moon) => moon.id), chosen);
get("none").onclick = () => pickMoons([], poster.host);
undo.onclick = () => {
  poster = history.pop()!;
  search.value = "";
  choices();
  render();
};

function move(x: number, y: number, r?: number): void {
  const spots = poster.spots.map((s) => s.id === chosen
    ? { ...s, x: Math.max(0, Math.min(WIDTH, x)), y: Math.max(0, Math.min(HEIGHT, y)), r: r ?? s.r }
    : s);
  poster = { ...poster, spots, trueSize: r === undefined && poster.trueSize };
}

size.oninput = () => {
  const spot = poster.spots.find((s) => s.id === chosen)!;
  remember();
  move(spot.x, spot.y, 10 ** Number(size.value));
  scale.value = "readable";
  draw();
};

const target = (event: Event): SVGGElement | null => (event.target as Element).closest<SVGGElement>("[data-body]");
let drag: { id: number; x: number; y: number; left: number; top: number; moved: boolean } | undefined;
art.onpointerdown = (event) => {
  const node = target(event);
  const ring = event.target === art.querySelector(".poster-ring");
  if ((!node && !ring) || event.button !== 0 || drag) return;
  if (node) select(node.dataset.body!);
  const spot = poster.spots.find((s) => s.id === chosen)!;
  drag = { id: event.pointerId, x: event.clientX, y: event.clientY, left: spot.x, top: spot.y, moved: false };
  art.setPointerCapture(event.pointerId);
  event.preventDefault();
};
art.onpointermove = (event) => {
  if (!drag || event.pointerId !== drag.id) return;
  const box = art.querySelector("svg")!.getBoundingClientRect();
  if (!drag.moved) remember();
  drag.moved = true;
  move(drag.left + (event.clientX - drag.x) * WIDTH / box.width, drag.top + (event.clientY - drag.y) * HEIGHT / box.height);
  const spot = poster.spots.find((s) => s.id === chosen)!;
  art.querySelector(`[data-body="${chosen}"]`)!.setAttribute("transform", `translate(${spot.x} ${spot.y})`);
  select(chosen);
};
art.onlostpointercapture = (event) => {
  if (drag?.id !== event.pointerId) return;
  if (drag.moved) draw();
  drag = undefined;
};
art.onkeydown = (event) => {
  const node = target(event);
  if (!node) return;
  const directions: Record<string, number[]> = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
  const delta = directions[event.key];
  if (!delta && event.key !== "Enter" && event.key !== " ") return;
  event.preventDefault();
  select(node.dataset.body!);
  if (!delta) return;
  const spot = poster.spots.find((s) => s.id === chosen)!;
  const step = event.shiftKey ? 20 : 4;
  remember();
  move(spot.x + delta[0] * step, spot.y + delta[1] * step);
  draw();
  art.querySelector<SVGGElement>(`[data-body="${chosen}"]`)!.focus({ preventScroll: true });
};

function fullscreen(on: boolean): void {
  panel.classList.toggle("poster-full", on);
  const words = MOON_PAGE_WORDS[lang()];
  full.textContent = on ? words.leave_full_screen : words.full_screen;
  full.focus({ preventScroll: true });
}

full.onclick = async () => {
  if (document.fullscreenElement === panel) await document.exitFullscreen();
  else if (panel.classList.contains("poster-full")) fullscreen(false);
  else {
    fullscreen(true);
    await panel.requestFullscreen?.().catch(() => undefined);
  }
};
document.addEventListener("fullscreenchange", () => fullscreen(document.fullscreenElement === panel));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !document.fullscreenElement && panel.classList.contains("poster-full")) fullscreen(false);
});

get("copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText(code.value);
    status.textContent = say("copied");
  } catch {
    code.select();
    status.textContent = say("copyFail");
  }
};

get("save").onclick = async () => {
  const url = URL.createObjectURL(new Blob([posterSvg(poster, lang())], { type: "image/svg+xml;charset=utf-8" }));
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = WIDTH * 2;
    canvas.height = HEIGHT * 2;
    canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height);
    const png = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
    if (!png) throw new Error();
    const link = document.createElement("a");
    link.href = URL.createObjectURL(png);
    link.download = `${poster.host}-moons.png`;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 4000);
    status.textContent = say("pt_saved");
  } catch {
    status.textContent = say("mp_save_error");
  } finally {
    URL.revokeObjectURL(url);
  }
};

function localise(): void {
  document.title = say("mp_title");
  const words = MOON_PAGE_WORDS[lang()];
  full.textContent = panel.classList.contains("poster-full") ? words.leave_full_screen : words.full_screen;
  choices();
  render();
}

for (const node of document.querySelectorAll(".portrait-stage, .fam-panels, .portrait-keys")) node.remove();
panel.hidden = false;
window.addEventListener("wakusei-language", localise);
localise();
