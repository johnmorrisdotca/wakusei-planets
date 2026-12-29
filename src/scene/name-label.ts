// The band turns with the body. Its texture is laid flat over the picture so even a pole-on view or an irregular moon can show a whole word.
import { BODY_LABEL_FONT, createBodyLabel, loadBodyLabelFont, type BodyLabel, type BodyLabelLook, type BodyLabelRepeat, type BodyLabelSize, type BodyLabelThree } from "@johnmorrisdotca/kazoku-ui/body-label";
import type * as THREE from "three";
import type { BodyId } from "../facts.ts";
import type { ThreeParts } from "./body.ts";
import type { Vec3 } from "../vec.ts";

/**
 * The name written on a body's globe: the family's `bodyLabel` property. `look` is the one setting with no default: `painted` (pale letters over the surface), `etched` (the letters lighten the surface), `outline`
 * (the letters' edges) or `burned` (darker letters). The rest fall back to the family's: half strength, the name once, on the equator, turning with the body, in Microma JP. The text is the body's own name
 * in the element's language (`EARTH`, `地球`, `TERRE`), so it is not a setting here.
 *
 * @example
 * ```ts no-run
 * import type { NameLabelOptions } from "@johnmorrisdotca/wakusei-planets/painter";
 *
 * const label: NameLabelOptions = { look: "painted", strength: 0.5, repeat: "both", latitude: 0, facing: false };
 * console.log(label.look);
 * ```
 */
export interface NameLabelOptions {
  look: BodyLabelLook;
  /** How strongly it shows, 0 to 1. Default 0.5. */
  strength?: number;
  /** `once`, `both` (two, on opposite sides, so one is always in view) or `around` (as many as fit). Default `once`. */
  repeat?: BodyLabelRepeat;
  /** The band's latitude in degrees: 0 is the equator; 55 or -55 is near a pole. Default 0. */
  latitude?: number;
  /** True: the name keeps facing the reader while the body turns under it. Default false. */
  facing?: boolean;
  /** A CSS font family the page has loaded. Default `"Microma JP"`, which the label fetches itself (46 kB, once). */
  font?: string;
  /** The family for characters missing from `font`, such as kanji in Microma JP (`"Noto Sans JP"`). Default the page's sans. */
  fallbackFont?: string;
  /** `small`, `medium` or `large`. Default `medium`. */
  size?: BodyLabelSize;
  /** No label while the body is drawn smaller than this many CSS pixels in radius. Default 24. */
  minRadiusPx?: number;
  /**
   * The tone of the letters, so the name reads on every body: `auto` (the default) takes dark letters on a light body and pale letters on a dark one, from the body's own colour (`nameTone`); `light` and
   * `dark` force one. Dark letters are the `burned` look, pale ones the `painted` look. `auto` changes only a `painted` look; the look a page names (`etched`, `outline`, `burned`) is drawn as asked.
   */
  tone?: NameLabelTone;
}

/**
 * The tone of a name's letters: `auto` (from the body's colour), `light` or `dark`.
 *
 * @example
 * ```ts
 * import type { NameLabelTone } from "@johnmorrisdotca/wakusei-planets/painter";
 *
 * const tone: NameLabelTone = "dark";
 * console.log(tone);
 * ```
 */
export type NameLabelTone = "auto" | "light" | "dark";

/** The family's standard attribute names, as `readNameLabel` reads them. */
export const NAME_LABEL_ATTRIBUTES = ["body-label", "body-label-strength", "body-label-repeat", "body-label-latitude", "body-label-facing", "body-label-font", "body-label-fallback-font", "body-label-tone"] as const;

const LOOKS: readonly BodyLabelLook[] = ["painted", "etched", "outline", "burned"];
const REPEATS: readonly BodyLabelRepeat[] = ["once", "both", "around"];
const TONES: readonly NameLabelTone[] = ["auto", "light", "dark"];

/**
 * The label the family's attributes ask for (`body-label="painted"` and the seven beside it), or `null` when `body-label` is absent or not a look.
 *
 * @param el - Anything with `getAttribute` and `hasAttribute`: the element.
 * @returns The options, or `null` for no label.
 *
 * @example
 * ```ts no-run
 * import { readNameLabel } from "@johnmorrisdotca/wakusei-planets/painter";
 *
 * const el = document.querySelector("wakusei-body")!;
 * el.setAttribute("body-label", "etched");
 * console.log(readNameLabel(el)?.look);
 * ```
 */
