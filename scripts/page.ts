// The demo's page, made from demo/index.html and the family's shared head, header, footer and language chooser (family-template.mjs). The Pages build (site.ts) writes it
// into site/, and the dev server serves the same files, so the tests play the page that is published. The page's words, in both languages, are demo/words.ts.
import { readFileSync } from "node:fs";

import { pageCreditsHtml, pageHeaderHtml, type PageTexts } from "@johnmorrisdotca/kazoku-ui/page-frame";
import { WORDS } from "../demo/words.ts";
import { BODIES, MOONS_OF } from "../src/facts.ts";
import { MOON_PAGE_HOSTS, moonPage, type MoonPageHost } from "../src/moon-pages/data.ts";
import { FAMILY_SCRIPT, familyFooter, familyHead, familyHeader, familyUnreviewed, withFamilyTabs } from "@johnmorrisdotca/kazoku-ui/family-template";

const id = "wakusei-planets";
/** Where every data credit is written in full. */
const NOTICE = "https://github.com/johnmorrisdotca/wakusei-planets/blob/main/NOTICE.md";

const said = WORDS as { en: Record<string, string>; ja: Record<string, string> };
/** Where the family's picture cards are, when not on the web: for a look at a build on this computer. */
const cards = process.env.FAMILY_CARDS;
const footer = familyFooter({ id, credits: said.en.credits, creditsJa: said.ja.credits, creditsHref: NOTICE, cards });
const TITLE = "Wakusei Planets 惑星: the Sun, planets and moons for the web";
const DESCRIPTION = "The Sun, planets and moons as clean line art, realistic surface maps or painted views, with real sizes, axial tilt and rotation, and moon positions for any date and time. A web component and SVG strings.";
/** The front page's links, and those of every other page. */
const LINKS = [{ href: "docs/index.html", say: "pageDocs" }];
const BACK = [{ href: "./", say: "pagePlanets" }, { href: "./#explore", say: "pageExplore" }, ...LINKS];

/** The Explore tab: every page of the site, by kind, with the bodies drawn on its card. A page's name is its `page…` word, and its line the `ex_…` word of the same end. */
const EXPLORE: readonly { say: string; pages: readonly (readonly [file: string, word: string, bodies: readonly string[]])[] }[] = [
  { say: "ex_around", pages: [["space", "Space", ["earth", "moon"]], ["system", "System", ["sun", "mercury", "venus", "earth"]], ["surface", "Surface", ["moon"]], ["flat", "Flat", ["mars"]], ["craft", "Craft", ["pluto", "charon"]], ["plan", "Plan", ["neptune", "triton"]], ["kepler", "Kepler", ["mercury", "venus", "mars"]]] },
  { say: "gi_title", pages: [["moon-card", "MoonDate", ["moon"]], ["groups", "Groups", ["io", "europa", "ganymede", "callisto"]], ["all", "All", ["titan", "triton", "moon"]], ["counts", "Counts", ["saturn", "jupiter"]], ["dots", "Dots", ["uranus", "titania", "oberon"]], ["chart", "Chart", ["jupiter", "io"]]] },
  { say: "ex_make", pages: [["portrait", "Portrait", ["jupiter", "saturn", "neptune"]], ["lineup", "Lineup", ["sun"]], ["star", "Star", ["sun"]], ["facts", "Facts", ["pluto", "earth", "venus"]], ["kids", "Kids", ["saturn"]], ["builder", "Builder", ["mars"]]] },
];

/** The family's scripts and the language chooser, then the page's own module. */
const scripts = (script: string): string =>
  `<script>${FAMILY_SCRIPT}</script>\n<script>window.wakuseiLanguage = familyLanguage({ id: ${JSON.stringify(id)}, words: ${JSON.stringify(WORDS)}, onChange: function (lang) { window.dispatchEvent(new CustomEvent('wakusei-language', { detail: { lang: lang } })); } });</script>\n<script type="module" src="kazoku-parts.js"></script>\n<script type="module" src="${script}"></script>`;

