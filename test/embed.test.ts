// Every snippet the "Put it in your page" configurator writes is built, parsed or run here, for every kind and for the choices that change them (a shaded look loads the body's own entry; a time and moons add attributes).
import assert from "node:assert/strict";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { test } from "vitest";
import { parseTemplate } from "@angular/compiler";
import { build } from "esbuild";
import { compile } from "svelte/compiler";
import ts from "typescript";
import { compileScript, compileTemplate, parse } from "vue/compiler-sfc";
import { addStar, BODY_IDS, decodeScene, defaultPortrait, embedCode, encodeScene, embedCredit, EMBED_KINDS, PICTURE_CREDITS, picturesCredit, portraitCode, type EmbedOptions } from "../src/index.ts";
import { entryOf } from "../src/embed.ts";
import { stellarExample } from "../src/stellar-interiors.ts";

const CHOICES: EmbedOptions[] = [
  { body: "jupiter", look: "realistic" },
  { body: "saturn", look: "line", size: 240 },
  { body: "mars", look: "painted", time: "2026-11-02T12:00:00.000Z", turn: 12 },
  { body: "io", look: "painted", time: "now", moons: true },
  { body: "jupiter", look: "realistic", time: "now", moons: true, size: 480 },
  { body: "earth", look: "painted" },
];

const syntax = (code: string, tsx = false): ts.Diagnostic[] => ts.transpileModule(code, { reportDiagnostics: true, compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, jsx: ts.JsxEmit.ReactJSX, ...(tsx ? {} : {}) }, fileName: tsx ? "x.tsx" : "x.ts" }).diagnostics ?? [];

test("a plain page: script tags from the CDN, the body's own entry only for a shaded look, and the element", () => {
  const line = embedCode({ body: "saturn", look: "line" }, "html");
  assert.match(line, /element\/\+esm/);
  assert.doesNotMatch(line, /saturn\/\+esm/);
  const shaded = embedCode({ body: "saturn", look: "painted" }, "html");
  assert.match(shaded, /saturn\/\+esm/);
  assert.match(shaded, /<wakusei-body body="saturn" look="painted"><\/wakusei-body>/);
  assert.match(embedCode({ body: "io", look: "realistic", time: "now", moons: true }, "html"), /moons-jupiter\/\+esm/);
  assert.match(embedCode({ body: "jupiter", look: "realistic", time: "now", moons: true }, "html"), /time="now" moons>/);
  assert.doesNotMatch(embedCode({ body: "jupiter", look: "realistic", moons: true }, "html"), /moons/, "moons need a date");
  assert.match(embedCode({ body: "mars", look: "line", size: 240 }, "html"), /size="240"/);
});

test("portrait snippets preserve their star numbers and omit a Solar System look import for a star-only scene", () => {
  const star = { name: "光 ~ A!", temperatureK: 5200, radiusSun: 0.72, luminosityClass: "V" as const };
  const scene = encodeScene({ ...addStar(defaultPortrait(), star), look: "painted" });
  const html = portraitCode({ scene }, "html");
  assert.match(html, /<wakusei-portrait scene="star:/);
  assert.doesNotMatch(html, /bodies\/sun/);
  const iframe = portraitCode({ scene }, "iframe");
  const url = new URL(/src="([^"]+)"/.exec(iframe)![1]!);
  assert.deepEqual(decodeScene(url.searchParams.get("scene")!).items[0]?.star, star);
  for (const kind of EMBED_KINDS) {
    if (kind !== "iframe") assert.ok(portraitCode({ scene }, kind).includes(scene), kind);
  }
});

test("every body's entry point exists in the package", async () => {
  const pkg = (await import("../package.json", { with: { type: "json" } })).default as { exports: Record<string, unknown> };
  for (const id of BODY_IDS) assert.ok(`./${entryOf(id)}` in pkg.exports, `${id}: ./${entryOf(id)}`);
});