export function readNameLabel(el: { getAttribute(name: string): string | null; hasAttribute(name: string): boolean }): NameLabelOptions | null {
  const look = el.getAttribute("body-label");
  if (look === null || !(LOOKS as readonly string[]).includes(look)) return null;
  const out: NameLabelOptions = { look: look as BodyLabelLook };
  const strength = Number(el.getAttribute("body-label-strength"));
  if (el.getAttribute("body-label-strength") !== null && Number.isFinite(strength)) out.strength = Math.max(0, Math.min(1, strength));
  const repeat = el.getAttribute("body-label-repeat");
  if (repeat !== null && (REPEATS as readonly string[]).includes(repeat)) out.repeat = repeat as BodyLabelRepeat;
  const latitude = Number(el.getAttribute("body-label-latitude"));
  if (el.getAttribute("body-label-latitude") !== null && Number.isFinite(latitude)) out.latitude = latitude;
  if (el.hasAttribute("body-label-facing") && el.getAttribute("body-label-facing") !== "off" && el.getAttribute("body-label-facing") !== "false") out.facing = true;
  const font = el.getAttribute("body-label-font");
  if (font !== null && font.trim() !== "") out.font = font.trim();
  const fallback = el.getAttribute("body-label-fallback-font");
  if (fallback !== null && fallback.trim() !== "") out.fallbackFont = fallback.trim();
  const tone = el.getAttribute("body-label-tone");
  if (tone !== null && (TONES as readonly string[]).includes(tone)) out.tone = tone as NameLabelTone;
  return out;
}

/** The relative luminance (0 to 1, as WCAG defines it) of a `#rrggbb` colour. */
const luminanceOf = (hex: string): number => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};

/**
 * The tone of letters that are legible on a body of this colour: `dark` when the body is light, `light` when it is dark. The two letter colours are the family's pale `#f4efe2` and dark `#1c140c`; laid over a surface at any
 * strength, the pale ones stand out more on a surface darker than about half way between them and the dark ones on a lighter one, which is a relative luminance of 0.5 in the body's mean colour (`BODIES[id].colour`):
 * Venus, Saturn, Uranus, the Sun, Io and the ice moons get dark letters, and Mars, the Moon, the Earth and Neptune pale ones.
 *
 * @param colour - The body's mean colour, `#rrggbb`.
 * @returns `dark` or `light`.
 *
 * @example
 * ```ts
 * import { BODIES } from "@johnmorrisdotca/wakusei-planets";
 * import { nameTone } from "@johnmorrisdotca/wakusei-planets/painter";
 *
 * console.log(nameTone(BODIES.uranus.colour), nameTone(BODIES.mars.colour));
 * ```
 */
export function nameTone(colour: string): "light" | "dark" {
  return luminanceOf(colour) > 0.5 ? "dark" : "light";
}

/** Venus's Magellan map is darker than the procedural clouds. Its mean colour gives the painted globe pale letters. */
export function nameLabelColour(id: BodyId, colour: string, painted: boolean): string {
  return painted && id === "venus" ? "#a65a1b" : colour;
}

/**
 * The look a name is drawn in once its tone is decided. A tone the page forces (`light` or `dark`) wins: `dark` makes `painted` and `etched` the dark `burned` look, and `light` makes `burned` the pale `painted` look. With `auto` (or no
 * tone) only a `painted` look is changed, to `burned` on a light body (`nameTone`); `etched`, `burned` and `outline` are drawn as the page asked. `outline` has one tone and is never changed.
 *
 * @param options - The label's look and tone.
 * @param colour - The body's mean colour, `#rrggbb`; left out, `auto` leaves the look as it is.
 * @returns The look to draw.
 *
 * @example
 * ```ts
 * import { nameLabelLook } from "@johnmorrisdotca/wakusei-planets/painter";
 *
 * console.log(nameLabelLook({ look: "painted" }, "#a9e0e5"), nameLabelLook({ look: "painted", tone: "light" }, "#a9e0e5"), nameLabelLook({ look: "etched" }, "#a9e0e5"));
 * ```
 */