/** The family's page frame: what the page is and where its data comes from, in place of `<!--frame:header-->` and `<!--frame:credits-->`. */
function frame(html: string, title: string, description: string, embed = false, jaWhat?: string): string {
  const name = "Wakusei Planets 惑星";
  const what = title.startsWith(name) ? title.slice(name.length).replace(/^[:\s]+/, "") || title : title;
  const texts: PageTexts = { en: { name, what, description } };
  if (jaWhat) texts.ja = { name: "惑星 Wakusei Planets", what: jaWhat, description };
  const credits = pageCreditsHtml({ en: said.en.credits!, ja: said.ja.credits! }, { href: NOTICE, embed });
  const header = embed ? "" : pageHeaderHtml(texts, { meta: true, sheets: "kids.html" });
  return html.replace("<!--frame:header-->", header).replace("<!--frame:credits-->", credits);
}

/** Each page's Japanese header line, from the words the page already has. */
const JA_HEADINGS: Record<string, string> = { "portrait.html": "pt_title", "kids.html": "kd_title", "space.html": "pageSpace", "space-full.html": "sf_title", "craft.html": "pageCraft", "moon-card.html": "mc_title", "star.html": "pageStar", "lineup.html": "pageLineup", "plan.html": "pagePlan", "kepler.html": "kp_title", "flat.html": "pageFlat", "system.html": "pageSystem", "groups.html": "gp_title", "all.html": "am_title", "counts.html": "ct_title", "facts.html": "fs_title", "dots.html": "dt_title", "chart.html": "jc_title", "builder.html": "pageBuilder", "surface.html": "pageSurface" };

/** A page of the demo with the family's blocks put in where its comments say. */
function render(file: string, title: string, description: string, jaWhat = said.ja[JA_HEADINGS[file]!]): string {
  const html = readFileSync(new URL(`../demo/${file}`, import.meta.url), "utf8");
  // The footer has the credits, so the page does not say them twice.
  return frame(html.includes("<!--family:footer-->") ? html.replace("<!--frame:credits-->", "") : html, title, description, false, jaWhat)
    .replace("<!--family:head-->", familyHead({ id, title, description }))
    .replace("<!--family:header-->", familyHeader({ id, links: file === "index.html" ? LINKS : BACK }))
    .replace("<!--family:unreviewed-->", familyUnreviewed({ id }))
    .replace("<!--family:footer-->", () => footer)
    .replace(/<!--family:scripts ([\w.-]+)-->/, (_, script: string) => scripts(script));
}

/** The three largest moons drawn for a giant planet's card, biggest first. */
const cardMoons = (host: MoonPageHost): readonly string[] =>
  [...MOONS_OF[host]].sort((a, b) => BODIES[b].radiusKm - BODIES[a].radiusKm).slice(0, 3);

/** A still of a body for a card: the package draws it, and a click belongs to the card's link. */
const cardBody = (id: string): string => `<wakusei-body body="${id}" live="off" fit="tight"></wakusei-body>`;

const card = (href: string, attributes: string, bodies: readonly string[], name: string, line: string): string =>
  `<li><a class="giant" href="${href}"${attributes}><div class="giant-pics">${bodies.map(cardBody).join("")}</div>${name}<span>${line}</span></a></li>`;
const say = (key: string): string => ` data-say="${key}">${said.en[key]}`;

/** Every page of the site as a card. The giant planets' cards have the planet, its three largest moons and the count from the moon list. */
const explore = (): string =>
  EXPLORE.map((group) => {
    const giants = group.say !== "gi_title" ? [] : MOON_PAGE_HOSTS.map((host) =>
      card(`${host}.html`, ` data-host="${host}"`, [host, ...cardMoons(host)], `<b${say(`gi_${host}`)}</b>`, `<span>${moonPage(host).counts.total}</span><span${say("gi_count")}</span>`));
    const pages = group.pages.map(([file, word, bodies]) => card(`${file}.html`, "", bodies, `<b${say(`page${word}`)}</b>`, `<span${say(`ex_${word}`)}</span>`));
    return `<section class="giants"${group.say === "gi_title" ? ` id="giants" data-testid="giants"` : ""}><h2${say(group.say)}</h2><ul>${[...giants, ...pages].join("")}</ul></section>`;
  }).join("\n");

