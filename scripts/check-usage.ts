// Every way of using the package that the guides and the README show, run against the package as npm packs it: the files in examples/ are copied beside a copy of the
// packed package (.usage/node_modules/@johnmorrisdotca/wakusei-planets) and each one is built, type-checked or run, and the ones with a page are opened in a browser,
// which must show a body. The guides and the README must hold these files' text, word for word, so what a reader copies is what was tested.
// `pnpm test:usage` (builds the package and the site first). One browser, one page at a time.
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { extname, join, relative } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium, type Browser, type Page } from "@playwright/test";
import { acquireBrowserLock, SOFTWARE_GL_ARGS } from "@johnmorrisdotca/kazoku-ui/testing";
import { build as esbuild } from "esbuild";

const root = fileURLToPath(new URL("..", import.meta.url));
const at = (...parts: string[]) => join(root, ...parts);
const usage = at(".usage");
const NAME = "@johnmorrisdotca/wakusei-planets";
const require = createRequire(import.meta.url);

/** Run a program and, if it fails, say what it printed. */
const sh = (program: string, args: string[], cwd: string): string => {
  try {
    return execFileSync(program, args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  } catch (error) {
    const out = error as { stdout?: string; stderr?: string };
    throw new Error(`${program} ${args.join(" ")} failed:\n${out.stdout ?? ""}${out.stderr ?? ""}`);
  }
};

const args = process.argv.slice(2);
const withoutBrowser = args.includes("--no-browser");
const only = args.filter((arg) => arg !== "--no-browser");
const remaining = new Set(only);
let browser: Promise<Browser> | undefined;
let lock: Awaited<ReturnType<typeof acquireBrowserLock>> | undefined;
let skippedBrowser = 0;
const results: string[] = [];
const failures: string[] = [];
const step = async (name: string, run: () => Promise<void> | void): Promise<void> => {
  if (only.length > 0 && !only.includes(name)) return;
  remaining.delete(name);
  const started = Date.now();
  const skippedBefore = skippedBrowser;
  try {
    await run();
    if (skippedBrowser > skippedBefore) results.push(`SKIP ${name} (browser checks)`);
    else results.push(`ok   ${name} (${((Date.now() - started) / 1000).toFixed(1)} s)`);
  } catch (error) {
    failures.push(`${name}: ${error instanceof Error ? (error.stack ?? error.message) : String(error)}`);
    results.push(`FAIL ${name}`);
  }
  console.log(results[results.length - 1]);
};

// 1. The package as npm packs it, installed beside the examples.
rmSync(usage, { recursive: true, force: true });
mkdirSync(usage, { recursive: true });
const packed = JSON.parse(execFileSync("npm", ["pack", "--json", "--pack-destination", usage], { cwd: root, encoding: "utf8" })) as { filename: string }[];
const tarball = join(usage, packed[0]!.filename);
const installed = join(usage, "node_modules", "@johnmorrisdotca", "wakusei-planets");
mkdirSync(installed, { recursive: true });
execFileSync("tar", ["-xzf", tarball, "-C", installed, "--strip-components=1"]);
cpSync(at("examples"), join(usage, "examples"), { recursive: true });
const examples = (name: string) => join(usage, "examples", name);

// 2. A page that is a folder of built files, served to the browser without a port.
const TYPES: Record<string, string> = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".webp": "image/webp" };
const serve = async (page: Page, origin: string, folder: string, prefix = ""): Promise<void> => {
  await page.route(`${origin}${prefix}/**`, (route) => {
    const pathname = new URL(route.request().url()).pathname.slice(prefix.length);
    const file = join(folder, decodeURIComponent(pathname.endsWith("/") ? `${pathname}index.html` : pathname));
    if (!existsSync(file)) return route.fulfill({ status: 404, body: "" });
    return route.fulfill({ body: readFileSync(file), contentType: TYPES[extname(file)] ?? "application/octet-stream" });
  });
};

const opened = async (run: (page: Page, errors: string[]) => Promise<void>): Promise<void> => {
  if (withoutBrowser) {
    skippedBrowser++;
    return;
  }
  browser ??= acquireBrowserLock().then((acquired) => {
    lock = acquired;
    return chromium.launch({ args: [...SOFTWARE_GL_ARGS] });
  });
  const context = await (await browser).newContext({ viewport: { width: 800, height: 700 }, reducedMotion: "reduce" });
  const page = await context.newPage();
  const errors: string[] = [];
  // The package's pictures come from the CDN at its own version, and a release commit names a version that is not on npm yet: answer them from the files in this checkout, so the test never depends on the network or on a publish. A step that routes the CDN itself comes later and so is asked first.
  await page.route(/^https:\/\/cdn\.jsdelivr\.net\/(npm|gh)\/@?johnmorrisdotca\/wakusei-planets@.*\.webp$/, (route) => {
    const picture = new URL(route.request().url()).pathname.split("/").pop() ?? "";
    return existsSync(at("textures", picture)) ? route.fulfill({ body: readFileSync(at("textures", picture)), contentType: "image/webp" }) : route.fulfill({ status: 404, body: "" });
  });
  page.on("pageerror", (error) => errors.push(String(error)));
  page.on("console", (message) => message.type() === "error" && errors.push(`${message.text()} (${message.location().url || "no url"})`));
  page.on("response", (response) => response.status() >= 400 && errors.push(`${response.status()} ${response.request().method()} ${response.url()} (asked for as a ${response.request().resourceType()})`));
  try {
    await run(page, errors);
  } finally {
    await context.close();
  }
  if (errors.length > 0) throw new Error(`the page reported errors:\n${errors.join("\n")}`);
};

/** The body is drawn: an <svg> with its outline and features in the element's shadow root. */
const seesGlobe = async (page: Page, selector = "wakusei-body"): Promise<void> => {
  await page.locator(selector).first().waitFor({ state: "attached", timeout: 20_000 });
  await page.waitForFunction((css) => (document.querySelector(css)?.shadowRoot?.querySelectorAll("svg path, svg ellipse").length ?? 0) > 5, selector, { timeout: 20_000 });
};

// 3. A bundle of one entry, as a CDN's bundler (jsDelivr's /+esm) or a bundler of your own makes it, to stand in for a CDN's answer.
const bundles = new Map<string, string>();
const bundleOf = async (entry: string): Promise<string> => {
  const found = bundles.get(entry);
  if (found !== undefined) return found;
  const out = await esbuild({ entryPoints: [entry], bundle: true, format: "esm", write: false, minify: true, absWorkingDir: root, logLevel: "silent" });
  const text = out.outputFiles[0]!.text;
  bundles.set(entry, text);
  return text;
};
const modules = (name: string) => join(installed, "dist", name);