export function nameLabelLook(options: Pick<NameLabelOptions, "look" | "tone">, colour?: string): BodyLabelLook {
  if (options.look === "outline") return "outline";
  if (options.tone === "dark") return "burned";
  if (options.tone === "light") return options.look === "burned" ? "painted" : options.look;
  return options.look === "painted" && colour !== undefined && nameTone(colour) === "dark" ? "burned" : options.look;
}

/**
 * The text written for a body: its English or French name in capitals (the family's look: French capitals keep their accents), or its Japanese name as it is.
 *
 * @param name - The body's names, as `BODIES[id].name` holds them.
 * @param lang - `en` (the default), `ja` or `fr`.
 * @returns The text to write.
 *
 * @example
 * ```ts
 * import { BODIES } from "@johnmorrisdotca/wakusei-planets";
 * import { nameLabelText } from "@johnmorrisdotca/wakusei-planets/painter";
 *
 * console.log(nameLabelText(BODIES.earth.name, "en"), nameLabelText(BODIES.earth.name, "ja"));
 * ```
 */
export function nameLabelText(name: { en: string; ja: string; fr?: string }, lang: "en" | "ja" | "fr" = "en"): string {
  return lang === "ja" ? name.ja : lang === "fr" ? (name.fr ?? name.en).toLocaleUpperCase("fr-CA") : name.en.toUpperCase();
}

/** One string that changes whenever the label would be made differently (the text and every setting): for a host that keeps a still for each state. */
export function nameLabelKey(text: string, options: NameLabelOptions | null | undefined): string {
  if (!options) return "";
  const o = { ...DEFAULTS, ...options };
  return `${text}|${o.look}|${o.tone}|${o.strength}|${o.repeat}|${o.latitude}|${o.facing}|${o.font}|${o.fallbackFont}|${o.size}|${o.minRadiusPx}`;
}

const DEFAULTS: Required<Omit<NameLabelOptions, "look">> = { tone: "auto", strength: 0.5, repeat: "once", latitude: 0, facing: false, font: BODY_LABEL_FONT, fallbackFont: "", size: "medium", minRadiusPx: 24 };

/** The parts of three.js the label needs beyond the bodies': a page that hands over a subset without them gets no label, and a warning once. */
export type LabelParts = Pick<typeof THREE, "CanvasTexture" | "SRGBColorSpace" | "NormalBlending">;
const hasLabelParts = (T: ThreeParts): T is ThreeParts & LabelParts => {
  const parts = T as Partial<LabelParts>;
  return typeof parts.CanvasTexture === "function" && typeof parts.SRGBColorSpace === "string" && typeof parts.NormalBlending === "number";
};
let warned = false;

/** The name is drawn to a canvas: without one (Node, a worker with no `OffscreenCanvas`) there is no label and nothing to draw. */
const canDraw = (): boolean => typeof document !== "undefined" || typeof OffscreenCanvas !== "undefined";

const LABEL_VERTEX = /* glsl */ `
uniform vec3 uWindow;
uniform vec2 uSize;
uniform float uWidth;
uniform vec3 uLight;
varying vec2 vUv;
varying vec2 vPoint;
varying vec3 vLight;
void main() {
  vec4 centre = projectionMatrix * modelViewMatrix[3];
  if (centre.w <= 0.0) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    return;
  }
  float radius = length(modelViewMatrix[1].xyz);
  vec2 scale = radius * vec2(projectionMatrix[0][0], projectionMatrix[1][1]) / centre.w;
  vec2 at = centre.xy / centre.w;
  if (radius <= 0.0 || any(greaterThan(abs(at), 1.0 + scale))) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    return;
  }
  // Clear the body's own surface while letting nearer bodies hide the strip.
  float reach = length(vec3(modelViewMatrix[0].z, modelViewMatrix[1].z, modelViewMatrix[2].z));
  vec4 front = centre + projectionMatrix[2] * (1.004 * reach);
  float depth = front.w > 0.0 ? max(-1.0, front.z / front.w) : -1.0;
  vec2 halfSize = 0.5 * uSize * scale;
  float fit = min(1.0, 0.96 / max(halfSize.x, halfSize.y));
  vec2 room = 0.98 - halfSize * fit;
  vec2 middle = clamp(at + uWindow.yz * scale, -room, room);
  vec2 offset = (uv - 0.5) * uSize;
  gl_Position = vec4(middle + offset * scale * fit, depth, 1.0);
  vUv = vec2(uWindow.x + (uv.x - 0.5) * uWidth, uv.y);
  vPoint = (gl_Position.xy - at) / scale;
  vLight = mat3(viewMatrix) * uLight;
}`;