/** The demo's page: the planets, the site's other pages, the rest of Space Program X, and how to use the package. */
export const renderIndex = (): string =>
  withFamilyTabs(render("index.html", TITLE, DESCRIPTION).replace("<!--explore-->", explore), {
    id,
    own: [{ id: "planets", en: said.en.pagePlanets!, ja: said.ja.pagePlanets! }, { id: "explore", en: said.en.pageExplore!, ja: said.ja.pageExplore! }],
    cards,
  });

/** The portrait builder's page. */
export const renderPortrait = (): string =>
  render("portrait.html", "Wakusei Planets 惑星: portrait builder", "Put any solar system bodies in one picture: drag, resize, turn and light them, arrange them in a row, arc or grid, then copy the code or save a PNG or SVG.");

/** The colouring sheets' page. */
export const renderKids = (): string => render("kids.html", "Wakusei Planets 惑星: colouring sheets for children", "Printable colouring sheets of the Sun, the planets and the big moons, with the real colours and three facts, on A4 or US Letter, in English and Japanese. Print them or save a PDF.");

/** The space view's page. */
export const renderSpace = (): string =>
  render("space.html", "Wakusei Planets 惑星: the space view", "The Earth, the Moon, the Sun and the planets in their places for any date and time, with the Moon's phase and the Earth's day side produced by the lighting. Zoom from the Earth out to the whole solar system.", "宇宙ビュー");

/** The full-screen space page: the element on its own, filling the window. */
export const renderSpaceFull = (): string =>
  render("space-full.html", "Wakusei Planets 惑星: the space view, full screen", "The Earth, the Moon, the Sun and the planets filling the whole window: drag anywhere to turn, and use the wheel to zoom from the Earth out to the whole solar system.");

/** The spacecraft page. */
export const renderCraft = (): string =>
  render("craft.html", "Wakusei Planets 惑星: spacecraft", "Nineteen spacecraft, from Pioneer 10 to Solar Orbiter, and Starman in the Tesla Roadster: each one's path, position on a date, facts and journey, in English and Japanese. A spacecraft's data loads only when you choose it.");

export const renderMoonCard = (): string => render("moon-card.html", "Wakusei Planets 惑星: the Moon on a date", "See the Moon's phase and libration for a date and place, and save the drawing and its observing data as a wallpaper.");

/** The star page. */
export const renderStar = (): string =>
  render("star.html", "Wakusei Planets 惑星: a star from its numbers", "Draw any star from a few numbers: temperature sets the colour, radius the size, class the surface grain and rotation how it turns. Line or shaded, with each part marked as measured or illustrative, and code to add it to your page.");

/** The size line-up page. */
export const renderLineup = (): string =>
  render("lineup.html", "Wakusei Planets 惑星: the size line-up", "The Sun and the largest known stars side by side at true relative size, each drawn from its numbers and labelled with its radius, uncertainty and source. Zoom from the Sun to the largest star, turn each star, add the Earth and Jupiter, then save a picture or print a poster.");

/** The plan page. */
export const renderPlan = (): string =>
  moonLinks(render("plan.html", "Wakusei Planets 惑星: the top-down plan", "A small plan of the solar system from above, or of one planet's moons from above its pole, with one body marked, for any date: with distances squeezed logarithmically so the inner planets are visible, or to scale. SVG, no WebGL, light enough for an inset."));

export const renderKepler = (): string =>
  render("kepler.html", "Wakusei Planets 惑星: Kepler’s laws", "Compare the semimajor axes and periods of real orbits, see equal areas swept in equal time, and adjust a practice orbit. English and Japanese.");

/** The flat map page. */
export const renderFlat = (): string =>
  render("flat.html", "Wakusei Planets 惑星: flat maps of any body", "A flat map of any planet, dwarf planet or moon the package has a picture of, as a photo or line map, with day and night for any time, the sunrise line, the landing, rover and crash sites and named features, and the spacecraft in orbit round the Moon and Mars. English and Japanese, no WebGL.");

/** The flat solar system page. */
export const renderSystem = (): string =>
  render("system.html", "Wakusei Planets 惑星: the flat solar system", "The Sun, the planets, belts, comets and spacecraft, including the Tesla Roadster, seen from above at any time, with squeezed distances so the inner planets are visible. English and Japanese, no WebGL.");