test("the ES module and the Angular component are valid TypeScript, and the Angular template parses", () => {
  for (const o of CHOICES) {
    assert.deepEqual(syntax(embedCode(o, "module")).map((d) => ts.flattenDiagnosticMessageText(d.messageText, "\n")), [], JSON.stringify(o));
    const angular = embedCode(o, "angular");
    assert.deepEqual(syntax(angular).map((d) => ts.flattenDiagnosticMessageText(d.messageText, "\n")), [], JSON.stringify(o));
    const template = /template: `([^`]*)`/.exec(angular)![1]!;
    const parsed = parseTemplate(template, "planet.component.ts");
    assert.deepEqual(parsed.errors ?? [], []);
    assert.ok(parsed.nodes.length >= 1);
  }
});

test("the React component builds and renders the element with its attributes", async () => {
  const dir = new URL("../.cache/embed-test/", import.meta.url);
  mkdirSync(dir, { recursive: true });
  try {
    for (const [i, o] of CHOICES.entries()) {
      const source = new URL(`planet${i}.tsx`, dir).pathname;
      writeFileSync(source, `declare module "react" { namespace JSX { interface IntrinsicElements { "wakusei-body": any } } }\n${embedCode(o, "react")}`);
      const out = new URL(`planet${i}.mjs`, dir).pathname;
      await build({ entryPoints: [source], outfile: out, bundle: true, format: "esm", platform: "node", jsx: "automatic", external: ["@johnmorrisdotca/wakusei-planets/*", "react", "react/*"], logLevel: "silent" });
      const { renderToStaticMarkup } = await import("react-dom/server");
      const { createElement } = await import("react");
      const mod = (await import(`${out}?${i}`)) as { Planet: () => unknown };
      const html = renderToStaticMarkup(createElement(mod.Planet as never));
      assert.match(html, new RegExp(`<wakusei-body body="${o.body}"`), html);
      assert.match(html, new RegExp(`look="${o.look ?? "realistic"}"`), html);
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("the Vue component compiles, script and template, and names the element", () => {
  for (const o of CHOICES) {
    const { descriptor, errors } = parse(embedCode(o, "vue"));
    assert.deepEqual(errors, []);
    const script = compileScript(descriptor, { id: "planet" });
    assert.match(script.content, /onMounted/);
    const template = compileTemplate({ source: descriptor.template!.content, filename: "Planet.vue", id: "planet" });
    assert.deepEqual(template.errors, []);
    assert.match(template.code, /wakusei-body/);
  }
});

test("the Svelte component compiles", () => {
  for (const o of CHOICES) {
    const result = compile(embedCode(o, "svelte"), { filename: "Planet.svelte", generate: "client" });
    assert.equal(result.warnings.filter((w) => w.code !== "custom_element_props_identifier").length, 0, JSON.stringify(o));
    assert.match(result.js.code, /wakusei-body/);
  }
});

test("the iframe points at the demo's embed page with the same names the page reads", () => {
  const code = embedCode({ body: "jupiter", look: "painted", time: "2026-11-02T12:00:00.000Z", moons: true, turn: 8, size: 400 }, "iframe", { site: "https://example.com/w/" });
  const src = /src="([^"]+)"/.exec(code)![1]!.replace(/&amp;/g, "&");
  const url = new URL(src);
  assert.equal(url.origin + url.pathname, "https://example.com/w/embed.html");
  assert.equal(url.searchParams.get("body"), "jupiter");
  assert.equal(url.searchParams.get("look"), "painted");
  assert.equal(url.searchParams.get("moons"), "1");
  assert.equal(url.searchParams.get("turn"), "8");
  assert.match(code, /width="400"/);
});

test("both ways of drawing the Sun keep a requested cut and its language in the embed", () => {
  const sun = stellarExample("Sun")!.numbers;
  const options: EmbedOptions = { body: "sun", look: "line", lang: "ja" };
  for (const choice of [options, { ...options, star: sun }]) {
    assert.doesNotMatch(embedCode(choice), /cutaway|lang="ja"/);
    const cut = { ...choice, cutaway: "quarter" } as const;
    const html = embedCode(cut);
    assert.match(html, /cutaway="quarter" lang="ja"/);
    const iframe = embedCode(cut, "iframe");
    const params = new URL(/src="([^"]+)"/.exec(iframe)![1]!.replace(/&amp;/g, "&")).searchParams;
    assert.equal(params.get("cutaway"), "quarter");
    assert.equal(params.get("lang"), "ja");
    assert.match(iframe, /width="320"\s+height="760"/);
  }
  assert.doesNotMatch(embedCode({ ...options, star: { ...sun, radiusSun: 2 }, cutaway: "quarter" }), /cutaway|lang="ja"/);
});

test("stellar cutaway snippets carry the model, cut size and legend language", () => {
  const example = stellarExample("mesa-giant-tip")!;
  const options: EmbedOptions = { body: "sun", star: { ...example.numbers, name: example.id }, look: "line", cutaway: "half", lang: "ja" };
  const html = embedCode(options, "html");
  const iframe = embedCode(options, "iframe");
  const params = new URL(/src="([^"]+)"/.exec(iframe)![1]!.replace(/&amp;/g, "&")).searchParams;
  for (const [name, value] of [["star", example.id], ["cutaway", "half"], ["lang", "ja"]]) {
    assert.ok(html.includes(`${name}="${value}"`), name);
    assert.equal(params.get(name), value);
  }
  assert.match(iframe, /width="320"\s+height="640"/);
  assert.doesNotMatch(embedCode({ ...options, star: { ...example.numbers, name: "Custom" } }), /cutaway|lang="ja"/);
  const french = { ...options, lang: "fr" } as const;
  assert.ok(embedCode(french, "html").includes('lang="fr"'));
  assert.equal(new URL(/src="([^"]+)"/.exec(embedCode(french, "iframe"))![1]!.replace(/&amp;/g, "&")).searchParams.get("lang"), "fr");
  assert.doesNotMatch(embedCode({ ...french, lang: "en" }, "html"), /lang=/);
});

test("a solar-mass embed reserves space for a cut only when its profile is available", () => {
  const name = "mesa-solar-zams";
  const profile = stellarExample(name);
  const star = { ...(profile?.numbers ?? { temperatureK: 5772, radiusSun: 1 }), name };
  const options: EmbedOptions = { body: "sun", star, look: "line", cutaway: "quarter", lang: "ja" };
  const html = embedCode(options);
  const iframe = embedCode(options, "iframe");
  if (profile === undefined) {
    assert.doesNotMatch(html, /cutaway|lang="ja"/);
    assert.doesNotMatch(iframe, /cutaway|lang=ja/);
    assert.match(iframe, /width="320"\s+height="320"/);
  } else {
    assert.match(html, /cutaway="quarter"/);
    assert.match(iframe, /cutaway=quarter/);
    assert.match(iframe, /width="320"\s+height="640"/);
  }
});

test("there is a snippet for every kind, and the credit names what is used", () => {
  for (const kind of EMBED_KINDS) assert.ok(embedCode({ body: "mars", look: "painted" }, kind).includes("mars"), kind);
  assert.match(embedCredit({ body: "mars", look: "painted" }), /public domain/);
  assert.match(embedCredit({ body: "mars", look: "realistic" }), /public domain/);
  assert.doesNotMatch(embedCredit({ body: "mars", look: "line" }), /public domain/);
  assert.doesNotMatch(embedCredit({ body: "mars", look: "illustrated" }), /public domain/);
  assert.match(embedCredit({ body: "earth", look: "painted" }), /Blue Marble/);
  assert.doesNotMatch(embedCredit({ body: "mars", look: "painted" }), /CC BY/);
  assert.match(embedCredit({ body: "jupiter", look: "painted" }), /NASA \/ JPL \/ Space Science Institute \(public domain\)/);
  assert.doesNotMatch(embedCredit({ body: "jupiter", look: "painted" }), /CC BY|Nestaeric|Changes made/);
  assert.match(embedCredit({ body: "uranus", look: "painted" }), /NestaEric/);
  assert.match(embedCredit({ body: "uranus", look: "painted" }), /CC BY 4.0/);
  assert.match(embedCredit({ body: "uranus", look: "painted" }), /Changes made/);
  assert.match(embedCredit({ body: "mercury", look: "realistic" }), /Shady Tex/);
});

test("filtered moon settings survive both the element and iframe forms", () => {
  const options: EmbedOptions = {
    body: "jupiter", moons: "all", moonOrbits: false,
    moonFilter: { status: "provisional", size: "estimated", group: "ananke", direction: "retrograde", discovered: { from: 2000, to: 2026 } },
  };
  const html = embedCode(options, "html");
  const iframe = embedCode(options, "iframe");
  const params = new URL(/src="([^"]+)"/.exec(iframe)![1]!.replace(/&amp;/g, "&")).searchParams;
  for (const [attr, value] of [["moons", "all"], ["moon-orbits", "off"], ["moon-status", "provisional"], ["moon-size-class", "estimated"], ["moon-group", "ananke"], ["moon-direction", "retrograde"], ["moon-discovered", "2000..2026"]] as const) {
    assert.ok(html.includes(`${attr}="${value}"`), attr);
    assert.equal(params.get(attr), value);
  }
});

for (const id of BODY_IDS) {
  test(`the embed credit for ${id} names that body's picture, in English, Japanese and French`, () => {
    const row = PICTURE_CREDITS.find((one) => one.id === id);
    for (const look of ["painted", "realistic"] as const) {
      const en = embedCredit({ body: id, look, lang: "en" });
      const ja = embedCredit({ body: id, look, lang: "ja" });
      const fr = embedCredit({ body: id, look, lang: "fr" });
      if (row === undefined) {
        assert.doesNotMatch(en, /Surface pictures/);
        assert.doesNotMatch(en, /CC BY/);
        assert.doesNotMatch(ja, /表面の地図/);
        assert.doesNotMatch(ja, /CC BY/);
      } else {
        assert.ok(en.includes(picturesCredit([id], "en")), en);
        assert.ok(ja.includes(picturesCredit([id], "ja")), ja);
        assert.ok(fr.includes(picturesCredit([id], "fr")) && fr.includes("Tailles, inclinaison et rotation"), fr);
        if (row.licence === "CC BY 4.0") {
          assert.match(en, /CC BY 4.0/);
          assert.match(en, /Changes made/);
          assert.match(ja, /変更/);
        } else {
          assert.doesNotMatch(en, /CC BY/);
          assert.match(en, /public domain/);
          assert.match(ja, /パブリックドメイン/);
          assert.doesNotMatch(ja, /CC BY/);
        }
      }
    }
    assert.doesNotMatch(embedCredit({ body: id, look: "line" }), /Surface pictures|CC BY/);
    assert.doesNotMatch(embedCredit({ body: id, look: "illustrated" }), /Surface pictures|CC BY/);
  });
}