// lit as the bodies are: the Sun's direction in the scene's axes, a little wrap past the terminator and a little ambient on the night side, so a name on the night side is dark too
const LABEL_FRAGMENT = /* glsl */ `
uniform sampler2D uMap;
uniform float uOpacity;
uniform float uAmbient;
uniform float uWrap;
varying vec2 vUv;
varying vec2 vPoint;
varying vec3 vLight;
void main() {
  vec4 c = texture2D(uMap, vUv);
  vec3 normal = vec3(vPoint, sqrt(max(0.0, 1.0 - dot(vPoint, vPoint))));
  float d = dot(normal, vLight);
  float lit = uAmbient + (1.0 - uAmbient) * clamp((d + uWrap) / (1.0 + uWrap), 0.0, 1.0);
  gl_FragColor = vec4(c.rgb * lit, c.a * uOpacity);
  #include <colorspace_fragment>
}`;

interface LitUniforms {
  uMap: { value: unknown };
  uWindow: { value: THREE.Vector3 };
  uSize: { value: THREE.Vector2 };
  uWidth: { value: number };
  uLight: { value: THREE.Vector3 };
  uOpacity: { value: number };
  uAmbient: { value: number };
  uWrap: { value: number };
}

/** The three.js the shared label is handed: its own, but with a material lit by the bodies' light instead of three's Lambert (the scenes here have no three.js lights). */
function litThree(T: ThreeParts & LabelParts, emissive: boolean): BodyLabelThree & { made: THREE.ShaderMaterial[] } {
  const made: THREE.ShaderMaterial[] = [];
  class LitLabelMaterial extends T.ShaderMaterial {
    constructor(parameters: Record<string, unknown>) {
      const { map, ...rest } = parameters;
      // A word centred on the texture seam needs both ends of the same strip.
      (map as THREE.Texture).wrapS = T.RepeatWrapping;
      super({
        ...rest,
        depthTest: true,
        vertexShader: LABEL_VERTEX,
        fragmentShader: LABEL_FRAGMENT,
        uniforms: {
          uMap: { value: map },
          uWindow: { value: new T.Vector3() },
          uSize: { value: new T.Vector2() },
          uWidth: { value: 0 },
          uLight: { value: new T.Vector3(0, 0, 1) },
          uOpacity: { value: 1 },
          uAmbient: { value: emissive ? 1 : 0.06 },
          uWrap: { value: 0.08 },
        } satisfies LitUniforms,
      });
      made.push(this);
    }
  }
  return { ...(T as unknown as BodyLabelThree), MeshLambertMaterial: LitLabelMaterial as unknown as BodyLabelThree["MeshLambertMaterial"], made };
}

/** What `createNameLabel` returns: the group to add to the body's mesh, and the calls the host makes. */
export interface NameLabel {
  /** Add it to the body's turning mesh (a radius-1 sphere whose +z is longitude 0). */
  readonly object: THREE.Group;
  /** The look the name is drawn in now, its tone settled: `painted` (pale letters), `etched`, `outline` or `burned` (dark ones). */
  readonly look: BodyLabelLook;
  /** True once the name is drawn in its font: the host draws its view again when `onReady` is called. */
  readonly ready: boolean;
  /** Before each draw: the camera (for `facing`; left out, the name faces +z), the body's radius on the screen in CSS pixels, and the direction to the light in the scene's axes. Returns true when it hid, showed or turned the name. */
  update(camera: THREE.Camera | undefined, radiusPx: number, light: Vec3): boolean;
  /** New settings or text; the texture is drawn again only when it must be. */
  set(text: string, options: NameLabelOptions): void;
  dispose(): void;
}

const FAR_EYE = { getWorldPosition: (v: { set(x: number, y: number, z: number): unknown }): unknown => v.set(0, 0, 1e6) };
let fontLoad: Promise<string> | undefined;
let fontUrl: string | URL | undefined;