/** The planet on top, and every moon below it in its group. */
export const renderGroups = (): string =>
  render("groups.html", "Wakusei Planets 惑星: every moon, by group", "Each giant planet and its moons by group, drawn in full where the package has a drawing and as an estimated rock where it does not. English and Japanese.");

/** Mercury through Pluto, with the catalogue's moon count and a few moons drawn. */
export const renderAll = (): string =>
  render("all.html", "Wakusei Planets 惑星: all the moons", "Mercury through Pluto, each with the moons the catalogue gives it, and a few of those moons drawn. English and Japanese.");

/** The moon-count grid: nine painted planets and the catalogue's count for each. */
export const renderCounts = (): string =>
  render("counts.html", "Wakusei Planets 惑星: who has the most moons", "Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, Neptune and Pluto, each painted, with how many moons the catalogue gives it. English and Japanese.");
/** The fact sheets: the Sun, the planets and Pluto, one at a time, with the painted picture. */
export const renderFacts = (): string =>
  render("facts.html", "Wakusei Planets 惑星: the Sun, the planets and Pluto", "A fact sheet for the Sun, each planet and Pluto, with the painted picture: radius, distance from the Sun, year, day, known moons and surface gravity. English and Japanese.");
/** The planet's edge with its moons I to XVI as dots sized by diameter. */
export const renderDots = (): string =>
  render("dots.html", "Wakusei Planets 惑星: moons by distance", "The edge of a giant planet, with moons I to XVI as dots sized by diameter, nearest at the top. English and Japanese. The moons are not photographs.");

/** Every moon of Jupiter as a circle: larger for a larger moon, higher for one farther out. */
export const renderChart = (): string =>
  render("chart.html", "Wakusei Planets 惑星: the moons of Jupiter", "Every moon of Jupiter in the catalogue, as a circle. A larger circle is a larger moon, and a higher circle is farther from Jupiter. English and Japanese.");

/** The standing page. */
export const renderSurface = (): string =>
  render("surface.html", "Wakusei Planets 惑星: standing on the Moon", "The view from the Apollo 17 landing site: measured ground, the Sun and Earth in their true positions, hard shadows, and generated detail labelled as such.");

/** A link to each giant planet's moon page, by the planet's name. */
const moonLinks = (html: string): string => html.replace("<!--moons:links-->", () => MOON_PAGE_HOSTS.map((host) => `<a href="${host}.html" data-host="${host}" data-say="gi_${host}">${BODIES[host].name.en}</a>`).join(""));

/** A giant planet's moon page: demo/moons.html with <wakusei-moon-pages> set to the planet, and the row of links to the four. */
export function renderMoons(host: MoonPageHost): string {
  const data = moonPage(host);
  const planets = MOON_PAGE_HOSTS.map((one) => `<a href="${one}.html" data-host="${one}" data-en="${BODIES[one].name.en}" data-ja="${BODIES[one].name.ja}"${one === host ? ' aria-current="page"' : ""}>${BODIES[one].name.en}</a>`).join("");
  const title = `Wakusei Planets 惑星: ${data.name.en} and its ${data.counts.total} moons`;
  const description = `Every known moon of ${data.name.en}, ${data.counts.total} of them: orbit diagrams with prograde and retrograde moons in different colours, a map from above, a family portrait, the ${data.counts.featured} moons drawn in full, and a table to sort by size, distance, period and discovery. English and Japanese.`;
  return render("moons.html", title, description, `${data.name.ja}の衛星`)
    .replace('<wakusei-moon-pages id="moons"', `<wakusei-moon-pages id="moons" planet="${host}"`)
    .replace("<!--moons:planets-->", () => planets);
}

/** demo/embed.html, the frame a page puts in an iframe: the credit line, and no family header. */
export function renderEmbed(): string {
  const html = readFileSync(new URL("../demo/embed.html", import.meta.url), "utf8");
  return frame(html, "Wakusei Planets 惑星: embed", "A body in a frame for another page.", true);
}

/** The code builder. */
export const renderBuilder = (): string => render("builder.html", "Wakusei Planets 惑星: code builder", "Choose a body, how it is drawn and its size, and copy the code that puts exactly that in your page.");