/** unpkg's `?module`: a file of the package with its bare imports made into unpkg addresses, and a dependency's own bundle. */
const unpkgAnswer = async (pathname: string): Promise<string | null> => {
  const own = /^\/@johnmorrisdotca\/wakusei-planets(?:@[^/]+)?\/(.+)$/.exec(pathname);
  if (own) {
    const file = join(installed, own[1]!);
    if (!existsSync(file)) return null;
    return readFileSync(file, "utf8")
      .replace(/(from\s+|import\s*\(?\s*)"([^./"][^"]*)"/g, (_, lead: string, bare: string) => `${lead}"https://unpkg.com/${bare}?module"`)
      .replace(/(from\s+|import\s*\(?\s*)"(\.[^"?]*)"/g, (_, lead: string, relative: string) => `${lead}"${relative}?module"`);
  }
  const dependency = decodeURIComponent(pathname.slice(1)).replace(/@[\d.]+(?=\/|$)/, "");
  try {
    return await bundleOf(require.resolve(dependency, { paths: [root] }).replace(/\\/g, "/"));
  } catch {
    return null;
  }
};

const pageOf = (file: string) => readFileSync(file, "utf8");

await step("readme", () => {
  // The TypeScript and JavaScript blocks of the README and of the guides that hold the rest of its examples: each one is type-checked, and run unless it says `no-run` (it needs a browser).
  const folder = join(usage, "readme");
  mkdirSync(folder, { recursive: true });
  const pages = ["README.md", "docs/guides/tour-looks.md", "docs/guides/tour-views.md", "docs/guides/reference.md", "docs/guides/versions-and-limits.md"];
  const blocks = pages.flatMap((page) => [...readFileSync(at(page), "utf8").matchAll(/^```(ts|js|mjs)( [^\n]*)?\n([\s\S]*?)^```$/gm)]);
  if (blocks.length < 3) throw new Error("the README has no code blocks to check");
  const names = blocks.map((block, index) => {
    const name = `block-${index + 1}.${block[1] === "ts" ? "ts" : "mjs"}`;
    // A block that only shows a call leaves its value unused; making it a module keeps the files apart.
    writeFileSync(join(folder, name), `${block[3]}\nexport {};\n`);
    return { name, run: !(block[2] ?? "").includes("no-run") };
  });
  writeFileSync(join(folder, "tsconfig.json"), JSON.stringify({ compilerOptions: { target: "ES2022", module: "esnext", moduleResolution: "bundler", strict: true, noEmit: true, allowImportingTsExtensions: true, lib: ["es2023", "dom", "dom.iterable"], types: [], skipLibCheck: true }, include: names.filter((one) => one.name.endsWith(".ts")).map((one) => one.name) }));
  sh(process.execPath, [require.resolve("typescript/bin/tsc"), "-p", join(folder, "tsconfig.json")], usage);
  for (const one of names) if (one.run) sh(process.execPath, [join(folder, one.name)], usage);
});

await step("node", () => {
  const out = execFileSync(process.execPath, [join(examples("node"), "server.mjs")], { cwd: usage, encoding: "utf8" }).trim();
  if (!/^true -?\d+$/.test(out)) throw new Error(`unexpected output: ${out}`);
});

await step("typescript", () => {
  writeFileSync(join(examples("typescript"), "tsconfig.json"), JSON.stringify({ compilerOptions: { target: "ES2022", module: "esnext", moduleResolution: "bundler", strict: true, noEmit: true, lib: ["es2023", "dom", "dom.iterable"], types: [], skipLibCheck: true }, include: ["index.ts"] }));
  execFileSync(process.execPath, [require.resolve("typescript/bin/tsc"), "-p", join(examples("typescript"), "tsconfig.json")], { cwd: usage, stdio: "pipe" });
  // The same file, run: types are erased, so it is plain JavaScript to Node.
  const run = execFileSync(process.execPath, [join(examples("typescript"), "index.ts")], { cwd: usage, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  if (!/^true Jupiter io/m.test(run)) throw new Error(`unexpected output: ${run}`);
});

await step("cdn-jsdelivr", async () => {
  await opened(async (page) => {
    await page.route("https://cdn.jsdelivr.net/**", async (route) => {
      const { pathname } = new URL(route.request().url());
      if (pathname !== "/npm/@johnmorrisdotca/wakusei-planets/element/+esm") return route.fulfill({ status: 404, body: "" });
      return route.fulfill({ body: await bundleOf(modules("element.js")), contentType: "text/javascript" });
    });
    await page.route("https://page.test/**", (route) => route.fulfill({ body: pageOf(join(examples(""), "cdn-jsdelivr.html")), contentType: "text/html" }));
    await page.goto("https://page.test/");
    await seesGlobe(page);
    if ((await page.locator("wakusei-body").getAttribute("body")) !== "saturn") throw new Error("the element lost its attributes");
    // the line drawing zooms by itself, up to 50x
    const zoomed = await page.locator("wakusei-body").evaluate((el) => {
      let zoom = 1;
      el.addEventListener("wakusei-view", (event) => (zoom = (event as CustomEvent<{ zoom: number }>).detail.zoom));
      const box = el.getBoundingClientRect();
      for (let at = 0; at < 40; at += 1) el.dispatchEvent(new WheelEvent("wheel", { deltaY: -2000, ctrlKey: true, clientX: box.x + box.width / 2, clientY: box.y + box.height / 2, bubbles: true, cancelable: true, composed: true }));
      return zoom;
    });
    if (Math.abs(zoomed - 50) > 0.01) throw new Error(`the line drawing zoomed to ${zoomed}, not 50`);
  });
});

await step("earth-without-chikyu", async () => {
  // chikyu-earth is an optional peer: a project without it must still build /earth and draw the Earth's line look (this package's own outline).
  const absent = { name: "no-chikyu", setup: (b: import("esbuild").PluginBuild) => b.onResolve({ filter: /^@johnmorrisdotca\/chikyu-earth/ }, (a) => ({ errors: [{ text: `${a.path} is not installed` }] })) };
  const out = await esbuild({ stdin: { contents: `import "@johnmorrisdotca/wakusei-planets/element"; import "@johnmorrisdotca/wakusei-planets/earth";`, resolveDir: usage }, bundle: true, format: "esm", write: false, absWorkingDir: root, logLevel: "silent", plugins: [absent] });
  await opened(async (page) => {
    const told: string[] = [];
    page.on("console", (message) => message.type() === "info" && told.push(message.text()));
    await page.route("https://page.test/**", (route) => {
      const { pathname } = new URL(route.request().url());
      if (pathname === "/main.js") return route.fulfill({ body: out.outputFiles[0]!.text, contentType: "text/javascript" });
      return route.fulfill({ body: `<!doctype html><wakusei-body body="earth" look="line" size="300"></wakusei-body><script type="module" src="/main.js"></script>`, contentType: "text/html" });
    });
    await page.goto("https://page.test/");
    await page.waitForFunction(() => {
      const root = document.querySelector("wakusei-body")?.shadowRoot;
      return root !== null && root !== undefined && root.querySelector("chikyu-earth") === null && root.querySelectorAll("svg path, svg ellipse").length > 0;
    }, undefined, { timeout: 20_000 });
    // and the page's console says why, once (after a short grace for an element that is a moment behind)
    const start = Date.now();
    while (told.length === 0 && Date.now() - start < 6000) await page.waitForTimeout(200);
    if (told.length !== 1 || !told[0]!.includes("chikyu-earth's element is not on the page")) throw new Error(`the console was told ${JSON.stringify(told)}, not the one message about chikyu-earth`);
  });
});

await step("cdn-unpkg", async () => {
  await opened(async (page) => {
    await page.route("https://unpkg.com/**", async (route) => {
      const { pathname, searchParams } = new URL(route.request().url());
      if (!searchParams.has("module")) return route.fulfill({ status: 404, body: "" });
      const body = await unpkgAnswer(pathname);
      return body === null ? route.fulfill({ status: 404, body: "" }) : route.fulfill({ body, contentType: "text/javascript" });
    });
    await page.route("https://page.test/**", (route) => route.fulfill({ body: pageOf(join(examples(""), "cdn-unpkg.html")), contentType: "text/html" }));
    await page.goto("https://page.test/");
    await seesGlobe(page);
  });
});

await step("cdn-realistic", async () => {
  await opened(async (page) => {
    await page.route("https://cdn.jsdelivr.net/**", async (route) => {
      const { pathname } = new URL(route.request().url());
      if (pathname === "/npm/@johnmorrisdotca/wakusei-planets/element/+esm") return route.fulfill({ body: await bundleOf(modules("element.js")), contentType: "text/javascript" });
      if (pathname === "/npm/@johnmorrisdotca/wakusei-planets/jupiter/+esm") return route.fulfill({ body: await bundleOf(modules("bodies/jupiter.js")), contentType: "text/javascript" });
      const picture = pathname.split("/").pop() ?? "";
      if (picture.endsWith(".webp") && existsSync(at("textures", picture))) return route.fulfill({ body: readFileSync(at("textures", picture)), contentType: "image/webp" });
      return route.fulfill({ status: 404, body: "" });
    });
    await page.route("https://page.test/**", (route) => route.fulfill({ body: pageOf(join(examples(""), "cdn-realistic.html")), contentType: "text/html" }));
    await page.goto("https://page.test/");
    await page.locator("wakusei-body[data-state=live]").waitFor({ timeout: 60_000 });
    // the element zooms by itself: Ctrl and the wheel, with no controls on the page, up to its own limit and no further (Jupiter's soft 2048 picture and generic detail: 9.6x)
    const zoomed = await page.locator("wakusei-body").evaluate((el) => {
      let zoom = 1;
      el.addEventListener("wakusei-view", (event) => (zoom = (event as CustomEvent<{ zoom: number }>).detail.zoom));
      const box = el.getBoundingClientRect();
      for (let at = 0; at < 40; at += 1) el.dispatchEvent(new WheelEvent("wheel", { deltaY: -2000, ctrlKey: true, clientX: box.x + box.width / 2, clientY: box.y + box.height / 2, bubbles: true, cancelable: true, composed: true }));
      return zoom;
    });
    if (Math.abs(zoomed - 9.6) > 0.01) throw new Error(`the shaded body zoomed to ${zoomed}, not 9.6`);
  });
});

await step("space", async () => {
  await opened(async (page) => {
    await page.route("https://cdn.jsdelivr.net/**", async (route) => {
      const { pathname } = new URL(route.request().url());
      if (pathname === "/npm/@johnmorrisdotca/wakusei-planets/space/element/+esm") return route.fulfill({ body: await bundleOf(modules("space/element.js")), contentType: "text/javascript" });
      const picture = pathname.split("/").pop() ?? "";
      if (picture.endsWith(".webp") && existsSync(at("textures", picture))) return route.fulfill({ body: readFileSync(at("textures", picture)), contentType: "image/webp" });
      return route.fulfill({ status: 404, body: "" });
    });
    await page.route("https://page.test/**", (route) => route.fulfill({ body: pageOf(join(examples(""), "space.html")), contentType: "text/html" }));
    await page.goto("https://page.test/");
    await page.locator("wakusei-space[data-state=live]").waitFor({ timeout: 60_000 });
  });
});

await step("asteroids", async () => {
  await opened(async (page) => {
    await page.route("https://cdn.jsdelivr.net/**", async (route) => {
      const { pathname } = new URL(route.request().url());
      if (pathname === "/npm/@johnmorrisdotca/wakusei-planets/space/element/+esm") return route.fulfill({ body: await bundleOf(modules("space/element.js")), contentType: "text/javascript" });
      const picture = pathname.split("/").pop() ?? "";
      if (picture.endsWith(".webp") && existsSync(at("textures", picture))) return route.fulfill({ body: readFileSync(at("textures", picture)), contentType: "image/webp" });
      return route.fulfill({ status: 404, body: "" });
    });
    await page.route("https://page.test/**", (route) => route.fulfill({ body: pageOf(join(examples(""), "asteroids.html")), contentType: "text/html" }));
    await page.goto("https://page.test/");
    await page.locator("wakusei-space[data-state=live]").waitFor({ timeout: 60_000 });
    await page.waitForFunction(() => {
      const el = document.querySelector("wakusei-space") as (HTMLElement & { stats?: { asteroids?: { placed: number } } }) | null;
      return el?.stats?.asteroids?.placed === 101;
    }, undefined, { timeout: 60_000 });
  });
});

await step("controls", async () => {
  await opened(async (page) => {
    await page.route("https://cdn.jsdelivr.net/**", async (route) => {
      const { pathname } = new URL(route.request().url());
      if (pathname === "/npm/@johnmorrisdotca/wakusei-planets/element/+esm") return route.fulfill({ body: await bundleOf(modules("element.js")), contentType: "text/javascript" });
      if (pathname === "/npm/@johnmorrisdotca/kazoku-ui/view-controls/define/+esm") return route.fulfill({ body: await bundleOf(require.resolve("@johnmorrisdotca/kazoku-ui/view-controls/define", { paths: [root] })), contentType: "text/javascript" });
      return route.fulfill({ status: 404, body: "" });
    });
    await page.route("https://page.test/**", (route) => route.fulfill({ body: pageOf(join(examples(""), "controls.html")), contentType: "text/html" }));
    await page.goto("https://page.test/");
    await seesGlobe(page);
    await page.locator("kazoku-view-controls .bar").waitFor({ timeout: 20_000 });
    const before = await page.locator("wakusei-body").evaluate((el) => el.shadowRoot?.innerHTML ?? "");
    await page.locator("#planet").focus();
    for (let at = 0; at < 4; at += 1) await page.keyboard.press("ArrowRight");
    await page.waitForFunction((was) => document.querySelector("wakusei-body")?.shadowRoot?.innerHTML !== was, before, { timeout: 10_000 });
  });
});

await step("iframe", async () => {
  if (!existsSync(at("site", "embed.html"))) throw new Error("site/ is not built: `pnpm test:usage` builds it");
  await opened(async (page) => {
    await serve(page, "https://johnmorrisdotca.github.io", at("site"), "/wakusei-planets");
    await page.route("https://page.test/**", (route) => route.fulfill({ body: pageOf(join(examples(""), "iframe.html")), contentType: "text/html" }));
    await page.goto("https://page.test/");
    const frame = page.frameLocator("iframe");
    await frame.locator("wakusei-body svg").waitFor({ timeout: 20_000 });
    if ((await frame.locator("wakusei-body").getAttribute("body")) !== "saturn") throw new Error("the embed ignored the body");
  });
});

// The bundlers and frameworks: built, then opened.
const { build: viteBuild } = await import("vite");
const viteApp = async (name: string, plugins: unknown[] = []): Promise<void> => {
  const dir = examples(name);
  const out = join(usage, "out", name);
  await viteBuild({ root: dir, plugins: plugins as never[], logLevel: "warn", build: { outDir: out, emptyOutDir: true }, base: "./", configFile: false });
  await opened(async (page) => {
    await serve(page, "https://app.test", out);
    await page.goto("https://app.test/");
    await seesGlobe(page);
  });
};

await step("vite", () => viteApp("vite"));
await step("react", () => viteApp("react"));
await step("vue", async () => viteApp("vue", [(await import("@vitejs/plugin-vue")).default()]));
await step("svelte", async () => viteApp("svelte", [(await import("@sveltejs/vite-plugin-svelte")).svelte()]));

await step("react-ssr", async () => {
  const script = join(usage, "ssr-react.tsx");
  writeFileSync(script, `import { renderToString } from "react-dom/server";\nimport { WakuseiBody } from "./examples/react/WakuseiBody";\nconst html = renderToString(<WakuseiBody />);\nif (!html.includes("<wakusei-body")) throw new Error("no element in " + html);\nconsole.log(html);\n`);
  const out = join(usage, "ssr-react.mjs");
  await esbuild({ entryPoints: [script], outfile: out, bundle: true, platform: "node", format: "esm", jsx: "automatic", absWorkingDir: root, logLevel: "silent", external: ["react", "react-dom"], splitting: false });
  const html = execFileSync(process.execPath, [out], { cwd: root, encoding: "utf8" });
  if (!html.includes('body="saturn"')) throw new Error(`the server render lost the attributes: ${html}`);
});

await step("webpack", async () => {
  const { default: webpack } = await import("webpack");
  const dir = examples("webpack");
  const config = (await import(pathToFileURL(join(dir, "webpack.config.mjs")).href)).default as Record<string, unknown>;
  const stats = await new Promise<import("webpack").Stats>((resolve, reject) => {
    webpack({ ...config, context: dir, output: { ...(config["output"] as object), path: join(usage, "out", "webpack") } } as import("webpack").Configuration, (error, result) => (error || !result ? reject(error ?? new Error("no result")) : resolve(result)));
  });
  if (stats.hasErrors()) throw new Error(stats.toString({ colors: false, errors: true }));
  const out = join(usage, "out", "webpack");
  writeFileSync(join(out, "index.html"), `<!doctype html><html><body><script src="main.js"></script></body></html>`);
  await opened(async (page) => {
    await serve(page, "https://app.test", out);
    await page.goto("https://app.test/");
    await seesGlobe(page);
  });
});

await step("angular", async () => {
  const dir = examples("angular");
  const out = join(usage, "out", "angular");
  writeFileSync(join(dir, "tsconfig.json"), JSON.stringify({ compilerOptions: { target: "ES2022", module: "esnext", experimentalDecorators: true, useDefineForClassFields: false } }));
  await esbuild({ entryPoints: [join(dir, "main.ts")], outdir: out, bundle: true, splitting: true, format: "esm", tsconfig: join(dir, "tsconfig.json"), absWorkingDir: root, logLevel: "silent", minify: true });
  writeFileSync(join(out, "index.html"), readFileSync(join(dir, "index.html")));
  await opened(async (page) => {
    await serve(page, "https://app.test", out);
    await page.goto("https://app.test/");
    await seesGlobe(page);
  });
});

// A star drawn from its numbers: every way of putting it in a page.
/** The star is drawn from the numbers it was given, and says so: the label names it and says it is not a photo. */
const seesStar = async (page: Page): Promise<void> => {
  await seesGlobe(page);
  const label = await page.locator("wakusei-body").first().getAttribute("aria-label");
  if (!/Betelgeuse/.test(label ?? "") || !/not a photo/.test(label ?? "")) throw new Error(`the star's label is wrong: ${label}`);
};

await step("door-node", () => {
  const out = execFileSync(process.execPath, [join(examples("door"), "source.mjs")], { cwd: usage, encoding: "utf8" }).trim().split("\n");
  if (out.length !== 4 || !/^1 small body, 1 left out: Ceres is 2\.\d\d au from the Sun$/.test(out[0]!)) throw new Error(`the source was not read: ${out.join(" | ")}`);
  if (!/CC BY-NC 4\.0; non-commercial/.test(out[1]!)) throw new Error(`the English credit does not say non-commercial beside the licence: ${out[1]}`);
  if (!/CC BY-NC 4\.0、非営利のみ/.test(out[2]!)) throw new Error(`the Japanese credit does not say 非営利のみ beside the licence: ${out[2]}`);
  if (out[3] !== "0 small bodies with the source off") throw new Error(`switching the source off did not bring back the first picture: ${out[3]}`);
});

await step("star-node", () => {
  const out = execFileSync(process.execPath, [join(examples("star"), "node.mjs")], { cwd: usage, encoding: "utf8" }).trim();
  if (!/^#[0-9a-f]{6} true surface,spots,rotation,prominences,glow$/.test(out)) throw new Error(`unexpected output: ${out}`);
});

await step("star-cdn", async () => {
  await opened(async (page) => {
    await page.route("https://cdn.jsdelivr.net/**", async (route) => {
      const { pathname } = new URL(route.request().url());
      if (pathname !== "/npm/@johnmorrisdotca/wakusei-planets/element/+esm") return route.fulfill({ status: 404, body: "" });
      return route.fulfill({ body: await bundleOf(modules("element.js")), contentType: "text/javascript" });
    });
    await page.route("https://page.test/**", (route) => route.fulfill({ body: pageOf(join(examples("star"), "cdn.html")), contentType: "text/html" }));
    await page.goto("https://page.test/");
    await page.locator("wakusei-body[data-state=live]").waitFor({ timeout: 60_000 });
    const label = await page.locator("wakusei-body").getAttribute("aria-label");
    if (!/Betelgeuse/.test(label ?? "") || !/not a photo/.test(label ?? "")) throw new Error(`the star's label is wrong: ${label}`);
    const parts = await page.locator("wakusei-body").evaluate((el) => (el as unknown as { starLook: { parts: { status: string }[] } }).starLook.parts.map((part) => part.status));
    if (!parts.includes("illustrative") || !parts.includes("derived")) throw new Error(`the star does not say what is drawn for looks: ${parts}`);
  });
});

await step("star-iframe", async () => {
  if (!existsSync(at("site", "embed.html"))) throw new Error("site/ is not built: `pnpm test:usage` builds it");
  await opened(async (page) => {
    await serve(page, "https://johnmorrisdotca.github.io", at("site"), "/wakusei-planets");
    await page.route("https://page.test/**", (route) => route.fulfill({ body: pageOf(join(examples("star"), "iframe.html")), contentType: "text/html" }));
    await page.goto("https://page.test/");
    const frame = page.frameLocator("iframe");
    await frame.locator("wakusei-body svg").waitFor({ timeout: 20_000 });
    if ((await frame.locator("wakusei-body").getAttribute("star")) !== "Betelgeuse") throw new Error("the embed ignored the star");
    if ((await frame.locator("wakusei-body").getAttribute("temperature-k")) !== "3650") throw new Error("the embed ignored the star's numbers");
  });
});

const starApp = async (name: string, plugins: unknown[] = []): Promise<void> => {
  const dir = examples(`star/${name}`);
  const out = join(usage, "out", "star", name);
  await viteBuild({ root: dir, plugins: plugins as never[], logLevel: "warn", build: { outDir: out, emptyOutDir: true }, base: "./", configFile: false });
  await opened(async (page) => {
    await serve(page, "https://app.test", out);
    await page.goto("https://app.test/");
    await seesStar(page);
  });
};
await step("star-vite", () => starApp("vite"));
await step("star-react", () => starApp("react"));
await step("star-vue", async () => starApp("vue", [(await import("@vitejs/plugin-vue")).default()]));
await step("star-svelte", async () => starApp("svelte", [(await import("@sveltejs/vite-plugin-svelte")).svelte()]));
await step("star-angular", async () => {
  const dir = examples("star/angular");
  const out = join(usage, "out", "star", "angular");
  writeFileSync(join(dir, "tsconfig.json"), JSON.stringify({ compilerOptions: { target: "ES2022", module: "esnext", experimentalDecorators: true, useDefineForClassFields: false } }));
  await esbuild({ entryPoints: [join(dir, "main.ts")], outdir: out, bundle: true, splitting: true, format: "esm", tsconfig: join(dir, "tsconfig.json"), absWorkingDir: root, logLevel: "silent", minify: true });
  writeFileSync(join(out, "index.html"), readFileSync(join(dir, "index.html")));
  await opened(async (page) => {
    await serve(page, "https://app.test", out);
    await page.goto("https://app.test/");
    await seesStar(page);
  });
});

// The size line-up: every way of putting it in a page.
/** The line-up is drawn on the page's one WebGL context, with the Earth and Jupiter, on Betelgeuse, and carries its zoom slider. */
const seesLineup = async (page: Page): Promise<void> => {
  const lineup = page.locator("wakusei-lineup").first();
  await lineup.waitFor({ state: "attached", timeout: 20_000 });
  await page.waitForFunction(() => document.querySelector("wakusei-lineup")?.getAttribute("data-state") === "live", undefined, { timeout: 90_000 });
  const label = (await lineup.getAttribute("aria-label")) ?? "";
  if (!/Size line-up/.test(label) || !/Betelgeuse/.test(label) || !/Earth/.test(label) || !/Jupiter/.test(label)) throw new Error(`the line-up's label is wrong: ${label}`);
  if ((await lineup.evaluate((el) => (el as unknown as { focused: string }).focused)) !== "betelgeuse") throw new Error("the camera did not start on Betelgeuse");
  if ((await lineup.evaluate((el) => el.shadowRoot?.querySelectorAll("input[type=range]").length)) !== 1) throw new Error("the line-up has no zoom slider");
};

await step("lineup-node", () => {
  const out = execFileSync(process.execPath, [join(examples("lineup"), "node.mjs")], { cwd: usage, encoding: "utf8" }).trim();
  if (out !== "Stephenson 2-18: 2,150 Suns (+710 −290), 1.5 billion km, Fok et al. 2012 · estimated") throw new Error(`unexpected output: ${out}`);
});

await step("lineup-cdn", async () => {
  await opened(async (page) => {
    await page.route("https://cdn.jsdelivr.net/**", async (route) => {
      const { pathname } = new URL(route.request().url());
      if (pathname === "/npm/@johnmorrisdotca/wakusei-planets/lineup/+esm") return route.fulfill({ body: await bundleOf(modules("lineup/element.js")), contentType: "text/javascript" });
      // the Earth's own map, which its look always draws
      const picture = pathname.split("/").pop() ?? "";
      if (picture.endsWith(".webp") && existsSync(at("textures", picture))) return route.fulfill({ body: readFileSync(at("textures", picture)), contentType: "image/webp" });
      return route.fulfill({ status: 404, body: "" });
    });
    await page.route("https://page.test/**", (route) => route.fulfill({ body: pageOf(join(examples("lineup"), "cdn.html")), contentType: "text/html" }));
    await page.goto("https://page.test/");
    await seesLineup(page);
  });
});

await step("lineup-iframe", async () => {
  if (!existsSync(at("site", "embed.html"))) throw new Error("site/ is not built: `pnpm test:usage` builds it");
  await opened(async (page) => {
    await serve(page, "https://johnmorrisdotca.github.io", at("site"), "/wakusei-planets");
    await page.route("https://page.test/**", (route) => route.fulfill({ body: pageOf(join(examples("lineup"), "iframe.html")), contentType: "text/html" }));
    await page.goto("https://page.test/");
    const frame = page.frameLocator("iframe");
    await frame.locator("wakusei-lineup").waitFor({ timeout: 20_000 });
    if ((await frame.locator("wakusei-lineup").getAttribute("stars")) !== "bright") throw new Error("the embed ignored the stars");
    if ((await frame.locator("wakusei-lineup").getAttribute("at")) !== "betelgeuse") throw new Error("the embed ignored where the camera starts");
    await frame.locator("wakusei-lineup[data-state=live]").waitFor({ timeout: 60_000 });
  });
});

await step("sky-bodies-node", () => {
  const out = execFileSync(process.execPath, [join(examples("sky-bodies"), "node.mjs")], { cwd: usage, encoding: "utf8" }).trim();
  if (out !== "Up: moon, venus\nMoon: 46 per cent lit, 27.3 degrees up\nMars: magnitude 1.3, 35 degrees west of the Sun") throw new Error(`unexpected output: ${out}`);
});

await step("sky-node", () => {
  const out = execFileSync(process.execPath, [join(examples("sky"), "node.mjs")], { cwd: usage, encoding: "utf8" }).trim();
  if (out !== "Spring equinox 2026-03-20T14:45Z\nSummer solstice 2026-06-21T08:25Z\nAutumn equinox 2026-09-23T00:05Z\nWinter solstice 2026-12-21T20:50Z\nSunrise 06:26, sunset 16:52\nJupiter opposition 2026-01-10T08:40Z") throw new Error(`unexpected output: ${out}`);
});

await step("plan-node", () => {
  const out = execFileSync(process.execPath, [join(examples("plan"), "node.mjs")], { cwd: usage, encoding: "utf8" }).trim();
  if (out !== "Mars: 1.60 au from the Sun, 46 per cent of the way to the edge (50 au)\nIo: 5.9 Jupiter radii from Jupiter's centre\nThe SVG is an <svg>") throw new Error(`unexpected output: ${out}`);
});

await step("plan-cdn", async () => {
  await opened(async (page) => {
    await page.route("https://cdn.jsdelivr.net/**", async (route) => {
      const { pathname } = new URL(route.request().url());
      if (pathname === "/npm/@johnmorrisdotca/wakusei-planets/plan/element/+esm") return route.fulfill({ body: await bundleOf(modules("plan/element.js")), contentType: "text/javascript" });
      return route.fulfill({ status: 404, body: "" });
    });
    await page.route("https://page.test/**", (route) => route.fulfill({ body: pageOf(join(examples("plan"), "cdn.html")), contentType: "text/html" }));
    await page.goto("https://page.test/");
    await page.waitForFunction(() => document.querySelectorAll("wakusei-plan[data-state=ready]").length === 2, undefined, { timeout: 20_000 });
    const labels = await page.locator("wakusei-plan").evaluateAll((all) => all.map((el) => el.shadowRoot?.querySelector("svg")?.getAttribute("aria-label")));
    if (labels[0] !== "The solar system from above, Mars marked" || labels[1] !== "Jupiter's moons from above its north pole, Io marked") throw new Error(`the plans' labels are wrong: ${labels.join(" | ")}`);
  });
});

await step("flat-node", () => {
  const out = execFileSync(process.execPath, [join(examples("flat"), "node.mjs")], { cwd: usage, encoding: "utf8" }).trim();
  if (out !== "Apollo 11: the Sun is overhead at 103 degrees east, 0 degrees from the equator\nLRO is 113 km up, MRO 244 km\nTianwen-1 has a path to draw: false") throw new Error(`unexpected output: ${out}`);
});

await step("flat-projections-node", () => {
  const out = execFileSync(process.execPath, [join(examples("flat"), "projections.mjs")], { cwd: usage, encoding: "utf8" }).trim();
  const wanted = ["equirectangular: -2.34, 0.33; back at 18.65, -133.80", "mercator: -2.34, 0.33; back at 18.65, -133.80", "sinusoidal: -2.21, 0.33; back at 18.65, -133.80", "mollweide: -2.03, 0.36; back at 18.65, -133.80", "azimuthal: -2.07, 0.97; back at 18.65, -133.80", "18 lines", "800 pixels, the corner is empty"].join("\n");
  if (out !== wanted) throw new Error(`unexpected output: ${out}`);
});

await step("flat-cdn", async () => {
  await opened(async (page) => {
    await page.route("https://cdn.jsdelivr.net/**", async (route) => {
      const { pathname } = new URL(route.request().url());
      // the maps' pictures are answered from this checkout by the page opener's own route
      if (pathname.endsWith(".webp")) return route.fallback();
      if (pathname === "/npm/@johnmorrisdotca/wakusei-planets/flat/define/+esm") return route.fulfill({ body: await bundleOf(modules("flat/define.js")), contentType: "text/javascript" });
      return route.fulfill({ status: 404, body: "" });
    });
    await page.route("https://page.test/**", (route) => route.fulfill({ body: pageOf(join(examples("flat"), "cdn.html")), contentType: "text/html" }));
    await page.goto("https://page.test/");
    await page.waitForFunction(() => document.querySelectorAll("wakusei-flat[data-state=ready]").length === 3, undefined, { timeout: 20_000 });
    const labels = await page.locator("wakusei-flat").evaluateAll((all) => all.map((el) => el.shadowRoot?.querySelector(".dots")?.getAttribute("aria-label")));
    if (labels[0] !== "Flat map of Moon" || labels[1] !== "Flat map of Mars" || labels[2] !== "Flat map of Jupiter") throw new Error(`the maps' labels are wrong: ${labels.join(" | ")}`);
    const drawn = await page.locator("wakusei-flat").evaluateAll((all) => all.map((el) => (el as unknown as { stats: { dots: number; mapLoaded: boolean } }).stats));
    if (!drawn[0]!.mapLoaded || drawn[0]!.dots < 1 || drawn[1]!.dots < 1) throw new Error(`the maps drew no orbiter: ${JSON.stringify(drawn)}`);
    const looks = await page.locator("wakusei-flat").evaluateAll((all) => all.map((el) => (el as unknown as { look: string; lookState: string }).look + "/" + (el as unknown as { lookState: string }).lookState));
    if (looks.join(" ") !== "photo/photo photo/photo map/map") throw new Error(`the maps' looks are wrong: ${looks.join(" ")}`);
  });
});

await step("flat-system-node", () => {
  const out = execFileSync(process.execPath, [join(examples("flat-system"), "node.mjs")], { cwd: usage, encoding: "utf8" }).trim();
  if (out !== "The Tesla Roadster is 1.39 au from the Sun, the Earth 0.99 au\nWith the edge at 50 au, the Earth is 39 per cent of the way out, squeezed, and 2 per cent to scale") throw new Error(`unexpected output: ${out}`);
});

await step("flat-system-cdn", async () => {
  await opened(async (page) => {
    await page.route("https://cdn.jsdelivr.net/**", async (route) => {
      const { pathname } = new URL(route.request().url());
      if (pathname === "/npm/@johnmorrisdotca/wakusei-planets/flat/system/define/+esm") return route.fulfill({ body: await bundleOf(modules("flat/system-define.js")), contentType: "text/javascript" });
      return route.fulfill({ status: 404, body: "" });
    });
    await page.route("https://page.test/**", (route) => route.fulfill({ body: pageOf(join(examples("flat-system"), "cdn.html")), contentType: "text/html" }));
    await page.goto("https://page.test/");
    await page.waitForFunction(() => document.querySelectorAll("wakusei-flat-system[data-state=ready]").length === 2, undefined, { timeout: 20_000 });
    const labels = await page.locator("wakusei-flat-system").evaluateAll((all) => all.map((el) => el.shadowRoot?.querySelector(".dots")?.getAttribute("aria-label")));
    if (labels[0] !== "Flat map of the solar system" || labels[1] !== labels[0]) throw new Error(`the maps' labels are wrong: ${labels.join(" | ")}`);
    const drawn = await page.locator("wakusei-flat-system").evaluateAll((all) => all.map((el) => (el as unknown as { stats: { dots: number }; placeOf(id: string): unknown }).placeOf("roadster") !== null && (el as unknown as { stats: { dots: number } }).stats.dots > 9));
    if (!drawn[0] || !drawn[1]) throw new Error(`the maps did not draw the planets and the Tesla Roadster: ${JSON.stringify(drawn)}`);
  });
});

const lineupApp = async (name: string, plugins: unknown[] = []): Promise<void> => {
  const dir = examples(`lineup/${name}`);
  const out = join(usage, "out", "lineup", name);
  await viteBuild({ root: dir, plugins: plugins as never[], logLevel: "warn", build: { outDir: out, emptyOutDir: true }, base: "./", configFile: false });
  await opened(async (page) => {
    await serve(page, "https://app.test", out);
    await page.goto("https://app.test/");
    await seesLineup(page);
  });
};
await step("lineup-vite", () => lineupApp("vite"));
await step("lineup-react", () => lineupApp("react"));
await step("lineup-vue", async () => lineupApp("vue", [(await import("@vitejs/plugin-vue")).default()]));
await step("lineup-svelte", async () => lineupApp("svelte", [(await import("@sveltejs/vite-plugin-svelte")).svelte()]));
await step("lineup-angular", async () => {
  const dir = examples("lineup/angular");
  const out = join(usage, "out", "lineup", "angular");
  writeFileSync(join(dir, "tsconfig.json"), JSON.stringify({ compilerOptions: { target: "ES2022", module: "esnext", experimentalDecorators: true, useDefineForClassFields: false } }));
  await esbuild({ entryPoints: [join(dir, "main.ts")], outdir: out, bundle: true, splitting: true, format: "esm", tsconfig: join(dir, "tsconfig.json"), absWorkingDir: root, logLevel: "silent", minify: true });
  writeFileSync(join(out, "index.html"), readFileSync(join(dir, "index.html")));
  await opened(async (page) => {
    await serve(page, "https://app.test", out);
    await page.goto("https://app.test/");
    await seesLineup(page);
  });
});

try {
  await browser?.then((running) => running.close(), () => { /* A usage step already reported the launch failure. */ });
} finally {
  lock?.release();
}

for (const name of remaining) failures.push(`Unknown usage check: ${name}`);

// 4. The guides and the README hold what was tested, word for word.
const everything = only.length === 0;
const FILES: Record<string, string[]> = {
  "serve/server.mjs": ["docs/guides/serve-it-yourself.md", "docs/guides/ja/serve-it-yourself.md"],
  "cdn-jsdelivr.html": ["README.md", "docs/guides/html-and-cdn.md", "docs/guides/ja/html-and-cdn.md"],
  "cdn-realistic.html": ["docs/guides/html-and-cdn.md", "docs/guides/ja/html-and-cdn.md"],
  "controls.html": ["README.md", "docs/guides/getting-started.md", "docs/guides/ja/getting-started.md"],
  "cdn-unpkg.html": ["docs/guides/html-and-cdn.md", "docs/guides/ja/html-and-cdn.md"],
  "space.html": ["docs/guides/space-view.md", "docs/guides/ja/space-view.md"],
  "asteroids.html": ["docs/guides/space-view.md", "docs/guides/ja/space-view.md"],
  "iframe.html": ["docs/guides/embed-in-an-iframe.md", "docs/guides/ja/embed-in-an-iframe.md"],
  "vite/main.ts": ["docs/guides/bundlers.md", "docs/guides/ja/bundlers.md"],
  "vite/index.html": ["docs/guides/bundlers.md", "docs/guides/ja/bundlers.md"],
  "webpack/src/index.js": ["docs/guides/bundlers.md", "docs/guides/ja/bundlers.md"],
  "webpack/webpack.config.mjs": ["docs/guides/bundlers.md", "docs/guides/ja/bundlers.md"],
  "react/WakuseiBody.tsx": ["docs/guides/reference.md", "docs/guides/ja/reference.md", "docs/guides/frameworks.md", "docs/guides/ja/frameworks.md"],
  "react/wakusei-body.d.ts": ["docs/guides/frameworks.md", "docs/guides/ja/frameworks.md"],
  "vue/PlanetView.vue": ["docs/guides/frameworks.md", "docs/guides/ja/frameworks.md"],
  "vue/main.ts": ["docs/guides/frameworks.md", "docs/guides/ja/frameworks.md"],
  "svelte/WakuseiBody.svelte": ["docs/guides/frameworks.md", "docs/guides/ja/frameworks.md"],
  "angular/wakusei-body.component.ts": ["docs/guides/frameworks.md", "docs/guides/ja/frameworks.md"],
  "door/source.mjs": ["docs/guides/reference.md", "docs/guides/ja/reference.md", "docs/guides/data-door.md", "docs/guides/ja/data-door.md"],
  "star/cdn.html": ["docs/guides/star-look.md", "docs/guides/ja/star-look.md"],
  "star/iframe.html": ["docs/guides/star-look.md", "docs/guides/ja/star-look.md"],
  "star/node.mjs": ["docs/guides/star-look.md", "docs/guides/ja/star-look.md"],
  "star/vite/main.ts": ["docs/guides/star-look.md", "docs/guides/ja/star-look.md"],
  "star/vite/index.html": ["docs/guides/star-look.md", "docs/guides/ja/star-look.md"],
  "star/react/StarView.tsx": ["docs/guides/star-look.md", "docs/guides/ja/star-look.md"],
  "star/react/wakusei-star.d.ts": ["docs/guides/star-look.md", "docs/guides/ja/star-look.md"],
  "star/vue/StarView.vue": ["docs/guides/star-look.md", "docs/guides/ja/star-look.md"],
  "star/vue/main.ts": ["docs/guides/star-look.md", "docs/guides/ja/star-look.md"],
  "star/svelte/StarView.svelte": ["docs/guides/star-look.md", "docs/guides/ja/star-look.md"],
  "star/angular/star-view.component.ts": ["docs/guides/star-look.md", "docs/guides/ja/star-look.md"],
  "plan/cdn.html": ["docs/guides/plan.md", "docs/guides/ja/plan.md"],
  "plan/node.mjs": ["docs/guides/plan.md", "docs/guides/ja/plan.md"],
  "flat/cdn.html": ["docs/guides/flat.md", "docs/guides/ja/flat.md"],
  "flat/node.mjs": ["docs/guides/flat.md", "docs/guides/ja/flat.md"],
  "flat/projections.mjs": ["docs/guides/flat.md", "docs/guides/ja/flat.md"],
  "flat-system/cdn.html": ["docs/guides/flat-system.md", "docs/guides/ja/flat-system.md"],
  "flat-system/node.mjs": ["docs/guides/flat-system.md", "docs/guides/ja/flat-system.md"],
  "sky-bodies/node.mjs": ["docs/guides/sky-bodies.md", "docs/guides/ja/sky-bodies.md"],
  "sky/node.mjs": ["docs/guides/sky-events.md", "docs/guides/ja/sky-events.md"],
  "lineup/cdn.html": ["docs/guides/size-lineup.md", "docs/guides/ja/size-lineup.md"],
  "lineup/iframe.html": ["docs/guides/size-lineup.md", "docs/guides/ja/size-lineup.md"],
  "lineup/node.mjs": ["docs/guides/size-lineup.md", "docs/guides/ja/size-lineup.md"],
  "lineup/vite/main.ts": ["docs/guides/size-lineup.md", "docs/guides/ja/size-lineup.md"],
  "lineup/vite/index.html": ["docs/guides/size-lineup.md", "docs/guides/ja/size-lineup.md"],
  "lineup/react/LineupView.tsx": ["docs/guides/size-lineup.md", "docs/guides/ja/size-lineup.md"],
  "lineup/react/wakusei-lineup.d.ts": ["docs/guides/size-lineup.md", "docs/guides/ja/size-lineup.md"],
  "lineup/vue/LineupView.vue": ["docs/guides/size-lineup.md", "docs/guides/ja/size-lineup.md"],
  "lineup/vue/main.ts": ["docs/guides/size-lineup.md", "docs/guides/ja/size-lineup.md"],
  "lineup/svelte/LineupView.svelte": ["docs/guides/size-lineup.md", "docs/guides/ja/size-lineup.md"],
  "lineup/angular/lineup-view.component.ts": ["docs/guides/size-lineup.md", "docs/guides/ja/size-lineup.md"],
  "typescript/index.ts": ["docs/guides/typescript-and-node.md", "docs/guides/ja/typescript-and-node.md"],
  "node/server.mjs": ["docs/guides/typescript-and-node.md", "docs/guides/ja/typescript-and-node.md"],
};
const normal = (text: string) => text.replace(/\r\n/g, "\n").trim();
for (const [file, places] of everything ? Object.entries(FILES) : []) {
  const code = normal(readFileSync(at("examples", file), "utf8"));
  for (const place of places) {
    if (!normal(readFileSync(at(place), "utf8")).includes(code)) failures.push(`${place} does not hold examples/${file} word for word`);
  }
}
const unlisted = (folder: string): string[] => readdirSync(at("examples", folder), { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() ? unlisted(join(folder, entry.name)) : [relative("", join(folder, entry.name)).split("\\").join("/")]));
const known = new Set([...Object.keys(FILES), "lineup/angular/index.html", "lineup/angular/main.ts", "lineup/react/index.html", "lineup/react/main.tsx", "lineup/svelte/index.html", "lineup/svelte/main.ts", "lineup/vue/index.html", "angular/index.html", "angular/main.ts", "star/angular/index.html", "star/angular/main.ts", "star/react/index.html", "star/react/main.tsx", "star/svelte/index.html", "star/svelte/main.ts", "star/vue/index.html", "react/index.html", "react/main.tsx", "svelte/index.html", "svelte/main.ts", "vue/index.html"]);
for (const file of everything ? unlisted("") : []) if (!known.has(file)) failures.push(`examples/${file} is not listed in scripts/check-usage.ts: say where the guides show it`);

const passed = results.filter((result) => result.startsWith("ok ")).length;
const skipped = results.filter((result) => result.startsWith("SKIP ")).length;
const skipNote = skipped === 0 ? "" : `, ${skipped} with browser checks skipped`;
console.log(failures.length === 0 ? `\nusage ok: ${passed} complete checks for ${NAME}${skipNote}` : `\n${failures.length} failure${failures.length === 1 ? "" : "s"}:\n- ${failures.join("\n- ")}`);
if (failures.length > 0) process.exit(1);