/**
 * Where Microma JP is fetched from, for a page whose bundler does not ship kazoku-ui's font file along with its module (the label looks for it next to the module, `fonts/MicromaJP-Regular.woff2`). Call it before the
 * first name is written. A page that sets `body-label-font` to a font of its own needs nothing here.
 *
 * @param url - The address of `MicromaJP-Regular.woff2`, with `OFL-Michroma.txt` and `OFL-M-PLUS-2.txt` beside it.
 *
 * @example
 * ```ts no-run
 * import { setBodyLabelFontUrl } from "@johnmorrisdotca/wakusei-planets/painter";
 *
 * setBodyLabelFontUrl("/fonts/MicromaJP-Regular.woff2");
 * ```
 */
export function setBodyLabelFontUrl(url: string | URL): void {
  fontUrl = url;
  fontLoad = undefined;
}

/** Microma JP, fetched once from kazoku-ui's own copy (or `setBodyLabelFontUrl`'s), the first time a label in it is made. A fetch that fails leaves the page's sans, and is not tried again. */
const ensureFont = (font: string): Promise<unknown> => (font === BODY_LABEL_FONT && canDraw() ? (fontLoad ??= (fontUrl === undefined ? loadBodyLabelFont() : loadBodyLabelFont(fontUrl)).catch(() => BODY_LABEL_FONT)) : Promise.resolve());

/**
 * Makes a body's name label. The group is empty until the font has loaded (the name is drawn at once when it already has); `onReady` is called when the name is drawn, so the host can draw its view again.
 *
 * @param T - The three.js module the bodies use. Without `CanvasTexture`, `SRGBColorSpace` and `NormalBlending` there is no label, and a warning is logged once.
 * @param text - The name as it is written.
 * @param options - The look and the other settings.
 * @param emissive - The body glows (the Sun): the name is lit fully, from no direction.
 * @param onReady - Called when the name is drawn, and again when a new font has loaded.
 * @param colour - The body's mean colour, `#rrggbb`: with `tone: "auto"` the letters are dark on a light body and pale on a dark one. Left out, they are the look's own.
 */
export function createNameLabel(T: ThreeParts, text: string, options: NameLabelOptions, emissive: boolean, onReady: () => void, colour?: string): NameLabel {
  const group = new T.Group();
  group.name = "name-label";
  // the shared label's frame has longitude 0 along +x and east towards -z; the bodies' has longitude 0 along +z and east along +x: a quarter turn about the pole maps one onto the other
  group.rotation.y = -Math.PI / 2;
  let label: BodyLabel | undefined;
  let materials: THREE.ShaderMaterial[] = [];
  // what the shared label is told: the look with its tone settled (`nameLabelLook`), and no tone of its own
  const shared = (o: NameLabelOptions): Required<Omit<NameLabelOptions, "tone">> => {
    const rest: Partial<Required<NameLabelOptions>> = { ...DEFAULTS, ...withoutUndefined(o) };
    delete rest.tone;
    return { ...(rest as Required<Omit<NameLabelOptions, "tone">>), look: nameLabelLook(o, colour) };
  };
  let wanted = { text, options: shared(options) };
  let disposed = false;
  let ready = false;
  const light = new T.Vector3(0, 0, 1);
  const eye = new T.Vector3();
  const pole = new T.Vector3();
  const able = hasLabelParts(T) && canDraw();
  if (!able && !warned && canDraw()) {
    warned = true;
    console.warn("wakusei-planets: the three.js module supplied lacks CanvasTexture, SRGBColorSpace or NormalBlending, so a name cannot be written on a body");
  }

  const make = (): void => {
    if (disposed || label !== undefined || !able) return;
    const lit = litThree(T as ThreeParts & LabelParts, emissive);
    label = createBodyLabel(lit, { text: wanted.text, ...wanted.options, radius: 1 });
    materials = lit.made;
    const mesh = label.object as unknown as THREE.Object3D;
    mesh.frustumCulled = false;
    mesh.renderOrder = 5;
    group.add(mesh);
    void label.ready.then(() => {
      if (disposed) return;
      ready = true;
      onReady();
    });
  };
  void ensureFont(wanted.options.font).then(() => {
    if (!disposed) make();
  });

  return {
    object: group,
    get ready() {
      return ready;
    },
    get look() {
      return wanted.options.look;
    },
    update(camera, radiusPx, toLight) {
      if (label === undefined) return false;
      const changed = label.update((camera ?? FAR_EYE) as never, radiusPx);
      const mesh = label.object as unknown as THREE.Object3D;
      const parent = mesh.parent;
      if (!mesh.visible || parent === null) return changed;
      if (camera === undefined) {
        eye.set(1, 0, 0);
        parent.updateWorldMatrix(true, false);
      } else {
        camera.getWorldPosition(eye);
        parent.worldToLocal(eye);
      }
      const { latitude, height, spans } = label.layout;
      const yaw = wanted.options.facing || camera === undefined ? mesh.rotation.y : nameClearYaw(eye.x, eye.y, eye.z, latitude, height, spans);
      const turned = Math.abs(mesh.rotation.y - yaw) > 1e-4;
      if (turned) mesh.rotation.y = yaw;
      pole.setFromMatrixColumn(parent.matrixWorld, 1);
      if (camera !== undefined) pole.transformDirection(camera.matrixWorldInverse);
      const strip = nameWindow(label.layout, eye, mesh.rotation.y, radiusPx, pole);
      light.set(toLight[0], toLight[1], toLight[2]);
      for (const m of materials) {
        const u = m.uniforms as unknown as LitUniforms;
        u.uWindow.value.set(strip.centre, strip.x, strip.y);
        u.uSize.value.set(strip.width, strip.height);
        u.uWidth.value = strip.textureWidth / (2 * Math.PI);
        u.uLight.value.copy(light);
        u.uOpacity.value = m.opacity;
      }
      return changed || turned;
    },
    set(nextText, next) {
      wanted = { text: nextText, options: shared(next) };
      if (label === undefined) return;
      const fontChanged = wanted.options.font !== label.options.font;
      label.set({ text: wanted.text, ...wanted.options });
      if (fontChanged) void ensureFont(wanted.options.font).then(() => {
        // the shared label repaints only when a setting changed: the new font arriving after the set is told by setting the font again
        if (!disposed && label !== undefined) {
          label.set({ font: "" });
          label.set({ font: wanted.options.font });
          onReady();
        }
      });
    },
    dispose() {
      disposed = true;
      if (label !== undefined) {
        group.remove(label.object as unknown as THREE.Object3D);
        label.dispose();
        label = undefined;
      }
      materials = [];
    },
  };
}

function withoutUndefined<T extends object>(value: T): Partial<T> {
  return Object.fromEntries(Object.entries(value).filter(([, v]) => v !== undefined)) as Partial<T>;
}

/** Pick whole copies from the circular texture. The strip's centre is in texture units, its size and position in body radii. */
export function nameWindow(layout: BodyLabel["layout"], eye: Pick<THREE.Vector3, "x" | "y" | "z">, yaw: number, radiusPx: number, pole: Pick<THREE.Vector3, "x" | "y">) {
  const radians = Math.PI / 180;
  const { latitude, height, spans } = layout;
  const longitude = Math.atan2(-eye.z, eye.x) - yaw;
  const tilt = Math.atan2(eye.y, Math.hypot(eye.x, eye.z));
  const spacing = (2 * Math.PI) / Math.max(1, spans.length);
  const nearest = Math.round(longitude / spacing) * spacing;
  const offset = nearest - longitude;
  // Leave room for the outline and the font's overhang, without taking part of the next copy.
  const half = Math.min(spacing / 2, ((spans[0]?.width ?? 0) / 2 + 2) * radians);
  // The texture includes space above and below the letters.
  const band = height * 1.4 * radians;
  const left = Math.max(0, Math.floor((0.9 + offset - half) / spacing));
  const right = Math.max(0, Math.floor((0.9 - offset - half) / spacing));
  const shift = ((right - left) * spacing) / 2;
  // The texture stretches longitude to keep the letters in proportion on a curved band.
  const textureWidth = 2 * half + (left + right) * spacing;
  const arc = textureWidth / layout.stretch;
  const magnification = Math.min(Math.max(1, 16 / Math.max(1, band * radiusPx)), 1.92 / Math.hypot(arc, band));
  const width = arc * magnification;
  const stripHeight = band * magnification;
  // Turn the anchor with the pole, keeping the letters upright. A pole straight on has no screen direction.
  const length = Math.hypot(pole.x, pole.y);
  const upX = length > 1e-6 ? pole.x / length : 0;
  const upY = length > 1e-6 ? pole.y / length : 1;
  const across = (offset + shift) / layout.stretch;
  const along = Math.sin(latitude * radians - tilt);
  const limitY = Math.max(0, Math.sqrt(0.96 ** 2 - (width / 2) ** 2) - stripHeight / 2);
  const y = Math.max(-limitY, Math.min(limitY, upY * along - upX * across));
  const limitX = Math.max(0, Math.sqrt(0.96 ** 2 - (Math.abs(y) + stripHeight / 2) ** 2) - width / 2);
  const x = Math.max(-limitX, Math.min(limitX, upY * across + upX * along));
  return { centre: 0.5 + (nearest + shift) / (2 * Math.PI), x, y, textureWidth, width, height: stripHeight };
}

/** How far inside the limb a letter must stay, as a dot with the direction to the camera: about 56 degrees from the centre of the disc, so a letter is read face-on and not shaved off at the edge. */
const NAME_CLEAR = 0.55;

const pointOnBand = (latitude: number, longitude: number): [number, number, number] => {
  const lat = (latitude * Math.PI) / 180;
  const lon = (longitude * Math.PI) / 180;
  const ring = Math.cos(lat);
  return [ring * Math.cos(lon), Math.sin(lat), -ring * Math.sin(lon)];
};

const turnedAboutPole = (point: [number, number, number], yaw: number): [number, number, number] => {
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  return [point[0] * c + point[2] * s, point[1], -point[0] * s + point[2] * c];
};

/** The smallest dot a name's four corners make with the camera, after a turn `yaw` about the pole. */
const nameCornerDot = (camera: [number, number, number], latitude: number, centre: number, halfWidth: number, halfHeight: number, yaw: number): number => {
  let least = Infinity;
  for (const longitude of [centre - halfWidth, centre + halfWidth]) {
    for (const band of [latitude - halfHeight, latitude + halfHeight]) {
      const point = turnedAboutPole(pointOnBand(band, longitude), yaw);
      least = Math.min(least, point[0] * camera[0] + point[1] * camera[1] + point[2] * camera[2]);
    }
  }
  return least;
};

/**
 * The turn about the pole, in radians, that keeps a whole name on the side facing the camera. Zero when it is already clear of the limb. The name that faces the camera best is the one that moves,
 * and only as far as its corners need, so a name that sits on the front still turns with the body. `camera` is in the shared label's frame (longitude 0 along +x, east towards -z).
 */
export function nameClearYaw(x: number, y: number, z: number, latitude: number, height: number, spans: readonly { centre: number; width: number }[]): number {
  const length = Math.hypot(x, y, z);
  if (length < 1e-8 || spans.length === 0) return 0;
  const camera: [number, number, number] = [x / length, y / length, z / length];
  let span = spans[0]!;
  let facingDot = -Infinity;
  for (const one of spans) {
    const point = pointOnBand(latitude, one.centre);
    const dot = point[0] * camera[0] + point[1] * camera[1] + point[2] * camera[2];
    if (dot > facingDot) {
      facingDot = dot;
      span = one;
    }
  }
  const halfWidth = span.width / 2;
  const halfHeight = height / 2;
  if (nameCornerDot(camera, latitude, span.centre, halfWidth, halfHeight, 0) >= NAME_CLEAR) return 0;
  const cameraLongitude = Math.atan2(-camera[2], camera[0]);
  const toward = cameraLongitude - (span.centre * Math.PI) / 180;
  const facing = Math.atan2(Math.sin(toward), Math.cos(toward));
  if (nameCornerDot(camera, latitude, span.centre, halfWidth, halfHeight, facing) < NAME_CLEAR) return facing;
  let near = 0;
  let far = 1;
  for (let step = 0; step < 16; step += 1) {
    const mid = (near + far) / 2;
    if (nameCornerDot(camera, latitude, span.centre, halfWidth, halfHeight, mid * facing) >= NAME_CLEAR) far = mid;
    else near = mid;
  }
  return far * facing;
}

const reaches = new WeakMap<THREE.BufferGeometry, number>();
/** How far the highest point of a body's mesh is from its centre, in the mesh's own units (1 for a plain sphere): the radius of the smallest shell that clears the whole surface. */
export function shapeReach(geometry: THREE.BufferGeometry): number {
  let reach = reaches.get(geometry);
  if (reach === undefined) {
    const at = geometry.getAttribute("position");
    reach = 1;
    for (let i = 0; i < at.count; i += 1) reach = Math.max(reach, Math.hypot(at.getX(i), at.getY(i), at.getZ(i)));
    reaches.set(geometry, reach);
  }
  return reach;
}

