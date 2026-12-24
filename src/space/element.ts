// <wakusei-space>: the Earth, the Moon, the Sun and the planets where they are at a date and time, drawn with three.js through kazoku-ui's shared renderer. Optional: the line drawings and
// the single bodies need none of it. It draws only when something changes, at most 30 times a second, and nothing while it is out of sight.
import type { SharedRenderer, View } from "@johnmorrisdotca/kazoku-ui/renderer";
import { carryControls, type ElementControls, type ViewController } from "@johnmorrisdotca/kazoku-ui/view-controls";
import "../tables/minor.ts";
import { BODIES, BODY_IDS, MOONS_OF, type BodyId, type MoonId } from "../facts.ts";
import { createGate, frameCap, type Gate } from "../gate.ts";
import { arrowCount, readHelpPlace, type HelpPlace } from "./arrows.ts";
import { createGameClock, type GameClock } from "./clock.ts";
import { bodyKindOf, findBody, hopFrom, hostOf, HOP_ORDER, inHopKind, systemOf, type SpaceKind } from "./bodies.ts";
import { sightChanged, sightOf, withinMargin, type Sight, type SightEdge, type SightInput } from "./sight.ts";
import { craftRank, craftSize, LABEL_GAP, nameAlternates, nameSpot, placeLabels, type KeepOut, type LabelBox, type LabelReport } from "./labels.ts";
import { tellBodyClick } from "./body-click.ts";
import { coverArrows, coverOf } from "./covered.ts";
import { coveredArrowLabel } from "./covered-words.ts";
import { createPainter, picturesPending, type WakuseiPainter } from "../scene/painter.ts";
import { NAME_LABEL_ATTRIBUTES, readNameLabel, type NameLabelOptions } from "../scene/name-label.ts";
import type { Credit, DataSource } from "../data-door.ts";
import { createDoorHost, type DoorHost } from "../door/host.ts";
import { ownCredit } from "../door/own.ts";
import { BELT_IDS, BELTS, beltFlight, beltNote, beltsSource, beltSpacing, loadBeltBodies, OORT, type BeltId } from "../belts/index.ts";
import type { ThreeParts } from "../scene/body.ts";
import { setThreeLoader, takeRenderer } from "../scene/shared.ts";
import { texturePaths, tilesBase } from "../scene/textures.ts";
import { ASTEROID_IDS, ASTEROID_PREFIX, asteroidIdOf } from "./asteroid-ids.ts";
import { AU_IN_EARTH_RADII, EARTH_RADIUS_KM, eclipticToScene, frameAt, SPACE_DWARFS, SPACE_MINORS, SPACE_PLANETS, type SpaceDwarf, type SpaceMinor, type SpacePlanet } from "./frame.ts";
import { moonOffset, orientation } from "../scene/orient.ts";
import { moonDistance, placeBodies, radiusIn, readMoonSize, type ScaleMode } from "./scale.ts";
import type { RideLook } from "./ride.ts";
import { groundDirection } from "./aim.ts";
import { besideFace, faceView, facingPoint } from "./face.ts";
import { besideMoon } from "./beside.ts";
import { SUN_REGIONS, type SunRegion } from "./regions.ts";
import { TRAVEL_POLE_UP, travelArrival, type TravelKind } from "./travel.ts";
import { controlsFor, readFrame, type FrameKind } from "./hold.ts";
import type { MoonSource, MoonSpot } from "./all-moons.ts";
import { nearestLine, type ScreenLine } from "./orbit-lines.ts";
import { capPaths, hitRadius, nearestPath, pathSpanMs, readPathHit, styleOf, styleTable, type PathHit, type PathRequest, type PathScreen, type PathStyle } from "./path-styles.ts";
import { catalogueMoonIdOf, catalogueMoonKey, hostsShowingAll, MOON_HOSTS, moonSourceOf, readMoonColors, readMoonsChoice, readMoonsOf, type MoonsChoice } from "./moon-settings.ts";
import { MOON_FILTER_ATTRIBUTES, normalizeMoonFilter, readMoonFilter, type MoonFilter } from "../moon-filters.ts";
import { findPlace, PLACE_BODIES, type Place, type PlaceBody } from "../places.ts";
import { marksToShow, pointUnder, readPlaceLayers, readSurfaceNames, spotView, type Obstacle, type PlaceLayer } from "../place-marks.ts";
import { createPlaceLayer, onPlacesLoader, placesLoader, type PlaceLayerView } from "../scene/place-layer.ts";
import { createEarthPlaceLayer, earthPlaceClick, EARTH_PLACE_MARKS, EARTH_PLACES_FROM_PX, earthPlacesLayout, inMarkOrder, onEarthPlacesLayout, readEarthPlaceLayers, readEarthPlaceLook, shownEarthPlaces, type EarthPlace, type EarthPlaceLayerView, type EarthPlaceLook, type EarthPlaceMark } from "../scene/earth-places.ts";
import { layBodyPlaces, bodiesOf, readBodyPlacesWith, type BodySurface, type PlaceOnBody, type PlaceOnBodyMark } from "../scene/body-places.ts";
import { cross, dot, length, sub, unit, type Vec3 } from "../vec.ts";
import type { ArrivalCompanion } from "./travel.ts";
import { createSpaceItem, FIT_DISTANCE, framedOf, heldAim, moonScaleFor, newSpaceModel, SPACE_BODIES, type BodyPathPoint, type BodyPlace, type RidePoint, type RideState, type RideTarget, type SpaceBody, type SpaceCamera, type SpaceLight, type SpaceModel } from "./scene.ts";
import { paintLengthOf, paintSwathOf, type PaintSpec } from "../paint/trail.ts";
import { solveFraming, type BodyFraming, type BodyFramingOptions, type BodyFramingResult } from "./framing.ts";

export type { PaintSpec };
export { BUILT_IN_PATH_STYLES, MAX_PATHS, completeStyle, nearestPath, pathSpanMs, styleTable, type PathHit, type PathRequest, type PathScreen, type PathStyle } from "./path-styles.ts";

export { setPlacesLoader } from "../scene/place-layer.ts";
export { EARTH_PLACE_LOOKS, EARTH_PLACE_MARKS, type EarthPlace, type EarthPlaceClickDetail, type EarthPlaceKind, type EarthPlaceLook, type EarthPlaceMark, type EarthPlaceNamePriority, type EarthPlaceSize } from "../scene/earth-places.ts";
export type { PlaceOnBody, PlaceOnBodyMark } from "../scene/body-places.ts";
export { setThreeLoader, SPACE_BODIES, type RidePoint, type RideTarget, type Sight, type SightEdge, type SpaceBody, type SpaceLight };

/** The small moons that came with their real shapes (Amalthea, Thebe, Saturn's small moons, Hyperion, Phoebe, Larissa): too small to be a companion that frames a move to their planet, so a move to Jupiter still keeps Io or another of the four and takes the side it always took. */
const SMALL_MOONS: ReadonlySet<string> = new Set(["amalthea", "thebe", "pan", "daphnis", "atlas", "prometheus", "pandora", "epimetheus", "janus", "telesto", "calypso", "helene", "hyperion", "phoebe", "larissa"]);

/** Where a body is on the screen, in CSS pixels in the element: its centre and its radius. */
export type { BodyPathPoint, BodyPlace };
export type { SpaceCamera };
export type { BodyFraming, BodyFramingOptions, BodyFramingResult };

const copyCamera = (camera: SpaceCamera): SpaceCamera => ({ ...camera, position: [...camera.position], up: [...camera.up], forward: [...camera.forward] });

/** The words the view says on itself for the scale in use. A page in another language gives its own with `scaleNames`. */
const SCALE_WORDS = {
  en: { true: "True distances", compressed: "Distances squeezed to fit" },
  ja: { true: "本当の距離", compressed: "距離を縮めて表示" },
  fr: { true: "Distances réelles", compressed: "Distances comprimées pour tenir à l'écran" },
} as const;
/** A body whose disc is smaller than this many CSS pixels across its radius is marked with a ring as well as its name. */
const RING_BELOW_PX = 4;

/**
 * What a body behind another gets: `hide` (fade its name and ring out), `arrow` (a quiet arrow on the disc's edge) or `name` (draw it over the disc).
 *
 * @example
 * ```ts
 * import type { Covered } from "@johnmorrisdotca/wakusei-planets/space/element";
 *
 * const how: Covered = "hide";
 * console.log(how);
 * ```
 */
export type Covered = "hide" | "arrow" | "name";
const readCovered = (value: string | null): Covered => (value === "arrow" ? "arrow" : value === "name" ? "name" : "hide");

/**
 * What a page can tell a reader about a body now.
 *
 * @example
 * ```ts no-run
 * import type { BodyInfo } from "@johnmorrisdotca/wakusei-planets/space/element";
 *
 * const info: BodyInfo = { id: "mars", name: "Mars", kind: "planet", radiusKm: 3389.5, distanceKm: 225_000_000 };
 * console.log(`${info.name}: ${info.radiusKm} km`);
 * ```
 */
export interface BodyInfo {
  id: BodyId;
  /** The name shown beside the body. */
  name: string;
  /** The Sun, a planet, a dwarf planet or a moon. */
  kind: SpaceKind;
  /** For a moon, the planet it goes round. */
  host?: BodyId;
  /** Mean radius, kilometres. */
  radiusKm: number;
  /** Distance from the Earth's centre now, kilometres (0 for the Earth). */
  distanceKm: number;
}

/**
 * The body under the pointer, a finger or the keyboard's focus (`wakusei-body-hover`), with the system it belongs to: the body in its middle and that body's moons. The view draws their names and markers at full strength.
 *
 * @example
 * ```ts no-run
 * import type { BodyHover } from "@johnmorrisdotca/wakusei-planets/space/element";
 *
 * const hover: BodyHover = { id: "titan", name: "Titan", kind: "moon", host: "saturn", radiusKm: 2574.7, distanceKm: 1.4e9, system: { host: "saturn", moons: ["mimas", "titan"] } };
 * console.log(`${hover.name} is in ${hover.system.host}'s system`);
 * ```
 */
export interface BodyHover extends BodyInfo {
  system: { host: BodyId; moons: BodyId[] };
}

/**
 * Where a body is for the picture (`sight()` and `wakusei-sight`): whether it is in view, and if not, the edge it lies beyond and where along it, the way to it and whether it is behind the camera (`Sight`), with its id,
 * its kind and, for a moon, the body it goes round.
 *
 * @example
 * ```ts no-run
 * import type { BodySight } from "@johnmorrisdotca/wakusei-planets/space/element";
 *
 * const mars: BodySight = { id: "mars", kind: "planet", inView: false, behind: false, edge: "right", x: 640, y: 210, along: 210, angle: 84, offAxis: 31, distance: 52_000, distanceKm: 3.3e8 };
 * console.log(mars.inView ? "in view" : `beyond the ${mars.edge} edge`);
 * ```
 */
export interface BodySight extends Sight {
  /** A body's id, a craft's own id (`voyager1`, `roadster`) when `kind` is `spacecraft`, or an orbiter's id (`mro`, the one `orbiter` takes) when `kind` is `orbiter`, or an asteroid's id from `/asteroids` (`itokawa`, with the option `asteroids` on) when `kind` is `small-body`. */
  id: string;
  kind: SpaceKind | "spacecraft" | "orbiter" | "small-body";
  host?: BodyId;
  /** Degrees between the camera's forward direction and the body, 0 (straight ahead) to 180 (straight behind). */
  offAxis: number;
  /** How far the body is from the camera, in the view's units: Earth radii. In the compressed scale these are the drawn distances, not the real ones. */
  distance: number;
  /** The distance in kilometres, in the true scale; `null` in the compressed one, where the drawn distances are not real. */
  distanceKm: number | null;
}

/**
 * What the space view is doing: `loading`, `live`, `unavailable` (no WebGL), `lost` (the GPU took the context; it comes back by itself).
 *
 * @example
 * ```ts no-run
 * import type { SpaceState, WakuseiSpace } from "@johnmorrisdotca/wakusei-planets/space/element";
 *
 * const stateOf = (space: WakuseiSpace): SpaceState => space.stats.state;
 * console.log(typeof stateOf);
 * ```
 */
export type SpaceState = "loading" | "live" | "unavailable" | "lost";

/**
 * A named distance for `zoomFor`: the Earth, the Moon, the Sun, the inner planets, the whole solar system, or a planet with its nearer moons (`jupiter-moons`).
 *
 * @example
 * ```ts no-run
 * import type { SpacePreset, WakuseiSpace } from "@johnmorrisdotca/wakusei-planets/space/element";
 *
 * const zoomTo = (space: WakuseiSpace, preset: SpacePreset): number => space.zoomFor(preset);
 * console.log(typeof zoomTo);
 * ```
 */
export type SpacePreset = "earth" | "moon" | "sun" | "inner" | "solar-system" | `${Exclude<SpacePlanet, "mercury" | "venus">}-moons` | `${"orcus" | "haumea" | "eris"}-moons`;

/**
 * How a ride along is done: `view` `from` (the default) puts the camera at the target looking at the body it goes round, `beside` (for a moon) puts it beyond the moon and off the line to its planet, the moon large in the foreground and the planet in view behind it, `follow` keeps it a distance from the target looking at it (`distanceKm`,
 * 3000 by default, for a point of your own; a body or a moon is kept at the distance the zoom says); `look` `down` (the default) or `horizon` is where a camera at the target points; `around` is the
 * body a point of your own goes round (the Earth by default); `smooth` (the default) glides from the old camera to the new one in about a second and a bit, and jumps instead for a reader who asked for reduced motion.
 *
 * @example
 * ```ts no-run
 * import type { RideOptions } from "@johnmorrisdotca/wakusei-planets/space/element";
 *
 * const options: RideOptions = { view: "from", look: "horizon", around: "mars" };
 * console.log(options.look);
 * ```
 */
export interface RideOptions {
  view?: "from" | "follow" | "beside";
  look?: RideLook;
  distanceKm?: number;
  around?: SpaceBody;
  smooth?: boolean;
  /** How the camera moves there: the view's `transition` by default. */
  transition?: TravelKind;
  /** How long the move takes, in milliseconds: the plan's own length by default. */
  duration?: number;
}

/**
 * What the camera is riding along with now: the target, the body it goes round, how (`from` or `follow`), where it looks, and the distance kept for a point.
 *
 * @example
 * ```ts no-run
 * import type { Riding } from "@johnmorrisdotca/wakusei-planets/space/element";
 *
 * const describe = (ride: Riding | null): string => (ride ? `${ride.view} ${typeof ride.target === "string" ? ride.target : "a point"}` : "not riding");
 * console.log(typeof describe);
 * ```
 */
export type Riding = RideState;

/** The id of the package's own source of the belts: it is in every view, but is not one of `sources`. */
const BELTS_SOURCE_ID = "wakusei-belts";
/** The belts the attribute `belts` names: all of them where it is left out or says `all`, none for `off`, else a list of names separated by commas or spaces. */
const readBelts = (value: string | null): readonly BeltId[] => {
  if (value === null || value.trim() === "" || value.trim() === "all") return BELT_IDS;
  if (value.trim() === "off" || value.trim() === "none") return [];
  const named = value.split(/[\s,]+/).filter((id): id is BeltId => (BELT_IDS as readonly string[]).includes(id));
  return BELT_IDS.filter((id) => named.includes(id));
};
const readLight = (value: string | null): SpaceLight => (value === "lit" ? "lit" : "sun");
/** The kinds of move between two views, as `transition` names them. */
const TRAVEL_KINDS: readonly TravelKind[] = ["turn-travel", "direct", "look-back", "auto", "cut"];
const readTravel = (value: unknown, fallback: TravelKind): TravelKind => {
  const name = typeof value === "string" ? value.trim().toLowerCase() : "";
  return (TRAVEL_KINDS as readonly string[]).includes(name) ? (name as TravelKind) : fallback;
};
const readPace = (value: unknown, fallback: number): number => {
  const n = typeof value === "number" ? value : typeof value === "string" ? Number.parseFloat(value) : Number.NaN;
  return Number.isFinite(n) && n > 0 ? Math.min(20, Math.max(0.05, n)) : fallback;
};
/** A zoom event less than this many milliseconds after the one before is of the same gesture (the family's own window for a turn of the wheel). */
const GESTURE_GAP_MS = 300;
const REGION_IDS: readonly SunRegion[] = SUN_REGIONS.map((region) => region.id);
const readRegion = (value: unknown): SunRegion | undefined => (typeof value === "string" && (REGION_IDS as readonly string[]).includes(value.trim().toLowerCase()) ? (value.trim().toLowerCase() as SunRegion) : undefined);
/** The far names' strength from the attribute: a number from 0 to 1, or undefined when it is not set or not a number. */
const readFar = (value: string | null): number | undefined => {
  if (value === null || value.trim() === "") return undefined;
  const n = Number(value);
  return Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : undefined;
};
const RAD = Math.PI / 180;
const REAL_TIME_TICK_MS = 60_000;
/** The plain wheel in an immersive view is passed on as a pinch of this share, so a notch (100) zooms about 1.2 times, as the family's mouse wheel does with Alt. */
const WHEEL_AS_PINCH = 0.2;
/** The least time between two `wakusei-timechange` events while time runs: a few a second at most, however fast the picture is drawn. */
const TIME_EVENT_MS = 250;
/** A listener as `addEventListener` takes one, typed or not. */
type Listener = EventListenerOrEventListenerObject | ((this: HTMLElement, ev: never) => unknown) | null;
/** The least time between two `wakusei-sight` events while the view moves, in milliseconds. */
const SIGHT_EVENT_MS = 250;

const readCentre = (value: string | null): { lon: number; lat: number } | null => {
  if (!value) return null;
  const [lon, lat] = value.split(",").map((part) => Number(part.trim()));
  if (!Number.isFinite(lon) || !Number.isFinite(lat) || Math.abs(lon!) > 180 || Math.abs(lat!) > 90) return null;
  return { lon: lon!, lat: lat! };
};
const readTime = (value: string | null): number | "now" => {
  if (value === null || value === "" || value === "now") return "now";
  const ms = Date.parse(value);
  return Number.isFinite(ms) ? ms : "now";
};
/** A body the view can put at its middle: those in `SPACE_BODIES` and the moons of the planets among them. */
const canCentre = (id: BodyId): boolean => (SPACE_BODIES as readonly string[]).includes(id) || (BODIES[id].kind === "moon" && (SPACE_BODIES as readonly string[]).includes(hostOf(id) ?? ""));
const readBody = (value: string): BodyId | undefined => {
  const id = findBody(value);
  return id !== undefined && canCentre(id) ? id : undefined;
};

/**
 * The zoom range of the space view when it carries its own controls. The floor, a millionth, takes the camera out past Neptune in the true scale. The ceiling is where the camera reaches the body: it is held at
 * 1.05 radii from the centre (`FIT_DISTANCE` over the zoom), so past a zoom of about 3.9 nothing moves; 3.6 is where the finest map tiles of the Earth, Mars and the Moon (16384 pixels round) run out of detail too, so it is the same ceiling for both.
 */
const CARRIED_LIMITS = { zoomMin: 1e-6, zoomMax: 3.6, tiltMax: 90 } as const;

const STYLE = `<style>:host{display:block;aspect-ratio:1/1;position:relative;overflow:hidden}:host([immersive]){aspect-ratio:auto;width:100%;height:100%;touch-action:none!important;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}#stage,#labels{position:absolute;inset:0}#labels{pointer-events:none;overflow:hidden}.sp-label{position:absolute;left:0;top:0;margin:0;padding:0;border:0;background:none;font:12px/16px system-ui,-apple-system,sans-serif;color:#fff;white-space:nowrap;text-shadow:0 0 3px #000,0 0 3px #000;will-change:transform;pointer-events:none}.sp-label:focus-visible{outline:2px solid #6cd0ff;outline-offset:2px;border-radius:4px}.sp-label::before{content:"";display:inline-block;width:5px;height:5px;margin:0 5px 1px -2px;border-radius:50%;background:#fff}.sp-label[data-flip]{display:flex;flex-direction:row-reverse}.sp-label[data-flip]::before{margin:0 -2px 1px 5px}.sp-label[hidden]{display:none}.sp-arrow{position:absolute;left:0;top:0;margin:0;padding:0 4px 0 0;border:0;background:none;font:12px/16px system-ui,-apple-system,sans-serif;color:#fff;opacity:.8;white-space:nowrap;text-shadow:0 0 3px #000,0 0 3px #000;will-change:transform;pointer-events:auto;cursor:pointer}.sp-arrow::before{content:"";display:inline-block;width:0;height:0;margin:0 5px 1px 0;border:5px solid transparent;border-left:7px solid #fff;transform:rotate(var(--turn,0deg));transform-origin:30% 50%}.sp-arrow[hidden]{display:none}.sp-arrow:focus-visible{outline:2px solid #6cd0ff;outline-offset:2px;border-radius:4px}.sp-label[data-far]:not([data-carried]),.sp-ring[data-far]:not([data-carried]){opacity:var(--wakusei-far-opacity,.5)}.sp-arrow[data-far]{opacity:calc(.8*var(--wakusei-far-opacity,.5))}.sp-label,.sp-ring,.sp-arrow{transition:opacity .35s ease}.sp-label[data-carried],.sp-ring[data-carried]{opacity:0;pointer-events:none}@media (prefers-reduced-motion:reduce){.sp-label,.sp-ring,.sp-arrow{transition:none}}.sp-ring{position:absolute;left:0;top:0;width:16px;height:16px;margin:-8px 0 0 -8px;box-sizing:border-box;border:1.5px solid rgba(255,255,255,.85);border-radius:50%;box-shadow:0 0 3px #000;pointer-events:none;will-change:transform}.sp-ring[hidden]{display:none}.sp-scale{position:absolute;left:10px;top:8px;margin:0;padding:0;font:12px/16px system-ui,-apple-system,sans-serif;color:#fff;opacity:.9;text-shadow:0 0 3px #000,0 0 3px #000;pointer-events:none}.sp-region{position:absolute;left:10px;bottom:8px;margin:0;padding:0;font:600 15px/20px system-ui,-apple-system,sans-serif;color:#fff;opacity:.95;text-shadow:0 0 4px #000,0 0 4px #000;pointer-events:none;transition:opacity .35s}.sp-region[hidden]{display:block;opacity:0}@media (prefers-reduced-motion:reduce){.sp-region{transition:none}}.sp-note{position:absolute;left:10px;right:10px;top:28px;max-width:44em;margin:0;padding:0;font:12px/16px system-ui,-apple-system,sans-serif;color:#fff;opacity:.92;text-shadow:0 0 3px #000,0 0 3px #000;pointer-events:none}.sp-note[hidden],.sp-oort[hidden]{display:none}.sp-oort{position:absolute;left:0;top:0;margin:0;padding:0;font:italic 12px/16px system-ui,-apple-system,sans-serif;color:#aeb8e6;white-space:nowrap;text-shadow:0 0 3px #000,0 0 3px #000;will-change:transform;pointer-events:none;transition:opacity .35s ease}.sp-oort[data-covered]{opacity:0}@media (prefers-reduced-motion:reduce){.sp-oort{transition:none}}.sp-line,.sp-paths{position:absolute;inset:0;width:100%;height:100%;overflow:hidden;pointer-events:none}.sp-line[hidden],.sp-paths[hidden],.sp-linename[hidden]{display:none}.sp-line path{fill:none;stroke-width:2;stroke-linejoin:round;stroke-linecap:round}.sp-paths path{fill:none;stroke-linejoin:round;stroke-linecap:round}.sp-linename{position:absolute;left:0;top:0;margin:0;padding:0;font:12px/16px system-ui,-apple-system,sans-serif;color:#fff;white-space:nowrap;text-shadow:0 0 3px #000,0 0 3px #000;will-change:transform;pointer-events:none}</style><div id="stage"></div><svg class="sp-line" part="line" aria-hidden="true" hidden><path/></svg><svg class="sp-paths" part="paths" aria-hidden="true" hidden></svg><div id="labels"></div><p class="sp-scale" part="scale" role="status"></p><p class="sp-region" id="region" part="region" role="status" hidden></p><p class="sp-note" part="note" role="status" hidden></p><p class="sp-oort" part="oort" hidden></p><p class="sp-linename" part="line-name" hidden></p>`;

/** A dot of a moon of the catalogue answers a press within this many CSS pixels: smaller than a body's, so a crowd of dots can be told apart, and more than the dot is wide. */
const MOON_DOT_HIT_PX = 9;
/** How near an orbit line must be to the pointer to be lit by it, and to a press (a finger is less exact), in CSS pixels. */
const LINE_HIT_PX = 6;
const LINE_TOUCH_PX = 8;

const orbiterLines = (value: string | null): "all" | "chosen" | "none" => (value === "chosen" || value === "none" ? value : "all");

/**
 * The `<wakusei-space>` custom element: the Earth, the Moon, the Sun and the planets where they are at a date and time, drawn with three.js through the shared renderer. It takes `center`
 * (`"lon,lat"`), `time` (`now` or an ISO date), `speed` (1 is real time, 0 pauses, 86400 is a day a second, negative runs backwards), `scale` (`compressed` or `true`), `look` (`realistic` or `painted`),
 * `light` (`sun` or `lit`), `lang` (`en`, `ja` or `fr`: the names), `labels` and `orbits` (`off` hides them), `moons` (`major`, the default, or `all`: every known moon of every planet as a clickable dot with its orbit, from `/moon-catalogue`, fetched when first asked for), `moons-of` (`"jupiter=all saturn=major"`: a planet's own choice) and `moon-colors` (`group` or `direction`: what the orbits' colours indicate), and `texture-base`, `texture-far-base`, `max-texture` and `tiles` (where the finer map tiles are, for a close zoom; `off` for none). Positions come from this package's own models. It draws
 * only when something changes, and nothing while it is off screen.
 *
 * The names and markers of bodies outside the system in the middle of the view are drawn at half strength (`far-opacity`, 0 to 1). A body under the pointer, a finger or the keyboard's focus highlights its own system instead and
 * sends `wakusei-body-hover` with the body and its system (`wakusei-body-hover-end` when none is). `sight()` reports which bodies are in view and, for the rest, the edge of the picture each lies beyond; `wakusei-sight`
 * fires when that changes. None of these draws the picture again.
 *
 * `immersive` makes it a full-screen view: it fills the box it is in, whatever the shape (the body looked at is framed by the shorter side), the plain wheel zooms and a drag anywhere on it turns it. Without it Ctrl, Command or Alt with the wheel zooms and the plain wheel scrolls the page.
 *
 * It has the shared view controls built in: a drag turns the camera round the body, two fingers pinch, Ctrl, Command or Alt with the wheel zooms (the plain wheel scrolls the page), and the arrow keys, + and - and 0 work once it is
 * focused. `controls="none"` turns them off; `zoom-min` and `zoom-max` set the range (a millionth to 3 by default); a `<kazoku-view-controls for="...">` takes over and reads the range.
 *
 * While time runs (`speed` is not 0) it sends `wakusei-timechange` with `detail: { time, running: true }`, `time` being the moment shown in milliseconds since 1970, at most four times a second however fast the picture is
 * drawn, and once with `running: false` when the clock pauses (`speed` set to 0), so a page can write the date into its date box. It is not sent for a `time` the page sets itself. `wakusei-time` is sent at every step the clock takes.
 *
 * @example
 * ```ts no-run
 * import type { WakuseiSpace } from "@johnmorrisdotca/wakusei-planets/space/element";
 *
 * const space = document.createElement("wakusei-space") as WakuseiSpace;
 * space.setAttribute("time", "2026-11-02T12:00Z");
 * space.setAttribute("speed", "86400");
 * space.addEventListener("wakusei-timechange", (event) => {
 *   const { time, running } = (event as CustomEvent<{ time: number; running: boolean }>).detail;
 *   console.log(new Date(time).toISOString(), running ? "running" : "held");
 * });
 * document.body.append(space);
 * ```
 */
export class WakuseiSpace extends HTMLElement {
  static observedAttributes = ["center", "time", "speed", "scale", "labels", "labels-always", "covered", "roadster", "spacecraft", "orbiters", "asteroids", "orbiter", "orbiter-lines", "orbiter-track", "orbits", "path-hit", "help", "look", "light", "lang", "data", "arrows", "help-through", "help-place", "places", "surface-names", "site-flags", "earth-places", "earth-places-look", "earth-place-layers", "body-places", "all-moons", "moons", "moons-of", "moon-colors", "far-opacity", "transition", "pace", "frame", "pair-with", "belts", "moon-size", ...MOON_FILTER_ATTRIBUTES, ...NAME_LABEL_ATTRIBUTES];

  #model: SpaceModel = newSpaceModel();
  #moons: MoonsChoice = "major";
  #moonsOf: Partial<Record<string, MoonsChoice>> = {};
  #moonFilter: MoonFilter = {};
  #moonFilterKey = "{}";
  #moonSourceKey: string | undefined;
  #catalogue: typeof import("../moon-catalogue.ts") | undefined;
  #catalogueLoading = false;
  #clock: GameClock = createGameClock("now", 1);
  #view: View | undefined;
  #gate: Gate | undefined;
  #taken: { renderer: SharedRenderer<ThreeParts>; release(): void } | undefined;
  #stage: HTMLElement | undefined;
  #labelBox: HTMLElement | undefined;
  #state: SpaceState = "loading";
  #timer: ReturnType<typeof setTimeout> | undefined;
  #announced = -Infinity;
  #pool = new Map<string, HTMLElement>();
  #places: Record<string, BodyPlace | null> | undefined;
  #names: Partial<Record<string, string>> = {};
  #keepOut: readonly KeepOut[] = [];
  #favourites: ReadonlySet<string> = new Set();
  #short: Readonly<Record<string, string | { en?: string; ja?: string; fr?: string }>> = {};
  #selected: BodyId | null = null;
  #scaleNames: Partial<Record<ScaleMode, string>> = {};
  #rings = new Map<string, HTMLElement>();
  #scaleLine: HTMLElement | undefined;
  #noteLine: HTMLElement | undefined;
  #oortLabel: HTMLElement | undefined;
  #lineLayer: SVGElement | undefined;
  #pathLayer: SVGElement | undefined;
  #lineName: HTMLElement | undefined;
  #pathKept: PathRequest[] = [];
  #pathDropped = 0;
  #pathDrawn = 0;
  #pathUnresolved = 0;
  #pathHit = 8;
  #pathScreens: PathScreen[] = [];
  #pathOverrides: Record<string, Partial<PathStyle> | null> = {};
  #pathTable: Record<string, PathStyle> = styleTable({});
  /** The belt the camera is flying through, and the point it flies on (the ride's target, to know the ride is still this one). */
  #flight: { belt: BeltId; point: ReturnType<typeof beltFlight> } | null = null;
  #spacing = new Map<BeltId, { known: number; drawn: number }>();
  #hint = "choose to look at it";
  #painter: WakuseiPainter | undefined;
  #door: DoorHost = createDoorHost(
    this,
    {
      // the package's own: the pictures and the positions of the bodies drawn, and the finer tiles of a window on a body (the folder's: a source of a page's is counted by its id)
      own: () => {
        const own: Credit[] = [];
        const drawn = this.#model.painted.bodies;
        if (drawn > 0) own.push(ownCredit("wakusei-pictures", drawn), ownCredit("wakusei-orbits", drawn));
        for (const [id, used] of Object.entries(this.#model.door.used)) if (this.#door.book.get(id) === undefined) own.push(ownCredit(id, used));
        return own;
      },
      used: () => new Map(Object.entries(this.#model.door.used)),
    },
    { kinds: ["tiles", "records"] },
    () => this.#gate?.request(),
  );
  #focusBeforeRide: BodyId = "earth";
  #lostTold = false;
  #hands: ElementControls | undefined;
  #markLayer: PlaceLayerView | undefined;
  #markList: { body: BodyId; list: readonly Place[] } | undefined;
  /** The body the camera stands at while `turnTo` has turned the view to another: the body looked at is `to`, the camera is still at `at`. Let go when the camera goes to a body. */
  #turned: { at: BodyId; to: BodyId } | null = null;
  #markLoading: BodyId | undefined;
  #markHeard: (() => void) | undefined;
  #placeGlide = 0;
  #earthLayer: EarthPlaceLayerView | undefined;
  #earthSurface: Parameters<NonNullable<Parameters<typeof createSpaceItem>[1]["onEarth"]>>[0] = null;
  #earthHeard: (() => void) | undefined;
  #earthList: { text: string; list: readonly EarthPlace[] } | undefined;
  #earthOmitted = 0;
  #bodyLayer: EarthPlaceLayerView | undefined;
  #bodySurfaces: readonly BodySurface[] = [];
  #bodyList: { text: string; list: readonly PlaceOnBody[]; bodies: readonly string[] } | undefined;
  #bodyOmitted = 0;
  // the pointer event of the last press a beam took, so the body under it is not pressed as well
  #beamPress: PointerEvent | undefined;
  #surface: Parameters<NonNullable<Parameters<typeof createSpaceItem>[1]["onSurface"]>>[0] = null;

  /** The shared controller behind the element's own hands: for a page that moves the view itself, such as `controller.set({ zoom: space.zoomFor("moon") })`. It is there while the element is connected, whether `controls` is `none` or not. */
  get controller(): ViewController | undefined {
    return this.#hands?.controller;
  }

  connectedCallback(): void {
    this.#model.centre = readCentre(this.getAttribute("center")) ?? this.#model.centre;
    this.#clock = createGameClock(readTime(this.getAttribute("time")), this.#readSpeed());
    this.#model.time = this.#clock.time;
    this.#model.mode = this.getAttribute("scale") === "compressed" ? "compressed" : "true";
    this.#model.moonSize = readMoonSize(this.getAttribute("moon-size") ?? 2);
    this.#model.labels = this.getAttribute("labels") !== "off";
    this.#labelsAlways = this.hasAttribute("labels-always") && this.getAttribute("labels-always") !== "off";
    this.#covered = readCovered(this.getAttribute("covered"));
    this.roadster = this.hasAttribute("roadster") && this.getAttribute("roadster") !== "off";
    const craft = this.getAttribute("spacecraft");
    if (craft !== null && craft !== "off") this.spacecraft = craft;
    this.orbiters = this.hasAttribute("orbiters") && this.getAttribute("orbiters") !== "off";
    this.asteroids = this.hasAttribute("asteroids") && this.getAttribute("asteroids") !== "off";
    this.#model.orbiterChosen = this.getAttribute("orbiter") || null;
    this.#model.orbiterLines = orbiterLines(this.getAttribute("orbiter-lines"));
    this.#model.orbiterTrack = this.hasAttribute("orbiter-track") && this.getAttribute("orbiter-track") !== "off";
    this.#model.orbits = this.getAttribute("orbits") !== "off";
    this.#model.arrowCount = arrowCount(this.getAttribute("arrows"));
    this.#model.help = this.hasAttribute("help") && this.getAttribute("help") !== "off";
    this.#model.helpThrough = this.hasAttribute("help-through") && this.getAttribute("help-through") !== "off";
    this.#model.helpPlace = readHelpPlace(this.getAttribute("help-place"));
    this.#model.frame = readFrame(this.getAttribute("frame"));
    this.#model.pairWith = readBody(this.getAttribute("pair-with") ?? "") || null;
    this.#travel = { kind: readTravel(this.getAttribute("transition"), "turn-travel"), pace: readPace(this.getAttribute("pace"), 1) };
    this.#model.look = this.getAttribute("look") === "painted" ? "painted" : "realistic";
    this.#model.light = readLight(this.getAttribute("light"));
    this.#relabel();
    this.#door.book.ownOnly(this.getAttribute("data") === "own");
    this.#model.belts = readBelts(this.getAttribute("belts"));
    if (this.#door.book.get(BELTS_SOURCE_ID) === undefined) this.#door.book.addSource(beltsSource());
    this.#door.book.enableSource(BELTS_SOURCE_ID, this.#model.belts.length > 0);
    this.#model.stepMs = Math.max(1000, Math.abs(this.#clock.speed) * 1000);
    this.#model.speed = this.#clock.speed;
    if (!this.hasAttribute("role")) this.setAttribute("role", "img");
    if (!this.hasAttribute("tabindex")) this.setAttribute("tabindex", "0");
    if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", "The Earth, the Moon, the Sun and the planets in their places for the date shown");

    const root = this.shadowRoot ?? this.attachShadow({ mode: "open" });
    root.innerHTML = STYLE;
    this.#stage = root.getElementById("stage")!;
    this.#labelBox = root.getElementById("labels")!;
    this.#scaleLine = root.querySelector<HTMLElement>(".sp-scale")!;
    this.#regionLine = root.getElementById("region")!;
    this.#noteLine = root.querySelector<HTMLElement>(".sp-note")!;
    this.#oortLabel = root.querySelector<HTMLElement>(".sp-oort")!;
    this.#lineLayer = root.querySelector<SVGElement>(".sp-line")!;
    this.#pathLayer = root.querySelector<SVGElement>(".sp-paths")!;
    this.#lineName = root.querySelector<HTMLElement>(".sp-linename")!;
    this.#nameScale();
    this.#showRegion();
    this.#pool.clear();
    this.#rings.clear();
    this.#arrows.clear();

    const nav = navigator as Navigator & { deviceMemory?: number };
    this.#gate = createGate(1000 / frameCap(30, { deviceMemory: nav.deviceMemory, hardwareConcurrency: nav.hardwareConcurrency }), () => this.#view?.invalidate());
    this.#stage.addEventListener("webglcontextlost", this.#lost, true);
    this.#stage.addEventListener("webglcontextrestored", this.#restored, true);

    const taken = takeRenderer((state) => {
      if (state === "unavailable") this.#fail("WebGL is not available");
    });
    this.#taken = taken;
    const item = createSpaceItem(this.#model, {
      painter: () => this.#painterNow(),
      book: this.#door.book,
      cap: () => this.#textureCap(),
      invalidate: () => this.#gate?.request(),
      advance: () => this.#advance(),
      onLabels: (places) => {
        this.#placeLabels(places);
        this.#paintPaths();
        this.#placeOort();
        this.#door.announce();
        this.#announceFrame();
      },
      onPlaces: (places) => {
        this.#places = places;
      },
      onCamera: () => this.#announceCamera(),
      onSight: (bodies, frame) => this.#see(bodies, frame),
      wantSight: () => this.#sightAsked || this.#sightListeners.size > 0,
      onSurface: (surface) => {
        this.#surface = surface;
        this.#markSurface();
      },
      wantEarth: () => this.hasAttribute("earth-places"),
      onEarth: (surface) => {
        this.#earthSurface = surface;
        this.#layEarthPlaces();
      },
      wantBodyPlaces: () => this.#bodyWanted(),
      onBodyPlaces: (surfaces) => {
        this.#bodySurfaces = surfaces;
        this.#layBodyPlaces();
      },
      onMoving: () => this.#gate?.request(),
      onRideLost: () => this.#rideLost(),
      onPainterError: (error) => this.dispatchEvent(new CustomEvent("wakusei-bodies-unavailable", { detail: { reason: error instanceof Error ? error.message : String(error) } })),
    });
    this.#view = taken.renderer.view(this.#stage, item, { still: null });
    this.#set("loading");
    void this.#view.focus().then((live) => {
      if (live) {
        this.#set("live");
        this.dispatchEvent(new CustomEvent("wakusei-ready"));
      } else if (this.#state === "loading") this.#set("unavailable");
    });
    this.#schedule();
    this.addEventListener("pointerdown", this.#down);
    this.addEventListener("pointermove", this.#move, { passive: true });
    this.addEventListener("pointerleave", this.#leave);
    // before the shared hands (which hear it after this): a plain wheel in an immersive view zooms
    this.addEventListener("wheel", this.#wheel, { capture: true, passive: false });
    this.#hands = carryControls(this, { limits: CARRIED_LIMITS, onChange: (view, info) => this.setView(view, info.final, info.reason) });
    this.#markHeard = onPlacesLoader(() => {
      this.#markList = undefined;
      this.#markSurface();
    });
    this.#earthHeard = onEarthPlacesLayout(() => {
      this.#earthList = undefined;
      this.#bodyList = undefined;
      this.#askEarthPlaces();
      this.#askBodyPlaces();
    });
    this.#labelBox.addEventListener("click", this.#labelClick);
    this.#labelBox.addEventListener("focusin", this.#labelFocus);
    this.#labelBox.addEventListener("focusout", this.#labelBlur);
    this.#farStrength();
  }

  disconnectedCallback(): void {
    this.#model.framing = null;
    this.#cameraTold = null;
    this.#hands?.unbind();
    this.#hands = undefined;
    this.removeEventListener("pointerdown", this.#down);
    this.removeEventListener("pointermove", this.#move);
    this.removeEventListener("pointerleave", this.#leave);
    window.removeEventListener("pointerup", this.#lift, true);
    window.removeEventListener("pointercancel", this.#lift, true);
    if (this.#hovered !== null) this.#hover(null, this.#hoverBy);
    this.#lineKey = null;
    clearTimeout(this.#sightTimer);
    this.#sightTimer = undefined;
    this.removeEventListener("wheel", this.#wheel, { capture: true });
    window.removeEventListener("pointerup", this.#up, true);
    clearTimeout(this.#timer);
    this.#timer = undefined;
    this.#gate?.cancel();
    this.#view?.dispose();
    this.#view = undefined;
    this.#taken?.release();
    this.#taken = undefined;
    this.#markLayer?.dispose();
    this.#markLayer = undefined;
    this.#markHeard?.();
    this.#markHeard = undefined;
    this.#bodyLayer?.dispose();
    this.#bodyLayer = undefined;
    this.#bodySurfaces = [];
    this.#earthLayer?.dispose();
    this.#earthLayer = undefined;
    this.#earthSurface = null;
    this.#earthHeard?.();
    this.#earthHeard = undefined;
  }

  attributeChangedCallback(name: string, _old: string | null, value: string | null): void {
    if (name === "center") this.centre = readCentre(value) ?? { lon: 0, lat: 0 };
    else if (name === "time") this.time = readTime(value);
    else if (name === "speed") this.speed = this.#readSpeed();
    else if (name === "scale") this.scale = value === "compressed" ? "compressed" : "true";
    else if (name === "moon-size") this.moonSize = readMoonSize(value);
    else if (name === "labels") this.labels = value !== "off";
    else if (name === "labels-always") this.labelsAlways = value !== null && value !== "off";
    else if (name === "covered") this.covered = readCovered(value);
    else if (name === "roadster") this.roadster = value !== null && value !== "off";
    else if (name === "spacecraft") this.spacecraft = value === null || value === "off" ? false : value;
    else if (name === "orbiters") this.orbiters = value !== null && value !== "off";
    else if (name === "asteroids") this.asteroids = value !== null && value !== "off";
    else if (name === "orbiter") this.orbiter = value || null;
    else if (name === "orbiter-lines") this.orbiterLines = orbiterLines(value);
    else if (name === "orbiter-track") this.orbiterTrack = value !== null && value !== "off";
    else if (name === "orbits") this.orbits = value !== "off";
    else if (name === "path-hit") this.#pathHit = readPathHit(value);
    else if (name === "all-moons") this.allMoons = value !== null && value !== "off";
    else if (name === "moons") this.moons = readMoonsChoice(value);
    else if (name === "moons-of") this.moonsOf = readMoonsOf(value);
    else if ((MOON_FILTER_ATTRIBUTES as readonly string[]).includes(name)) this.moonFilter = readMoonFilter(this);
    else if (name === "moon-colors") this.moonColors = readMoonColors(value);
    else if (name === "arrows") this.arrows = arrowCount(value);
    else if (name === "help") this.help = value !== null && value !== "off";
    else if (name === "far-opacity") this.#farStrength();
    else if (name === "help-through") this.helpThrough = value !== null && value !== "off";
    else if (name === "help-place") this.helpPlace = readHelpPlace(value);
    else if (name === "frame") this.frame = readFrame(value);
    else if (name === "pair-with") this.pairWith = value;
    else if (name === "transition") this.transition = readTravel(value, "turn-travel");
    else if (name === "pace") this.pace = readPace(value, 1);
    else if (name === "look") this.look = value === "painted" ? "painted" : "realistic";
    else if (name === "light") this.light = readLight(value);
    else if (name === "data") this.#door.book.ownOnly(value === "own");
    else if (name === "belts") this.belts = readBelts(value);
    else if (name === "lang") {
      for (const [id, button] of this.#pool) this.#nameLabel(button, id);
      if (this.#places) this.#placeArrows(this.#places);
      this.#nameScale();
      this.#showRegion();
      this.#showNote();
      this.#relabel();
    } else if ((NAME_LABEL_ATTRIBUTES as readonly string[]).includes(name)) this.#relabel();
    if (name === "places" || name === "site-flags" || name === "lang" || name === "surface-names") this.#markSurface();
    if (name === "earth-places" || name === "earth-places-look" || name === "earth-place-layers") this.#askEarthPlaces();
    if (name === "body-places" || name === "earth-places-look" || name === "earth-place-layers") this.#askBodyPlaces();
  }

  /**
   * The layers of places marked on the body looked at: any of `landing` (crewed landings, landers and rovers), `crash` (crash, impact and atmospheric-entry sites), `planned` (announced landings) and `feature` (named features), from
   * the `places` attribute (`places="landing crash"`; `places` alone or `all` for every layer). Only a body with places (`PLACE_BODIES` from `/places`) shows any, and only once it is big enough on the screen. Setting it writes the attribute.
   */
  get places(): PlaceLayer[] {
    return readPlaceLayers(this.getAttribute("places"));
  }
  set places(layers: readonly PlaceLayer[] | null) {
    if (layers === null || layers.length === 0) this.removeAttribute("places");
    else this.setAttribute("places", layers.join(" "));
  }
  /**
   * Whether the places carry their country's flag (the attribute `site-flags`): the tip of a place with a country shows its flag, and on a body close enough on the screen (110 pixels of radius) the landing sites (`LANDING_SITES` from
   * `/landing-sites`) are named beside their dots, each with its flag. The flag is `<hata-flag>` from `@johnmorrisdotca/hata`, which the page imports itself (`import "@johnmorrisdotca/hata/element/define"`); until it is defined the name stands alone. Needs `places`.
   * The `wakusei-place` event's detail carries the landing site as `site` where the place is one. Setting it writes the attribute.
   */
  get siteFlags(): boolean {
    return this.hasAttribute("site-flags");
  }
  set siteFlags(on: boolean) {
    this.toggleAttribute("site-flags", on);
  }
  /** The marks laid on the body looked at now: each place's id, its layer and where its mark is, in CSS pixels from the view's top left. */
  get placesShown(): readonly { id: string; layer: PlaceLayer; x: number; y: number }[] {
    return this.#markLayer?.shown ?? [];
  }

  /**
   * Names of the most important features on the body looked at, on by default (`surface-names`). A bare attribute or `on` is the view's own cap. A positive number is how many, at most. `off` or `0` turns them off.
   * Fame comes first, then size. They are written only on the side facing the camera, fade at the limb, and never overlap. Setting the property writes the attribute.
   *
   * @example
   * ```ts no-run
   * document.querySelector("wakusei-space")!.setAttribute("surface-names", "8");
   * ```
   */
  get surfaceNames(): number | boolean {
    const read = readSurfaceNames(this.getAttribute("surface-names"));
    return read.on ? (read.limit ?? true) : false;
  }
  set surfaceNames(value: number | boolean) {
    if (value === false || value === 0) this.setAttribute("surface-names", "off");
    else if (value === true) this.removeAttribute("surface-names");
    else this.setAttribute("surface-names", String(value));
  }

  /**
   * The reader's own place and the places they keep, drawn on the Earth wherever the camera looks: a list of `{ id, lon, lat, label, kind, color }` (`kind` is `here` or `favourite`), as JSON in the attribute `earth-places`.
   * Each is a marker standing out of the ground that turns with the Earth, is hidden on the far side, fades at the edge and keeps its size in pixels; a name shows beside it when there is room, never over another name. Setting the property
   * writes the attribute, and an empty list takes it away. It reads as the list chikyu-earth cleaned (a place with a longitude or latitude out of range is left out, at most 5,000). It draws nothing, and reads as empty, until the page has
   * imported `@johnmorrisdotca/wakusei-planets/earth-places`, which brings chikyu-earth's layout (an optional peer).
   *
   * @example
   * ```ts no-run
   * import "@johnmorrisdotca/wakusei-planets/earth-places";
   * import type { WakuseiSpace } from "@johnmorrisdotca/wakusei-planets/space/element";
   *
   * const space = document.querySelector<WakuseiSpace>("wakusei-space")!;
   * space.earthPlaces = [{ id: "me", lon: -79.4, lat: 43.7, label: "You are here", kind: "here" }];
   * ```
   */
  get earthPlaces(): EarthPlace[] {
    return [...this.#readEarthPlaces()];
  }
  set earthPlaces(list: readonly EarthPlace[] | null) {
    if (list === null || list.length === 0) this.removeAttribute("earth-places");
    else this.setAttribute("earth-places", JSON.stringify(list));
  }
  /** How the places on the Earth are drawn (the attribute `earth-places-look`): `beam` (the default), `pin` or `ring`. Setting it writes the attribute. */
  get earthPlacesLook(): EarthPlaceLook {
    return readEarthPlaceLook(this.getAttribute("earth-places-look"));
  }
  set earthPlacesLook(look: EarthPlaceLook | null) {
    if (look === null) this.removeAttribute("earth-places-look");
    else this.setAttribute("earth-places-look", look);
  }
  /**
   * Which layers of places are shown (the attribute `earth-place-layers`, a JSON object of a layer's name to true or false), for `earthPlaces` and `bodyPlaces` alike: a place whose `layer` is named `false` is left out, with its name, and cannot be pressed; any other place,
   * and any layer not named, is shown. The page hands over every place once and switches the layers, instead of building a list for each switch. Setting the property writes the attribute; an empty object takes it away. `earthPlacesShown.hidden` counts the places left out.
   *
   * @example
   * ```ts no-run
   * import "@johnmorrisdotca/wakusei-planets/earth-places";
   * import type { WakuseiSpace } from "@johnmorrisdotca/wakusei-planets/space/element";
   *
   * const space = document.querySelector<WakuseiSpace>("wakusei-space")!;
   * space.earthPlaceLayers = { harbours: false };
   * space.setEarthPlaceLayer("harbours", true);
   * ```
   */
  get earthPlaceLayers(): Record<string, boolean> {
    return readEarthPlaceLayers(this.getAttribute("earth-place-layers"));
  }
  set earthPlaceLayers(layers: Readonly<Record<string, boolean>> | null) {
    if (layers === null || Object.keys(layers).length === 0) this.removeAttribute("earth-place-layers");
    else this.setAttribute("earth-place-layers", JSON.stringify(layers));
  }
  /** Show or hide one layer of places and leave the others as they are: `earthPlaceLayers` with that layer changed. */
  setEarthPlaceLayer(name: string, shown: boolean): void {
    this.earthPlaceLayers = { ...this.earthPlaceLayers, [name]: shown };
  }
  /** The markers laid on the Earth now, as the last draw left them: each place's id and kind, where its foot is in CSS pixels from the view's top left and whether its name is drawn; `omitted` counts the places in sight beyond the first `EARTH_PLACE_MARKS`, and `hidden` the places left out because their layer is off. */
  get earthPlacesShown(): { marks: readonly EarthPlaceMark[]; omitted: number; hidden: number } {
    const all = this.#readEarthPlaces();
    return { marks: this.#earthLayer?.shown ?? [], omitted: this.#earthOmitted, hidden: all.length - shownEarthPlaces(all, this.earthPlaceLayers).length };
  }

  /**
   * The places laid on the bodies other than the Earth wherever the camera looks, drawn as the Earth's are (`earthPlaces`): a list of `{ body, id, lon, lat, label, kind, color }`, `body` being `moon`, `mars`, `ceres` and so on (an entry for `earth` is not drawn:
   * the Earth has `earthPlaces`). Each is a beam, a pin or a ring (`earthPlacesLook`) on the ground of its body, hidden on the far side, named beside it when there is room, never over a body's name. A body smaller than 40 CSS pixels of radius carries none, and at most
   * `EARTH_PLACE_MARKS` stand up in all, the reader's `here` places first. `loadPlaceHits` and `hitToBodyPlace` from `@johnmorrisdotca/wakusei-planets/places/search` make the list from saved ids. Like the Earth's, it needs
   * `@johnmorrisdotca/wakusei-planets/earth-places` imported (chikyu-earth's layout, an optional peer). A press that did not move on a drawn name or a foot ring is the event `wakusei-body-place`. Setting it writes the attribute `body-places`.
   *
   * @example
   * ```ts no-run
   * import "@johnmorrisdotca/wakusei-planets/space/element";
   * import "@johnmorrisdotca/wakusei-planets/earth-places";
   *
   * const space = document.querySelector("wakusei-space")!;
   * space.bodyPlaces = [{ body: "moon", id: "moon/apollo-11-lunar-module", lon: 23.4731, lat: 0.6742, label: "Apollo 11 lunar module" }];
   * space.addEventListener("wakusei-body-place", (event) => console.log((event as CustomEvent).detail));
   * ```
   */
  get bodyPlaces(): PlaceOnBody[] {
    return [...this.#readBodyPlaces()];
  }
  set bodyPlaces(list: readonly PlaceOnBody[] | null) {
    if (list === null || list.length === 0) this.removeAttribute("body-places");
    else this.setAttribute("body-places", JSON.stringify(list));
  }
  /** The markers laid on the other bodies now, as the last draw left them: each place's body, id and kind, where its foot is in CSS pixels from the view's top left and whether its name is drawn; `omitted` counts the places in sight beyond the first `EARTH_PLACE_MARKS`, and `hidden` the places left out because their layer is off. */
  get bodyPlacesShown(): { marks: readonly PlaceOnBodyMark[]; omitted: number; hidden: number } {
    const all = this.#readBodyPlaces();
    return { marks: (this.#bodyLayer?.shown ?? []) as readonly PlaceOnBodyMark[], omitted: this.#bodyOmitted, hidden: all.length - shownEarthPlaces(all, this.earthPlaceLayers).length };
  }

  /**
   * Go to a place on a body: the view glides to the body (as `goTo` does), or on the body looked at turns round it, and the camera comes to rest straight above the place. The place is an id (`mars/perseverance`) or an English, Japanese or French name, on the body looked at
   * unless `body` names another. The zoom stays on the same body and is 1 (the whole body) on another, unless `zoom` is given. Resolves the place, or `undefined` when the body has no place by that name or cannot be looked at.
   *
   * @param text - The place's id or name.
   * @param options - `body`, `smooth` (true by default) and `zoom`.
   * @returns The place, once the move has started.
   */
  async goToPlace(text: string, options: { body?: BodyId | string; smooth?: boolean; zoom?: number } = {}): Promise<Place | undefined> {
    const body = options.body === undefined ? this.#model.focus : readBody(options.body);
    if (body === undefined || !(PLACE_BODIES as readonly string[]).includes(body)) return undefined;
    const list = await this.#loadMarks(body);
    const place = findPlace(list, text);
    if (place === undefined) return undefined;
    const model = this.#model;
    const same = body === model.focus;
    const zoom = options.zoom ?? (same ? model.view.zoom : 1);
    // on another body the view glides there (as goTo does) and arrives over the place; on the same one it turns round the body to it, never through it
    if (!same && !this.goTo(body, { smooth: options.smooth, zoom })) return undefined;
    // the camera sits along the place's outward direction, which the view's yaw and tilt give as a place on the Earth's globe at the moment the view was last pointed
    const { pole, meridian } = orientation(body, model.time);
    const east = cross(pole, meridian);
    const c = Math.cos(place.lat * RAD);
    const d: Vec3 = [0, 1, 2].map((i) => c * Math.cos(place.lon * RAD) * meridian[i]! + c * Math.sin(place.lon * RAD) * east[i]! + Math.sin(place.lat * RAD) * pole[i]!) as unknown as Vec3;
    model.anchor ??= model.time;
    const earth = orientation("earth", model.anchor);
    const lat = Math.asin(Math.max(-1, Math.min(1, dot(d, earth.pole)))) / RAD;
    const lon = Math.atan2(dot(d, cross(earth.pole, earth.meridian)), dot(d, earth.meridian)) / RAD;
    const from = { ...model.view };
    const to = { yaw: model.centre.lon - lon, tilt: model.centre.lat - lat, zoom };
    to.yaw = from.yaw + ((((to.yaw - from.yaw + 180) % 360) + 360) % 360) - 180;
    const apply = (yaw: number, tilt: number, z: number, final: boolean): void => {
      if (this.#hands !== undefined && !this.hasAttribute("data-kazoku-bar")) this.#hands.controller.set({ yaw, tilt, zoom: z }, final, "place");
      else this.setView({ yaw, tilt, zoom: z, roll: from.roll, panX: from.panX, panY: from.panY }, final);
    };
    const glide = (this.#placeGlide += 1);
    const reduced = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!same || options.smooth === false || reduced || typeof requestAnimationFrame !== "function") {
      apply(to.yaw, to.tilt, to.zoom, true);
      return place;
    }
    const start = performance.now();
    const step = (): void => {
      if (glide !== this.#placeGlide || !this.isConnected) return;
      const k = Math.min(1, (performance.now() - start) / 900);
      const ease = k * k * (3 - 2 * k);
      apply(from.yaw + (to.yaw - from.yaw) * ease, from.tilt + (to.tilt - from.tilt) * ease, from.zoom + (to.zoom - from.zoom) * ease, k >= 1);
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    return place;
  }

  /**
   * Which point of the body in the middle of the view is under the camera, as a longitude (east) and latitude (north) in the body's own fixed frame at the moment shown: the camera looks along the line
   * from that point through the body's centre. It carries the body's spin and, for the Moon, the way its pole and prime meridian are set; a camera held in the stars sees the body turn under it, so the same
   * view names another point as the clock runs. Beside a moon (`ride(moon, { view: "beside" })`, the way a moon is visited) it is the point under the line from the moon's centre to the camera. `null` while the camera is riding along with anything else. `faceTo` is the other way round.
   *
   * @returns The point, or `null`.
   *
   * @example
   * ```ts no-run
   * import type { WakuseiSpace } from "@johnmorrisdotca/wakusei-planets/space/element";
   *
   * const space = document.querySelector<WakuseiSpace>("wakusei-space")!;
   * space.goTo("moon");
   * console.log(space.subCameraPoint());
   * ```
   */
  subCameraPoint(): { lon: number; lat: number } | null {
    const model = this.#model;
    const ride = model.ride;
    if (ride !== null) {
      // beside a moon (the way a moon is visited): the camera stands outside it, so the point is the one under the line from the moon's centre to the camera as the last draw left it
      if (ride.view !== "beside" || typeof ride.target !== "string") return null;
      // worked out from the view as it is now (the camera `besideMoon` gives for it), not from the last draw, so a turn just made is already counted
      const moon = ride.target as BodyId;
      const camera = besideMoon({ ...this.#besideInput(moon), zoom: model.view.zoom, yaw: model.view.yaw, tilt: model.view.tilt });
      const here = this.#site(moon).at;
      const away: Vec3 = [camera.position[0] - here[0], camera.position[1] - here[1], camera.position[2] - here[2]];
      return length(away) < 1e-12 ? null : facingPoint(moon, away, model.time);
    }
    // the stars' direction (with what a drag in a held frame added to the controls), carried to now when the frame holds the camera to a body or a pair
    const anchor = model.anchor ?? model.time;
    const bias = model.holdBias !== null && model.holdBias.anchor === model.anchor ? model.holdBias : { yaw: 0, tilt: 0, up: [0, 1, 0] as Vec3 };
    const base = groundDirection(model.centre.lon - model.view.yaw - bias.yaw, Math.max(-90, Math.min(90, model.centre.lat - model.view.tilt - bias.tilt)), anchor);
    const held = model.frame !== "stars" && model.frameDrawn.drawn !== "stars" && model.anchor !== null;
    return facingPoint(model.focus, held ? heldAim(model, model.focus, base, bias.up, model.mode, (id) => this.#site(id).at, 0).aim : base, model.time);
  }

  /**
   * Turn the view round the body in the middle so that a point of its surface (east longitude, north latitude, degrees) is under the camera: a glide the way `goToPlace` goes (at once with `smooth: false`
   * or for a reader who prefers reduced motion); the zoom stays. The turn is the shorter way round and never through the body. Beside a moon it stands the camera as near the side the point is on as the view allows (the camera keeps beyond the moon, off the line to its planet). Returns false while the camera is riding along with anything else.
   *
   * @param point - The longitude and latitude to bring to the middle.
   * @param options - `smooth` (true by default).
   * @returns Whether the turn was made.
   *
   * @example
   * ```ts no-run
   * import type { WakuseiSpace } from "@johnmorrisdotca/wakusei-planets/space/element";
   *
   * const space = document.querySelector<WakuseiSpace>("wakusei-space")!;
   * space.faceTo({ lon: 30.8, lat: 20.2 }, { smooth: false });
   * ```
   */
  faceTo(point: { lon: number; lat: number }, options: { smooth?: boolean } = {}): boolean {
    const model = this.#model;
    if (!Number.isFinite(point.lon) || !Number.isFinite(point.lat)) return false;
    const ride = model.ride;
    if (ride !== null && (ride.view !== "beside" || typeof ride.target !== "string")) return false;
    model.anchor ??= model.time;
    const from = { ...model.view };
    let to: { yaw: number; tilt: number };
    if (ride !== null) {
      // beside a moon: the pair of the ride's yaw and tilt that stands the camera nearest the side of the moon the point is on (the view keeps the camera beyond the moon, so some sides are only approached)
      const moon = ride.target as BodyId;
      const { moon: at, moonRadius, host, hostRadius, sun, north, aspect } = this.#besideInput(moon);
      const found = besideFace({ moon: at, moonRadius, host, hostRadius, sun, north, aspect, zoom: from.zoom }, moon, point, model.time);
      to = { yaw: from.yaw + ((((found.yaw - from.yaw + 180) % 360) + 360) % 360) - 180, tilt: found.tilt };
    } else to = faceView(model.focus, point, model.centre, model.anchor, model.time, from.yaw);
    const apply = (yaw: number, tilt: number, final: boolean): void => {
      if (this.#hands !== undefined && !this.hasAttribute("data-kazoku-bar")) this.#hands.controller.set({ yaw, tilt, zoom: from.zoom }, final, "place");
      else this.setView({ yaw, tilt, zoom: from.zoom, roll: from.roll, panX: from.panX, panY: from.panY }, final);
    };
    const glide = (this.#placeGlide += 1);
    const reduced = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (options.smooth === false || reduced || typeof requestAnimationFrame !== "function") {
      apply(to.yaw, to.tilt, true);
      return true;
    }
    const start = performance.now();
    const step = (): void => {
      if (glide !== this.#placeGlide || !this.isConnected) return;
      const k = Math.min(1, (performance.now() - start) / 900);
      const ease = k * k * (3 - 2 * k);
      apply(from.yaw + (to.yaw - from.yaw) * ease, from.tilt + (to.tilt - from.tilt) * ease, k >= 1);
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    return true;
  }

  /** What `besideMoon` is given for a moon, without the view's zoom, yaw and tilt: the places and sizes the scene draws with, worked out the same way. */
  #besideInput(moon: BodyId): Omit<Parameters<typeof besideMoon>[0], "zoom" | "yaw" | "tilt"> {
    const host = (hostOf(moon) ?? "earth") as BodyId;
    const m = this.#site(moon), h = this.#site(host);
    const aspect = this.clientWidth > 0 && this.clientHeight > 0 ? this.clientWidth / this.clientHeight : 16 / 9;
    return { moon: m.at, moonRadius: m.radius, host: h.at, hostRadius: h.radius, sun: this.#site("sun").at, north: orientation(host, this.#model.time).pole, aspect };
  }

  #readEarthPlaces(): readonly EarthPlace[] {
    const text = this.getAttribute("earth-places");
    const using = earthPlacesLayout();
    if (text === null || using === undefined) return [];
    if (this.#earthList?.text === text) return this.#earthList.list;
    // the places that matter most first: where the reader is, then the rest in the order given, then those whose name is low
    const ordered = inMarkOrder(using.read(text));
    this.#earthList = { text, list: ordered };
    return ordered;
  }

  /** The places, the look or the layout changed: lay them from the last draw's Earth, or when there was none ask for one draw to learn it. */
  #askEarthPlaces(): void {
    if (!this.hasAttribute("earth-places")) {
      this.#earthLayer?.dispose();
      this.#earthLayer = undefined;
      this.#earthSurface = null;
      this.#earthOmitted = 0;
      return;
    }
    if (this.#earthSurface !== null) this.#layEarthPlaces();
    else this.#gate?.request();
  }

  /** Lay the places over the Earth as the last draw left it, or take them away. Draws nothing: it runs inside the draw the view makes anyway. */
  #layEarthPlaces(): void {
    const surface = this.#earthSurface;
    const root = this.shadowRoot;
    const using = earthPlacesLayout();
    const clear = (): void => {
      this.#earthLayer?.clear();
      this.#earthOmitted = 0;
    };
    if (surface !== null && this.#covered !== "name" && this.#places?.["earth"]?.behind !== undefined) return clear();
    if (surface === null || root === null || using === undefined || !this.hasAttribute("earth-places") || !(surface.radiusPx >= EARTH_PLACES_FROM_PX)) return clear();
    const places = shownEarthPlaces(this.#readEarthPlaces(), this.earthPlaceLayers);
    if (places.length === 0) return clear();
    this.#earthLayer ??= createEarthPlaceLayer(root, { press: (mark, event, place) => this.#pressBeam("earth", mark, event, place) });
    const layer = this.#earthLayer;
    const facts = BODIES.earth;
    const scale: Vec3 = [1, 1 - facts.flattening, 1];
    const view = spotView({ ...surface, scale });
    const sun = surface.sun === null ? null : pointUnder(surface.sun, surface.pole, surface.meridian);
    const look = this.earthPlacesLook;
    const laid = using.layout(places, view, look, {
      size: (place) => (place.label === undefined ? null : { width: layer.width(place.label), height: 18 }),
      taken: this.#nameBoxes.map((one) => ({ left: one.x, top: one.y, width: one.width, height: one.height })),
      sun,
    });
    // the first few in sight stand up; the rest are counted, never silently left out
    const marks = { shapes: laid.shapes.slice(0, EARTH_PLACE_MARKS), labels: laid.labels };
    marks.labels = laid.labels.filter((spot) => marks.shapes.some((shape) => shape.index === spot.index));
    this.#earthOmitted = laid.shapes.length - marks.shapes.length;
    layer.set(places, marks, look);
  }

  /** The bodies the page has places on (the scene lays their surfaces at each draw), none without the layout, or the Earth's, which `earth-places` draws. */
  #bodyWanted(): readonly string[] {
    if (!this.hasAttribute("body-places") || earthPlacesLayout() === undefined) return [];
    this.#readBodyPlaces();
    return this.#bodyList?.bodies ?? [];
  }

  #readBodyPlaces(): readonly PlaceOnBody[] {
    const text = this.getAttribute("body-places");
    const using = earthPlacesLayout();
    if (text === null || using === undefined) return [];
    if (this.#bodyList?.text === text) return this.#bodyList.list;
    const list = readBodyPlacesWith(text, using.read);
    this.#bodyList = { text, list, bodies: bodiesOf(list) };
    return list;
  }

  /** The places, the look or the layout changed: lay them from the last draw's bodies, or ask for one draw to learn them. */
  #askBodyPlaces(): void {
    if (!this.hasAttribute("body-places")) {
      this.#bodyLayer?.dispose();
      this.#bodyLayer = undefined;
      this.#bodySurfaces = [];
      this.#bodyOmitted = 0;
      return;
    }
    if (this.#bodySurfaces.length > 0) this.#layBodyPlaces();
    this.#gate?.request();
  }

  /** Lay the places over the bodies as the last draw left them, or take them away. Draws nothing: it runs inside the draw the view makes anyway. */
  #layBodyPlaces(): void {
    const root = this.shadowRoot;
    const using = earthPlacesLayout();
    const clear = (): void => {
      this.#bodyLayer?.clear();
      this.#bodyOmitted = 0;
    };
    if (root === null || using === undefined || !this.hasAttribute("body-places") || this.#bodySurfaces.length === 0) return clear();
    const places = shownEarthPlaces(this.#readBodyPlaces(), this.earthPlaceLayers);
    if (places.length === 0) return clear();
    this.#bodyLayer ??= createEarthPlaceLayer(root, { press: (mark, event, place) => this.#pressBeam(mark.body ?? "", mark, event, place) });
    const layer = this.#bodyLayer;
    const look = this.earthPlacesLook;
    const laid = layBodyPlaces(places, this.#bodySurfaces, using, look, {
      width: (text) => layer.width(text),
      taken: this.#nameBoxes.map((one) => ({ left: one.x, top: one.y, width: one.width, height: one.height })),
      // a body under another's disc carries none of its places, as the surface marks and the Earth's places
      covered: (id) => this.#covered !== "name" && this.#places?.[id]?.behind !== undefined,
    });
    this.#bodyOmitted = laid.omitted;
    layer.set(laid.places, laid.layout, look);
  }

  /**
   * A press on a beam's name or foot ring: the event `wakusei-place-click`, `{ body, id, kind, layer, label, lon, lat, x, y }` (chikyu-earth's `chikyu-place-click` with the body; `x` and `y` are the press), and `wakusei-body-place`, `{ body, id, kind, x, y }` with the mark's foot
   * (the same for the Earth's places, `body: "earth"`). The page decides what it does; the body under the press is not pressed as well.
   */
  #pressBeam(body: string, mark: EarthPlaceMark, event: PointerEvent, place: EarthPlace): void {
    this.#beamPress = event;
    const box = this.getBoundingClientRect();
    this.dispatchEvent(new CustomEvent("wakusei-place-click", { detail: earthPlaceClick(body, place, event.clientX - box.left, event.clientY - box.top), bubbles: true, composed: true }));
    this.dispatchEvent(new CustomEvent("wakusei-body-place", { detail: { body, id: mark.id, kind: mark.kind, x: mark.x, y: mark.y }, bubbles: true, composed: true }));
  }

  async #loadMarks(body: BodyId): Promise<readonly Place[]> {
    if (this.#markList?.body === body) return this.#markList.list;
    const load = placesLoader();
    if (load === undefined) return [];
    const list = await load(body as PlaceBody);
    this.#markList = { body, list };
    return list;
  }

  /** Lay the marks of the places over the body looked at, as the last draw left it, or take them away. Draws nothing. */
  #markSurface(): void {
    const layers = this.places;
    const names = readSurfaceNames(this.getAttribute("surface-names"));
    const surface = this.#surface;
    const root = this.shadowRoot;
    // the marks lie on the body looked at: not drawn while a nearer body's disc is over it
    if (surface !== null && this.#covered !== "name" && this.#places?.[surface.id]?.behind !== undefined) {
      this.#markLayer?.clear();
      return;
    }
    if ((!names.on && layers.length === 0) || surface === null || root === null || !(PLACE_BODIES as readonly string[]).includes(surface.id)) {
      if (!names.on && layers.length === 0 && this.#markLayer !== undefined) {
        this.#markLayer.dispose();
        this.#markLayer = undefined;
        if (this.getAttribute("role") === "group") this.setAttribute("role", "img");
      } else this.#markLayer?.clear();
      return;
    }
    const id = surface.id;
    if (this.#markList?.body !== id) {
      this.#markLayer?.clear();
      if (this.#markLoading !== id && placesLoader() !== undefined) {
        this.#markLoading = id;
        void this.#loadMarks(id).then(() => {
          this.#markLoading = undefined;
          if (this.#markList?.body === id) this.#markSurface();
        }, () => {
          this.#markLoading = undefined;
        });
      }
      return;
    }
    if (this.#markLayer === undefined) {
      this.#markLayer = createPlaceLayer(root, {
        lang: () => this.#lang(),
        flags: () => this.hasAttribute("site-flags"),
        pick: (place, site, at) => this.dispatchEvent(new CustomEvent("wakusei-place", { detail: { body: id, place, site, x: at.x, y: at.y }, bubbles: true, composed: true })),
      });
      if (this.getAttribute("role") === "img") this.setAttribute("role", "group");
    }
    const facts = BODIES[id];
    const ax = facts.axesKm;
    const scale: Vec3 = ax ? [ax[1] / facts.radiusKm, ax[2] / facts.radiusKm, ax[0] / facts.radiusKm] : [1, 1 - facts.flattening, 1];
    // what the page draws over the body that a name keeps off: the names of the other bodies and of the craft (not the body's own name, which is the body they are written on), and the dots of the craft and the other bodies
    const keepClear: Obstacle[] = this.#nameBoxes.filter((one) => one.id !== id).map((one) => ({ x: one.x + one.width / 2, y: one.y + one.height / 2, halfWidth: one.width / 2, halfHeight: one.height / 2 }));
    for (const [other, at] of Object.entries(this.#places ?? {})) if (at !== null && other !== id) keepClear.push({ x: at.x, y: at.y, halfWidth: 8, halfHeight: 8 });
    this.#markLayer.set(marksToShow(this.#markList.list, layers, { ...surface, scale }, facts.radiusKm, names, keepClear, this.#lang()), surface.radiusPx);
  }

  #bodyLabel: NameLabelOptions | null | undefined;
  /**
   * The name written on each body's globe (`{ look: "painted", strength: 0.5, repeat: "once", latitude: 0, facing: false, font: "Microma JP", fallbackFont: "" }`), or `null` for none. Set, it takes the place of the
   * `body-label` attributes; set to `undefined` the attributes are read again. The text is each body's own name in the element's `lang` (capitals in English). A body too small on the screen (24 CSS pixels of radius by default) carries none.
   */
  get bodyLabel(): NameLabelOptions | null {
    return this.#bodyLabel !== undefined ? this.#bodyLabel : readNameLabel(this);
  }
  set bodyLabel(value: NameLabelOptions | null | undefined) {
    this.#bodyLabel = value;
    this.#relabel();
  }
  /** Tell the scene the name on the globes changed (the attributes, the property or the language): each body is told once at the next draw. */
  #relabel(): void {
    const options = this.bodyLabel;
    this.#model.label = options === null ? null : { ...options, lang: this.#lang() };
    this.#model.labelVersion += 1;
    this.#gate?.request();
  }

  /** The home place the camera starts above, as longitude and latitude in degrees. */
  get centre(): { lon: number; lat: number } {
    return { ...this.#model.centre };
  }
  set centre(value: { lon: number; lat: number }) {
    this.#model.centre = { ...value };
    this.#gate?.request();
  }

  /** The moment shown: milliseconds since the epoch, or "now" to follow the clock. Setting it points the camera at the same place on the ground again. */
  get time(): number {
    this.#advance();
    return this.#model.time;
  }
  set time(value: number | Date | "now") {
    this.#clock.set(value instanceof Date ? value.getTime() : value);
    this.#model.time = this.#clock.time;
    this.#model.anchor = null;
    this.#schedule();
    this.#gate?.request();
  }

  /** Seconds of game time per second: 1 is real time, 0 holds still, negative runs backwards. */
  get speed(): number {
    return this.#clock.speed;
  }
  set speed(value: number) {
    // time up to this moment is worked out at the old speed (the clock does that), so a hold keeps the moment the reader saw last
    const was = this.#clock.speed;
    this.#clock.setSpeed(value);
    if (this.isConnected) this.#model.time = this.#clock.time;
    this.#model.stepMs = Math.max(1000, Math.abs(this.#clock.speed) * 1000);
    this.#model.speed = this.#clock.speed;
    this.#schedule();
    this.#gate?.request();
    if (this.#clock.speed === 0 && was !== 0) this.#announce(false);
  }

  /** `true` (the default: real distances and sizes; a body too small to see is marked with a ring and its name) or `compressed` (every direction real, the distances squeezed). The scale in use is always named on the view. */
  get scale(): ScaleMode {
    return this.#model.mode;
  }
  set scale(value: ScaleMode) {
    this.#model.mode = value;
    // a flight through a belt is at true distances: the squeezed scale does not map a camera that moves among the bodies
    if (value !== "true" && this.#flight !== null) this.leaveBelt();
    // so is the ride with an asteroid
    if (value !== "true" && this.#asteroidRide !== null) this.ride(null);
    this.#nameScale();
    this.#gate?.request();
  }

  /**
   * How many times larger than life to draw moons in the squeezed scale (`moon-size`; 2 by default, from 1 to 8). 1 is the real size. Ignored at true distances. A moon is never drawn larger than a quarter of its planet, into the planet or its rings, or across to the next moon's orbit: every moon of one planet is reduced by the same factor, so they keep their order of size, and `stats.moonSize` says the factor used.
   */
  get moonSize(): number {
    return this.#model.moonSize;
  }
  set moonSize(value: number) {
    this.#model.moonSize = readMoonSize(value);
    this.#gate?.request();
  }

  /** The words naming the scale on the view, for a page in another language (`{ true: "距離はそのまま" }`). A scale left out keeps its words in the element's `lang`. */
  get scaleNames(): Partial<Record<ScaleMode, string>> {
    return { ...this.#scaleNames };
  }
  set scaleNames(value: Partial<Record<ScaleMode, string>>) {
    this.#scaleNames = { ...value };
    this.#nameScale();
  }

  get labels(): boolean {
    return this.#model.labels;
  }
  set labels(value: boolean) {
    this.#model.labels = value;
    if (!value) for (const label of [...this.#pool.values(), ...this.#rings.values(), ...this.#arrows.values()]) label.hidden = true;
    this.#gate?.request();
  }

  #travel: { kind: TravelKind; pace: number } = { kind: "turn-travel", pace: 1 };
  #regionLine: HTMLElement | undefined;
  /** When the last zoom event was heard at a stage out from the Sun (ms of the page's clock). The events of one gesture (a pinch, a turn of the wheel) come less than `GESTURE_GAP_MS` apart: one gesture is one step. */
  #regionZoomAt = Number.NEGATIVE_INFINITY;
  /**
   * How the camera moves from one view to the next: `turn-travel` (the default: turn beside the body being left until the next is in the picture, then travel to it, never an empty frame), `direct` (a straight
   * eased glide), `look-back` (straight, watching the body left until the end), `auto` (`turn-travel`), `cut` (no move). The attribute `transition` says the same; `goTo` and `ride` take one for a single move. A
   * reader who asked for reduced motion always gets `cut`.
   */
  get transition(): TravelKind {
    return this.#travel.kind;
  }
  set transition(value: TravelKind) {
    this.#travel = { ...this.#travel, kind: readTravel(value, this.#travel.kind) };
  }
  /** How slow the moves are: the plan's own length times this (1 by default; 2 is twice as slow). The attribute `pace` says the same; `goTo` and `ride` take `duration` in milliseconds for a single move instead. */
  get pace(): number {
    return this.#travel.pace;
  }
  set pace(value: number) {
    this.#travel = { ...this.#travel, pace: readPace(value, this.#travel.pace) };
  }
  /** The stage out from the Sun the view is framed on (`inner-planets`, `asteroid-belt`, `outer-planets`, `kuiper-belt`, `whole-system`), or null for a view of a body. */
  get region(): SunRegion | null {
    return this.#model.region;
  }
  #orbitersLoading = false;
  #asteroidsLoading = false;
  /** Resolved when the records of the asteroids are in: a `goTo` or `ride` to an asteroid asked before that waits for it. */
  #asteroidsLoaded = (() => {
    let resolve!: () => void;
    const promise = new Promise<void>((done) => (resolve = done));
    return { promise, resolve };
  })();
  /** The move to an asteroid that is waiting for the records, or null: any other move or call to stop takes it back. */
  #asteroidMove: object | null = null;
  /** The asteroid the camera is at (`goTo`) or riding with (`ride`), or null. */
  #asteroidRide: string | null = null;
  /**
   * Place the asteroids of `/asteroids` in the view (the attribute `asteroids`; off by default): about a hundred bodies, each a point on its orbit on the date shown, drawn with the belts' points in the one instanced draw, and the
   * nearest few within about an astronomical unit (the true scale) named, in the page's language. A name is pressable: `wakusei-body-click` (`{ id, name, kind: "small-body" }`) and `wakusei-asteroid-click` (`{ id, name }`)
   * say which, and nothing else happens (a press does not go there: `goTo(id)` and `ride(id)` do). Each is an entry of `sight()` with `kind: "small-body"`. The records and their orbits are loaded when the option is first turned on and cost nothing
   * before; with it off nothing is worked out or drawn for them. The positions are two-body: good near each body's epoch (`ASTEROID_ACCURACY` in `/asteroids`), less so far from it. `stats.asteroids` says how many were
   * placed and named and what placing them cost.
   *
   * @example
   * ```ts no-run
   * import type { WakuseiSpace } from "@johnmorrisdotca/wakusei-planets/space/element";
   *
   * const space = document.querySelector<WakuseiSpace>("wakusei-space")!;
   * space.addEventListener("wakusei-asteroid-click", (event) => console.log((event as CustomEvent<{ id: string; name: string }>).detail.name));
   * space.asteroids = true;
   * ```
   */
  get asteroids(): boolean {
    return this.#model.asteroids;
  }
  set asteroids(value: boolean) {
    this.#model.asteroids = value;
    // an asteroid is no longer there to be at: the camera goes back where it was, and a move still waiting for the records is dropped
    if (!value) {
      this.#asteroidMove = null;
      if (this.#asteroidRide !== null) this.ride(null);
    }
    if (value && this.#model.asteroidSet === null && !this.#asteroidsLoading) {
      this.#asteroidsLoading = true;
      void import("../asteroids.ts").then(
        (mod) => {
          const list = mod.asteroidList();
          const source = mod.asteroidsSource();
          if (this.#door.book.get(source.info.id) === undefined) this.#door.book.addSource(source);
          const of = (id: string) => list.find((one) => one.id === id);
          this.#model.asteroidSet = {
            ids: list.map((one) => one.id),
            bodies: list.map((one) => mod.asteroidAsSmallBody(one)),
            name: (id) => {
              const name = of(id)?.name;
              return { en: name?.en ?? id, ja: name?.ja ?? id, fr: name?.fr ?? name?.en ?? id };
            },
            point: (id) => ({
              id,
              at: (ms) => {
                const here = eclipticToScene(mod.asteroidPosition(id, ms));
                const soon = eclipticToScene(mod.asteroidPosition(id, ms + 1000));
                return { position: here, velocity: [soon[0] - here[0], soon[1] - here[1], soon[2] - here[2]] };
              },
            }),
            distanceKm: (id) => Math.max(200, 8 * (of(id)?.diameterKm ?? 0)),
          };
          this.#door.book.enableSource(source.info.id, this.#model.asteroids);
          this.#gate?.request();
          this.#asteroidsLoaded.resolve();
        },
        () => {
          this.#asteroidsLoading = false;
        },
      );
    } else if (this.#model.asteroidSet !== null) this.#door.book.enableSource("wakusei-asteroids", value);
    this.#gate?.request();
  }
  /** Whether `key` is the view's key (`asteroidKey`) of one of the asteroids placed in the view. */
  #isAsteroid(key: string): boolean {
    const id = asteroidIdOf(key);
    return id !== undefined && this.#model.asteroids && this.#model.asteroidSet !== null && this.#model.asteroidSet.ids.includes(id);
  }
  /**
   * The asteroid a `goTo` or `ride` names, as its plain id, or `undefined` where the name is none and the call goes on as it did: `itokawa`, or `asteroid:itokawa` (the form that always means the asteroid; `europa` and `dione`
   * are moons first). Throws a `RangeError` when it is one and the option `asteroids` is off, and, with the option on, for a name that is neither a body of the view nor an asteroid.
   */
  #asteroidNamed(target: string, call: string): string | undefined {
    const lower = target.trim().toLowerCase();
    const prefixed = lower.startsWith(ASTEROID_PREFIX);
    const id = prefixed ? lower.slice(ASTEROID_PREFIX.length) : lower;
    if (!prefixed && findBody(target) !== undefined) return undefined;
    if (!ASTEROID_IDS.includes(id)) {
      if (prefixed || this.#model.asteroids) throw new RangeError(`${call}(${JSON.stringify(target)}): not a body of the view and not an asteroid of /asteroids (an asteroid's id is one of asteroidList(), such as "itokawa")`);
      return undefined;
    }
    if (!this.#model.asteroids) throw new RangeError(`${call}(${JSON.stringify(target)}): "${id}" is an asteroid of /asteroids, which the view shows only when the asteroids option is on (the attribute asteroids, or space.asteroids = true)`);
    return id;
  }
  /**
   * Go to or ride along with an asteroid: the camera moves to a point that goes round the Sun as the asteroid does, at the true scale (the squeezed scale does not map a camera that moves among the bodies, so it is
   * set to `true`, as `enterBelt` does). `goTo` keeps a distance from it looking at it (`follow`); `ride` sits at it looking at the Sun, with the way it goes at the top (`from`). With the records still being loaded, the move
   * is made when they are in, unless another move is asked for first.
   */
  #moveToAsteroid(id: string, call: "goTo" | "ride", options: RideOptions & { zoom?: number }): boolean {
    if (options.view === "beside") throw new RangeError(`${call}(${JSON.stringify(id)}): the "beside" view is only for a moon`);
    const set = this.#model.asteroidSet;
    if (set === null) {
      const waiting = {};
      this.#asteroidMove = waiting;
      void this.#asteroidsLoaded.promise.then(() => {
        if (this.#asteroidMove !== waiting) return;
        this.#asteroidMove = null;
        if (this.#model.asteroids) this.#moveToAsteroid(id, call, options);
      });
      return true;
    }
    if (this.#model.mode !== "true") this.scale = "true";
    const view = call === "goTo" ? "follow" : (options.view ?? "from");
    this.ride(set.point(id), { ...options, around: "sun", view, distanceKm: options.distanceKm ?? set.distanceKm(id) });
    this.#asteroidRide = id;
    if (call === "goTo" && !this.hasAttribute("data-kazoku-bar")) this.#hands?.controller.set({ zoom: options.zoom ?? 1 }, true, "jump");
    return true;
  }
  /**
   * Show the spacecraft in orbit round the Moon and Mars (the attribute `orbiters`; off by default): each a small dot where `/orbiters` puts it on the date shown, scaled with its body, on its orbit line, with its
   * name beside it in the page's language, once the body is at least 24 CSS pixels in radius on the screen. A modelled path is drawn dim, and a predicted one whose measured error is more than 2 per cent of its body's radius (`orbiterDim`); a craft with no path is not drawn. The paths (a 9 kB module)
   * are loaded the first time they are shown. `stats.orbiters` says what was drawn and each one's status.
   */
  get orbiters(): boolean {
    return this.#model.orbiters;
  }
  set orbiters(value: boolean) {
    this.#model.orbiters = value;
    if (value && this.#model.orbiterSet === null && !this.#orbitersLoading) {
      this.#orbitersLoading = true;
      void import("../orbiters.ts").then(
        (mod) => {
          type Id = (typeof mod.ORBITER_IDS)[number];
          this.#model.orbiterSet = {
            ids: mod.ORBITER_IDS,
            centre: (id) => mod.orbiterCentre(id as Id),
            position: (id, ms) => (mod.orbiterElements(id as Id) === undefined ? null : mod.orbiterPosition(id as Id, ms)),
            path: (id, ms, points) => mod.orbiterPath(id as Id, ms, points),
            status: (id, ms) => mod.orbiterStatus(id as Id, ms),
            dim: (id, ms) => mod.orbiterDim(id as Id, ms),
            period: (id) => mod.orbiterElements(id as Id)?.periodDays ?? null,
            name: (id) => ({ ...mod.orbiterFacts(id as Id).name }),
          };
          this.#gate?.request();
        },
        () => {
          this.#orbitersLoading = false;
        },
      );
    }
    this.#gate?.request();
  }
  /**
   * Paint one orbiter's path on the body it goes round. `id` is an orbiter such as `lro` or `mro`. `length` is how long the trail is kept, in simulated time (`1d` when left out, or `1w`, `1m`).
   * `swath` is `track` (the point under the craft, the default) or `coverage` (where it is at least 10° above the horizon). Setting another craft clears the trail. `null` clears it.
   * The trail is drawn only while time is moving, one upload a frame, and nothing at rest.
   *
   * @example
   * ```ts no-run
   * import type { WakuseiSpace } from "@johnmorrisdotca/wakusei-planets/space/element";
   *
   * const paint = (space: WakuseiSpace): void => {
   *   space.paint = { id: "lro", length: "1d", swath: "track" };
   * };
   * console.log(typeof paint);
   * ```
   */
  get paint(): PaintSpec | null {
    const spec = this.#model.paint;
    return spec === null ? null : { id: spec.id, length: paintLengthOf(spec.length), swath: paintSwathOf(spec.swath) };
  }
  set paint(value: PaintSpec | null) {
    if (value === null) {
      this.#model.paint = null;
      this.#model.paintTrail.clear();
    } else {
      const next = { id: String(value.id), length: paintLengthOf(value.length), swath: paintSwathOf(value.swath) };
      this.#model.paint = next;
      this.#model.paintTrail.set(next);
      this.orbiters = true;
    }
    this.#gate?.request();
  }
  /** Take the painted trail off the body. */
  clearPaint(): void {
    this.paint = null;
  }
  /** Texels the trail has painted. 0 after `clearPaint`, and again when the painted craft changes. */
  get paintPixels(): number {
    return this.#model.paintTrail.pixels;
  }
  #roadsterLoading = false;
  /**
   * Show Starman and the Tesla Roadster (the attribute `roadster`; off by default): a small marked body where `/roadster` puts the car on the date shown, on its orbit line (about one trip round the Sun), with its name
   * (`Starman`, `スターマン`) beside it, from the launch in 2018 to the end of 2035. Its path (a 20 kB table) is loaded the first time it is shown, and never when it is not. `stats.roadster` says what was drawn.
   */
  get roadster(): boolean {
    return this.#model.roadster;
  }
  set roadster(value: boolean) {
    this.#model.roadster = value;
    if (value && this.#model.roadsterPath === null && !this.#roadsterLoading) {
      this.#roadsterLoading = true;
      // the table comes with the module, so it is fetched only when the car is first shown
      void import("../roadster.ts").then(
        (mod) => {
          this.#model.roadsterPath = { positionAu: (ms) => mod.roadsterPositionAu(ms), record: { ...mod.ROADSTER.record }, name: { ...mod.ROADSTER.name } };
          this.#gate?.request();
        },
        () => {
          this.#roadsterLoading = false;
        },
      );
    }
    this.#gate?.request();
  }

  #craftToken = 0;
  /**
   * The deep-space craft (the attribute `spacecraft`; off by default). `true` or `"all"` draws every craft whose record covers the date. A space-separated list (`"voyager1 juno"`) draws those. Each craft's table loads the first time it is shown, and nothing loads while this is off. `stats.spacecraft` says what was drawn.
   */
  get spacecraft(): false | "all" | string {
    const show = this.#model.craftShow;
    if (show === null) return false;
    return show === "all" ? "all" : show.join(" ");
  }
  set spacecraft(value: boolean | string) {
    const next = value === false || value === "off" ? null : value === true || value === "all" || value === "true" ? "all" : value.split(/\s+/).filter((id) => id.length > 0);
    this.#model.craftShow = next === null || next === "all" ? next : next;
    if (next === null) {
      this.#model.craftPlaces = null;
      this.#model.craftIds = [];
      this.#model.craftNames = null;
      this.#gate?.request();
      return;
    }
    const token = ++this.#craftToken;
    const wanted = next;
    void import("../spacecraft.ts").then(async (mod) => {
      if (token !== this.#craftToken) return;
      const known = mod.SPACECRAFT_IDS as readonly string[];
      const ids = (wanted === "all" ? [...known] : wanted.filter((id) => known.includes(id))) as (typeof mod.SPACECRAFT_IDS)[number][];
      await mod.loadSpacecraft(...ids);
      if (token !== this.#craftToken || this.#model.craftShow === null) return;
      const au = 149_597_870.7;
      this.#model.craftIds = ids;
      this.#model.craftNames = (id, lang) => mod.SPACECRAFT[id as (typeof ids)[number]].name[lang];
      this.#model.craftPlaces = (ms) => ids.map((id) => {
        const craft = mod.SPACECRAFT[id];
        if (ms < craft.record.start || ms > craft.record.end || craft.record.end === 0) return { id, au: null };
        const km = mod.spacecraftPosition(id, ms);
        return { id, au: [km[0] / au, km[1] / au, km[2] / au] as [number, number, number] };
      });
      this.#gate?.request();
    });
    this.#gate?.request();
  }
  /**
   * The orbiter picked out (the attribute `orbiter`, an id from `/orbiters` such as `lro`; none by default): its orbit line is drawn brighter, it alone keeps its line when `orbiterLines` is
   * `chosen`, and its ground track is drawn when `orbiterTrack` is on.
   */
  get orbiter(): string | null {
    return this.#model.orbiterChosen;
  }
  set orbiter(value: string | null) {
    this.#model.orbiterChosen = value;
    this.#gate?.request();
  }
  /** Which orbiters' orbit lines are drawn (the attribute `orbiter-lines`): `all` (the default), `chosen` (the one `orbiter` names) or `none`. Apart from the planets' and moons' lines (`orbits`). */
  get orbiterLines(): "all" | "chosen" | "none" {
    return this.#model.orbiterLines;
  }
  set orbiterLines(value: "all" | "chosen" | "none") {
    this.#model.orbiterLines = orbiterLines(value);
    this.#gate?.request();
  }
  /**
   * Draw the chosen orbiter's ground track (the attribute `orbiter-track`; off by default): the line on its body under the craft from one trip before the moment shown to one trip after, the body
   * turning beneath it, so each trip crosses the equator further west.
   */
  get orbiterTrack(): boolean {
    return this.#model.orbiterTrack;
  }
  set orbiterTrack(value: boolean) {
    this.#model.orbiterTrack = value;
    this.#gate?.request();
  }
  #covered: Covered = "hide";
  #arrows = new Map<string, HTMLElement>();
  /**
   * What a body behind another gets (the attribute `covered`): `hide` (the default) fades its floating name and ring out while its place is inside a nearer body's drawn disc, and back when it comes out, as if the disc hid
   * them; `arrow` draws instead one small quiet arrow just outside the disc's edge on the side nearest the hidden body, pointing in behind it, with the surest hidden body's name beside it and the others counted
   * (`Uranus +4`); the first press selects that body, and a second press goes to it. The arrow goes as the body comes out; `name` draws the name and ring over the nearer body's disc as 0.57 and earlier did. The same discs hide the Oort cloud's note, the
   * marks of the places on a body that is behind another, and, through `coveredAt`, any label a page draws over the view.
   */
  get covered(): Covered {
    return this.#covered;
  }
  set covered(value: Covered) {
    this.#covered = value;
    if (this.#places) this.#placeLabels(this.#places);
    this.#placeOort();
  }
  #labelsAlways = false;
  /**
   * Keep a body's floating name and dot while its name is drawn on its globe (the attribute `labels-always`; off by default). Off, a body that carries its drawn name (`body-label` on, and the body at least 24 CSS pixels in
   * radius) fades its floating name and dot out, and they fade back when it shrinks below that; bodies with no drawn name keep their floating names.
   */
  get labelsAlways(): boolean {
    return this.#labelsAlways;
  }
  set labelsAlways(value: boolean) {
    this.#labelsAlways = value;
    if (this.#places) this.#placeLabels(this.#places);
  }

  /**
   * How strongly the names and markers of bodies outside the system in the middle of the view are drawn, from 0 (not at all) to 1 (as strongly as the others): the attribute `far-opacity`, 0.5 when it is not set
   * (a page may set the CSS property `--wakusei-far-opacity` instead). The system in the middle is the body looked at, the body it goes round, and that body's moons; while a body is under the pointer, a finger or the
   * keyboard's focus, its own system is drawn at full strength instead, and the rest at this strength.
   */
  get farOpacity(): number {
    return readFar(this.getAttribute("far-opacity")) ?? 0.5;
  }
  set farOpacity(value: number) {
    this.setAttribute("far-opacity", String(Math.min(1, Math.max(0, value))));
  }

  #farStrength(): void {
    const far = readFar(this.getAttribute("far-opacity"));
    if (far === undefined) this.#labelBox?.style.removeProperty("--wakusei-far-opacity");
    else this.#labelBox?.style.setProperty("--wakusei-far-opacity", String(far));
  }

  /** The body under the pointer, a finger or the keyboard's focus now, or null: its system's names are drawn at full strength. */
  get hovered(): BodyId | null {
    return this.#hovered;
  }

  #highlightedBodies = new Set<BodyId>();

  /**
   * The names, rings and edge arrows that the page emphasizes. An empty list gives the emphasis back to the body in focus. Pointing at a body keeps its usual temporary emphasis.
   * Changing the list uses the labels already in the view.
   */
  get highlightedBodies(): readonly BodyId[] {
    return [...this.#highlightedBodies];
  }
  set highlightedBodies(ids: readonly BodyId[]) {
    const next = new Set(ids);
    if (this.#highlightedBodies.size === next.size && [...next].every((id) => this.#highlightedBodies.has(id))) return;
    this.#highlightedBodies = next;
    if (this.#places && this.#model.labels) this.#placeLabels(this.#places);
  }

  /**
   * Take the renderer back and draw: the page has one renderer and one view has it at a time, so after another view (the standing view that `land` of `/surface/land` puts over this one) has had it, this view is blank
   * until it is given back. Resolves true when this view is live again.
   *
   * @returns Whether the view is live.
   */
  async resume(): Promise<boolean> {
    const live = (await this.#view?.focus()) ?? false;
    if (live) this.#gate?.request();
    return live;
  }

  /**
   * Where each body is for the picture at the last draw: in view or not, and for one out of view the edge of the picture it lies beyond, the point on that edge, the way to it, and whether it is behind the camera. It
   * covers the Sun, the planets, the dwarf planets and the minor bodies, the moons of the body looked at and any other moon drawn; not the body the camera rides on. `wakusei-sight` fires with the same list whenever a
   * body comes into view or leaves it, changes edge, or moves 8 CSS pixels along its edge, at most four times a second with a last one when the view settles, and never at rest: a page draws its own tabs at the edges
   * from it. The view works it out only once it is asked: the first call (or the first `wakusei-sight` listener) asks for one draw, and the list is there from that draw on.
   */
  sight(): BodySight[] {
    if (!this.#sightAsked) {
      this.#sightAsked = true;
      this.#gate?.request();
    }
    return Object.values(this.#sight).map((one) => ({ ...one }));
  }

  #sightAsked = false;
  #sightListeners = new Set<NonNullable<Listener>>();
  // the sight of the bodies is worked out only for a page that listens for it (or has asked `sight()`)
  override addEventListener<K extends keyof HTMLElementEventMap>(type: K, listener: (this: HTMLElement, ev: HTMLElementEventMap[K]) => unknown, options?: boolean | AddEventListenerOptions): void;
  override addEventListener(type: string, listener: EventListenerOrEventListenerObject | null, options?: boolean | AddEventListenerOptions): void;
  override addEventListener(type: string, listener: Listener, options?: boolean | AddEventListenerOptions): void {
    if (listener === null) return;
    super.addEventListener(type, listener as EventListenerOrEventListenerObject, options);
    if (type !== "wakusei-sight") return;
    const first = this.#sightListeners.size === 0 && !this.#sightAsked;
    this.#sightListeners.add(listener);
    if (first) this.#gate?.request();
  }
  override removeEventListener<K extends keyof HTMLElementEventMap>(type: K, listener: (this: HTMLElement, ev: HTMLElementEventMap[K]) => unknown, options?: boolean | EventListenerOptions): void;
  override removeEventListener(type: string, listener: EventListenerOrEventListenerObject | null, options?: boolean | EventListenerOptions): void;
  override removeEventListener(type: string, listener: Listener, options?: boolean | EventListenerOptions): void {
    if (listener === null) return;
    super.removeEventListener(type, listener as EventListenerOrEventListenerObject, options);
    if (type === "wakusei-sight") this.#sightListeners.delete(listener);
  }

  get orbits(): boolean {
    return this.#model.orbits;
  }
  set orbits(value: boolean) {
    this.#model.orbits = value;
    this.#gate?.request();
  }

  /**
   * Draw up to 16 orbits in looks of the page's own. Each entry is `{ id, style }`: `id` is a body's name (`mars`, `io`, `土星`), and `style` is the name of a look or part of a look. A planet's, dwarf planet's or minor body's line is its trip round the Sun; a moon's is its trip round its planet. A longer list keeps its last 16. The same body twice keeps the later look. A name that is not a body with an orbit is skipped. `[]` takes them all away. The lines are one overlay of the view, drawn when the view draws and not while it rests, and they add no graphics-card draw. With `orbits` off they are still drawn.
   *
   * @param list - The paths to draw, in order.
   *
   * @example
   * ```ts
   * const space = document.querySelector("wakusei-space")!;
   * space.setPaths([{ id: "mars", style: "favourite" }, { id: "io", style: "selected" }]);
   * ```
   */
  setPaths(list: readonly PathRequest[]): void {
    const byKey = new Map<string, PathRequest>();
    for (const item of list) {
      if (item === null || typeof item !== "object" || typeof item.id !== "string" || item.id.trim() === "") continue;
      const id = item.id.trim();
      const key = findBody(id) ?? id;
      byKey.delete(key);
      const next: PathRequest = { id };
      if (item.style !== undefined) next.style = item.style;
      byKey.set(key, next);
    }
    const capped = capPaths([...byKey.values()]);
    this.#pathKept = capped.kept;
    this.#pathDropped = capped.dropped;
    this.#gate?.request();
  }

  /** The styled paths the view is keeping, the last 16 of what the page asked for. */
  get paths(): PathRequest[] {
    return this.#pathKept.map((item) => ({ ...item }));
  }
  set paths(list: readonly PathRequest[]) {
    this.setPaths(list);
  }

  /**
   * Change the named looks. A page's entry is laid over the built-in look of that name (`selected`, `hovered`, `favourite`, `path`); a new name starts from `path`. `null` takes a page's entry away. `replace` drops every page entry first. `pathStyles` is the whole table in use.
   *
   * @param table - The looks to change.
   * @param replace - When true, the page's earlier entries are dropped first.
   *
   * @example
   * ```ts
   * const space = document.querySelector("wakusei-space")!;
   * space.setPathStyles({ favourite: { color: "#ffd166", width: 3, dash: [3, 4] } });
   * ```
   */
  setPathStyles(table: Readonly<Record<string, Partial<PathStyle> | null>>, replace = false): void {
    if (replace) this.#pathOverrides = {};
    for (const [name, given] of Object.entries(table)) {
      if (name === "") continue;
      if (given === null) delete this.#pathOverrides[name];
      else this.#pathOverrides[name] = given;
    }
    this.#pathTable = styleTable(this.#pathOverrides);
    this.#gate?.request();
  }

  /** The looks in use: the built-in ones with the page's own laid over them. */
  get pathStyles(): Record<string, PathStyle> {
    const out: Record<string, PathStyle> = {};
    for (const [name, style] of Object.entries(this.#pathTable)) out[name] = { ...style, dash: style.dash === null ? null : [...style.dash] };
    return out;
  }

  /**
   * The styled path under a point of the element, in CSS pixels, or `null`. `radiusPx` is how far from the line still counts; left out, it is `path-hit`.
   *
   * @param x - CSS pixels from the element's left.
   * @param y - CSS pixels from the element's top.
   * @param radiusPx - How far from a line still counts.
   * @returns The path, or `null`.
   *
   * @example
   * ```ts
   * const space = document.querySelector("wakusei-space")!;
   * console.log(space.pathAt(120, 80)?.id);
   * ```
   */
  pathAt(x: number, y: number, radiusPx?: number): PathHit | null {
    const radius = radiusPx !== undefined && Number.isFinite(radiusPx) ? Math.max(0, radiusPx) : this.#pathHit;
    return nearestPath(this.#pathScreens, { x, y }, radius);
  }

  /**
   * What every planet shows by default (the attribute `moons`): `"major"`, the moons the view draws in full (today's default), or `"all"`, every moon of `/moon-catalogue` as a small pressable dot round its planet, with
   * its orbit. A planet with a choice of its own (`moonsOf`, `setMoons`) keeps it. The catalogue is fetched as a separate chunk when a planet is first set to `all` or a filter is applied.
   */
  get moons(): MoonsChoice {
    return this.#moons;
  }
  set moons(value: MoonsChoice) {
    this.#moons = value === "all" ? "all" : "major";
    this.#moonsChanged();
  }
  /** The choices of single planets (the attribute `moons-of`, `"jupiter=all saturn=major"`): a planet named here shows what it says whatever `moons` says. A planet not named follows `moons`. */
  get moonsOf(): Readonly<Partial<Record<string, MoonsChoice>>> {
    return { ...this.#moonsOf };
  }
  set moonsOf(value: Readonly<Partial<Record<string, MoonsChoice>>>) {
    this.#moonsOf = readMoonsOf(Object.entries(value).map(([host, choice]) => `${host}=${choice}`).join(" "));
    this.#moonsChanged();
  }
  /** What a planet shows now: its own choice, else the default. */
  moonsFor(host: string): MoonsChoice {
    return this.#moonsOf[host] ?? this.#moons;
  }
  /**
   * Sets what one planet shows (`setMoons("all", "saturn")`), or, with no planet, every planet at once: the default is set and every choice of a single planet is cleared, so the whole view is `major` or `all`.
   *
   * @param choice - `major` or `all`.
   * @param host - A planet or dwarf planet of the view: `jupiter`, `pluto`.
   */
  setMoons(choice: MoonsChoice, host?: string): void {
    if (host === undefined) {
      this.#moons = choice === "all" ? "all" : "major";
      this.#moonsOf = {};
    } else if ((MOON_HOSTS as readonly string[]).includes(host)) this.#moonsOf = { ...this.#moonsOf, [host]: choice === "all" ? "all" : "major" };
    else throw new RangeError(`unknown planet ${JSON.stringify(host)}; the view places ${MOON_HOSTS.join(", ")}`);
    this.#moonsChanged();
  }
  /** What the orbits' colours say (the attribute `moon-colors`): `group` (the moon's family, the default) or `direction` (blue with the planet's turn, red against it). `moonOrbitKey` from `/moon-catalogue` is the key. */
  get moonColors(): "group" | "direction" {
    return this.#model.moonColors;
  }
  set moonColors(value: "group" | "direction") {
    this.#model.moonColors = value === "direction" ? "direction" : "group";
    this.#gate?.request();
  }
  /** The planets showing every moon now, in the view's order. */
  get moonHosts(): readonly string[] {
    return MOON_HOSTS.filter((host) => this.#model.moonHosts.has(host));
  }
  /**
   * Whether every moon of every planet is shown, the old switch: the attribute `all-moons`, now `moons="all"` with a different name. Setting it is `setMoons`.
   */
  get allMoons(): boolean {
    return this.#moons === "all" && Object.keys(this.#moonsOf).length === 0;
  }
  set allMoons(value: boolean) {
    this.setMoons(value ? "all" : "major");
  }

  /**
   * Which moons to show in the view. The matching attributes are `moon-status`, `moon-size-class`, `moon-group`, `moon-direction` and `moon-discovered`.
   * Set an empty object to show every moon in the chosen mode.
   */
  get moonFilter(): MoonFilter {
    return normalizeMoonFilter(this.#moonFilter);
  }
  set moonFilter(value: MoonFilter) {
    const filter = normalizeMoonFilter(value);
    const key = JSON.stringify(filter);
    if (key === this.#moonFilterKey) return;
    this.#moonFilter = filter;
    this.#moonFilterKey = key;
    this.#moonsChanged();
  }

  #moonsChanged(): void {
    const hosts = hostsShowingAll(this.#moons, this.#moonsOf);
    this.#model.moonHosts = hosts;
    const filtered = this.#moonFilterKey !== "{}";
    if (!filtered) this.#model.moonAllowed = null;
    if (hosts.size > 0 || filtered) {
      if (this.#catalogue !== undefined && this.#moonSourceKey !== this.#moonFilterKey) {
        const moons = filtered ? this.#catalogue.filterMoonCatalogue(this.#moonFilter) : this.#catalogue.MOON_CATALOGUE;
        this.#model.moonSource = moonSourceOf(this.#catalogue, moons, this.#moonFilter.discovered !== undefined);
        this.#model.moonAllowed = filtered ? new Set(moons.filter((moon) => moon.full).map((moon) => moon.id)) : null;
        this.#moonSourceKey = this.#moonFilterKey;
      } else if (this.#catalogue === undefined && !this.#catalogueLoading) {
        this.#catalogueLoading = true;
        void import("../moon-catalogue.ts").then((catalogue) => {
          this.#catalogue = catalogue;
          this.#catalogueLoading = false;
          this.#moonsChanged();
        }, () => { this.#catalogueLoading = false; });
      }
    }
    this.#gate?.request();
  }

  /** How many small arrowheads each orbit line carries to show which way the body goes: 2 by default, at most 4, 0 for none (the attribute `arrows` says the same). Anything else is made a whole number in that range. */
  get arrows(): number {
    return this.#model.arrowCount;
  }
  set arrows(value: number) {
    this.#model.arrowCount = arrowCount(value);
    this.#gate?.request();
  }

  /**
   * Help mode (the `help` attribute; off by default): on the body looked at, a line along its axis and a curved arrow round it showing which way it spins, by the right-hand rule about the axis it really turns about, so it is
   * right for Venus and Uranus, which turn backwards, and for Uranus on its side. By default the lines are hidden where the globe covers them (`helpThrough` draws them whole over it).
   */
  get help(): boolean {
    return this.#model.help;
  }
  set help(value: boolean) {
    this.#model.help = value;
    this.#gate?.request();
  }

  /**
   * Whether help mode's lines are drawn whole over the globe, as they were (the attribute `help-through`; off by default). Off, they have depth against the body they are on: the axis runs into the near pole and comes out of the
   * far pole only where that end is not behind the globe, and the part of the curved arrow that passes behind the globe is hidden.
   */
  get helpThrough(): boolean {
    return this.#model.helpThrough;
  }
  set helpThrough(value: boolean) {
    this.#model.helpThrough = value;
    this.#gate?.request();
  }

  /**
   * Where the spin arrow sits (the attribute `help-place`; `pole` by default). `pole` draws a small arrow just outside the surface, around the north-pole line. `across` draws the wide arrow a little off the centre, across the body.
   * Either way it turns by the right-hand rule about the axis the body really spins about.
   */
  get helpPlace(): HelpPlace {
    return this.#model.helpPlace;
  }
  set helpPlace(value: HelpPlace) {
    this.#model.helpPlace = value === "across" ? "across" : "pole";
    this.#gate?.request();
  }

  /**
   * How the camera holds its direction while time runs (the attribute `frame`): `stars` (the default: fixed to the stars, the ground of the body turns under it), `body` (it turns with the body in focus, so
   * the body's ground stays still under the viewer as it spins: Ceres, Mars, a moon), or `pair` (it turns with the body in focus and a companion, `pairWith`, so the companion stays at the same place in the picture,
   * the Sun behind Mercury at the back left, and the camera circles the body in focus as the two move). A drag changes the framing and the new framing is kept, in any frame. `goTo` and `ride` end a pair unless
   * the move arrives with a companion, which becomes the pair. A body with no known rotation is held to the stars in `body`, and `stats.frame` says so. It costs no draw of its own: it is worked out in the draws the running
   * clock already makes.
   */
  get frame(): FrameKind {
    return this.#model.frame;
  }
  set frame(value: FrameKind) {
    const next = readFrame(value);
    if (next === this.#model.frame) return;
    // the direction the camera looks from now is kept: the stars' direction is taken from this moment under the frame that held it until now
    this.#reanchor(0, 0, this.#model.view);
    this.#model.frame = next;
    this.#gate?.request();
  }

  /** The body a pair is held with (the attribute `pair-with`): the one set, or, when none is, the companion the last move arrived with; null when there is none. */
  get pairWith(): BodyId | null {
    return this.#model.pairWith ?? ((this.#model.companion as BodyId | null) ?? null);
  }
  set pairWith(value: BodyId | string | null) {
    const id = typeof value === "string" ? readBody(value) : null;
    this.#reanchor(0, 0, this.#model.view);
    this.#model.pairWith = id || null;
    this.#gate?.request();
  }

  /** How the bodies are drawn: `realistic` (shaded from the body's real colours and features) or `painted` (public-domain surface maps). */
  get look(): "realistic" | "painted" {
    return this.#model.look === "painted" ? "painted" : "realistic";
  }
  set look(value: "realistic" | "painted") {
    this.#model.look = value;
    this.#gate?.request();
  }

  /** How the Earth is lit: `sun` (true, the default) or `lit` (as if by daylight from the camera's side, so the night side is never a black frame). The Sun, the Moon and the planets keep their true places. */
  get light(): SpaceLight {
    return this.#model.light;
  }
  set light(value: SpaceLight) {
    this.#model.light = value;
    this.#gate?.request();
  }

  /**
   * The shared controls' camera: yaw and tilt turn the view (the Earth's surface moves right for a drag right and up for a drag up), zoom brings the camera in (1 shows the body looked at, less shows the sky round it), `roll` (degrees) turns the picture clockwise about the line of sight, and `panX` and `panY` move everything in the picture by exactly that many CSS pixels (right and down are positive). A turn that
   * moves nothing on the screen by half a pixel is kept for the next draw but does not cause one unless `final` is true (the default).
   *
   * @param view - The controls' yaw and tilt in degrees and zoom.
   * @param final - False for the frames of a turn that is still going on (Auto-turn, a drag); true when it has settled.
   */
  setView(view: { yaw: number; tilt: number; zoom: number; roll?: number; panX?: number; panY?: number }, final = true, reason?: string): void {
    const now = this.#model.view;
    if (this.#model.region !== null && view.zoom !== 1) {
      // at a stage out from the Sun a zoom gesture is a step: out to the next stage, in to the one before (or the Sun); one gesture, one step, and the controls go back to holding zoom 1 (the element's own
      // hands are set here; a bar bound to the element hears `wakusei-hop` with zoom 1, which a step or a refused gesture both announce)
      const at = performance.now();
      const fresh = at - this.#regionZoomAt > GESTURE_GAP_MS;
      this.#regionZoomAt = at;
      if (fresh && this.#model.transition === null) {
        if (view.zoom < 1) this.stepOut();
        else this.stepIn();
      } else this.#announceHop(1);
      this.#hands?.controller.set({ zoom: 1 }, true, "jump");
      return;
    }
    const [roll, panX, panY] = [view.roll ?? 0, view.panX ?? 0, view.panY ?? 0];
    if (view.yaw === now.yaw && view.tilt === now.tilt && view.zoom === now.zoom && roll === now.roll && panX === now.panX && panY === now.panY) return;
    // a double click jumps the zoom to 1 or to 2: stand so a companion is in the picture. A drag, a wheel step or the side just chosen does not.
    if (!this.#siding && reason === "zoom" && (view.zoom === 1 || view.zoom === 2) && Math.abs(view.zoom - now.zoom) > 0.4 && this.#model.pose.valid) {
      const side = this.#faceApproach(this.#model.focus);
      if (side) {
        this.#siding = true;
        this.#hands?.controller.set({ ...side, zoom: view.zoom, roll, panX: 0, panY: 0 }, true, "set");
        this.#siding = false;
        return;
      }
    }
    // a drag in a held frame (`body`, `pair`) turns the camera from the direction it is looking from now, and the new framing is kept as the frame goes on: the stars' direction is taken from now
    if (!this.#siding && this.#model.frame !== "stars" && this.#model.frameDrawn.drawn !== "stars" && this.#model.ride === null && this.#model.anchor !== null && this.#model.anchor !== this.#model.time && (view.yaw !== now.yaw || view.tilt !== now.tilt) && reason !== "set" && reason !== "jump") {
      this.#reanchor(view.yaw - now.yaw, view.tilt - now.tilt, view);
    }
    this.#model.view = { yaw: view.yaw, tilt: view.tilt, zoom: view.zoom, roll, panX, panY };
    this.dispatchEvent(new CustomEvent("wakusei-view", { detail: { yaw: view.yaw, tilt: view.tilt, zoom: view.zoom, roll, panX, panY } }));
    const drawn = this.#model.drawnView;
    if (drawn && !final && view.zoom === drawn.zoom) {
      const turned = Math.max(Math.abs(view.yaw - drawn.yaw), Math.abs(view.tilt - drawn.tilt), Math.abs(roll - drawn.roll)) * RAD;
      if (turned * (this.#model.heightPx / 2) < 0.5 && Math.max(Math.abs(panX - drawn.panX), Math.abs(panY - drawn.panY)) < 0.5) return;
    }
    this.#gate?.request();
  }

  /** The body the camera looks at: any body the view places, by name in any case (`earth`, `sun`, `moon`, `mercury` to `neptune`, `pluto`, and the moons of the planets such as `titan`). At zoom 1 it fills the view; the yaw and tilt turn the camera round it. Setting it moves the camera there at once and keeps the zoom; `goTo` glides and brings the body into view. */
  get body(): BodyId {
    return this.#model.focus;
  }

  /**
   * The body the camera is at, which is `body` unless `turnTo` has turned the view to another body from where the camera stands: then `body` is the body looked at and `at` is the one the camera is still at, so a page can tell "looking at" from "at".
   * It follows `body` the moment the camera goes anywhere (`goTo`, setting `body`, a hop).
   *
   * @example
   * ```ts no-run
   * import type { WakuseiSpace } from "@johnmorrisdotca/wakusei-planets/space/element";
   *
   * const space = document.querySelector<WakuseiSpace>("wakusei-space")!;
   * space.turnTo("mars", { smooth: false });
   * console.log(space.body, space.at);
   * ```
   */
  get at(): BodyId {
    return this.#turned !== null && this.#turned.to === this.#model.focus ? this.#turned.at : this.#model.focus;
  }
  set body(name: BodyId | string) {
    const id = readBody(name);
    if (!id) return;
    this.#centre(id);
  }

  /** Move the camera to `id` (not yet drawn) and tell the page. */
  #centre(id: BodyId): void {
    const was = this.#model.focus;
    this.#turned = null;
    this.#model.focus = id;
    this.#gate?.request();
    if (was !== id) this.#announceHop();
  }

  /** Set while `next` or `previous` is moving, so the hop it announces names neighbours of the same kind. */
  #hopKind: "planet" | "moon" | "dwarf-planet" | undefined;

  /** What the hopper can do from where it is: the body at the middle, and the bodies the previous and next hop lead to. During a hop of one kind, those neighbours are of that kind. */
  get hopper(): { current: BodyInfo; previous: BodyInfo; next: BodyInfo } {
    const here = this.#model.focus;
    const can = (id: BodyId): boolean => canCentre(id) && inHopKind(id, here, this.#hopKind);
    return { current: this.bodyInfo(here), previous: this.bodyInfo(hopFrom(here, -1, can)), next: this.bodyInfo(hopFrom(here, 1, can)) };
  }

  /**
   * Go to a body: it becomes the middle of the view and the zoom brings it whole into view (`zoom`, 1 by default; a planet's `-moons` preset for its system), travelling there from where the camera is (`transition`,
   * the view's own by default; `duration` in milliseconds, the plan's own by default) unless `smooth` is false or the reader asked for reduced motion. The travel arrives from the side it comes from, moved round
   * towards the Sun where that side would show the body mostly dark, so the way in is straight: the controls' yaw and tilt are set to that side. A stage out from the Sun (`inner-planets`, `asteroid-belt`,
   * `outer-planets`, `kuiper-belt`, `whole-system`) is a target too: the Sun is looked at and the camera stands back until the stage's orbits are all in the picture, with the stage's name shown. `wakusei-hop`
   * tells the page where it went and where the next and previous hops lead. A name in any case, in English, Japanese or French, works.
   *
   *
   * With the option `asteroids` on it takes an asteroid's id from `/asteroids` too (`"itokawa"`; `"asteroid:europa"` and `"asteroid:dione"` are the forms that mean the asteroid, for `europa` and `dione` are moons first): the view
   * is set to the true scale (the squeezed scale cannot place a camera among the bodies, and going back to it ends the move), and the camera goes to a distance of a few times the asteroid's size (at least 200 km) looking at it
   * and keeps it there as the clock runs: `riding` says which asteroid (`riding.target.id`), `wakusei-ride` is sent as for any ride and `wakusei-hop` is not (an asteroid is no stop of the hopper), and a `goTo` of a body or `ride(null)` ends it.
   * Asked before the records are in, the move is made when they are, unless another move is asked for first.
   *
   * @param target - A body's name (`"saturn"`, `"Saturn"`, `"土星"`), a stage's id, or an asteroid's id.
   * @param options - `smooth` (true by default), `zoom` (1 by default), `transition` and `duration`; for an asteroid also `distanceKm`.
   * @returns Whether the view can go there.
   * @throws RangeError For an asteroid's id with the option `asteroids` off (the message says to turn it on), and, with it on, for a name that is no body of the view and no asteroid.
   *
   * @example
   * ```ts no-run
   * import type { WakuseiSpace } from "@johnmorrisdotca/wakusei-planets/space/element";
   *
   * const space = document.querySelector<WakuseiSpace>("wakusei-space")!;
   * space.asteroids = true;
   * space.goTo("itokawa");
   * console.log(space.riding?.target);
   * ```
   */
  goTo(target: BodyId | string, options: { smooth?: boolean; zoom?: number; transition?: TravelKind; duration?: number; distanceKm?: number } = {}): boolean {
    const region = readRegion(target);
    if (region !== undefined) {
      this.#goToRegion(region, options);
      return true;
    }
    const asteroid = this.#asteroidNamed(target, "goTo");
    if (asteroid !== undefined) return this.#moveToAsteroid(asteroid, "goTo", options);
    this.#asteroidMove = null;
    const id = readBody(target);
    if (!id) return false;
    const model = this.#model;
    const leaving = this.#leaving();
    this.#arrivedFrom = leaving;
    const kind = this.#moveKind(options, id);
    if (model.ride !== null) this.ride(null, { smooth: false });
    model.transition = this.#startMove(kind, leaving, id, options.duration);
    model.region = null;
    this.#showRegion();
    this.#selected = id;
    this.#turned = null;
    this.#model.focus = id;
    const zoom = options.zoom ?? 1;
    // the side the camera comes from, as the controls' yaw and tilt: the element's own hands are set to it here, and a bar bound to the element (which holds the view's state) hears it in the event with the zoom
    // a straight move (`direct`, `look-back`) keeps its destination in the picture all the way, and is not turned to a companion's side: that could take the destination out of the picture. A turning move may be, and its plan
    // works round the planet in a way that never leaves the picture empty (`travelPlan`).
    const swing = kind === "cut" || kind === "turn-travel";
    // in a held frame the side the camera arrives from is chosen for this moment: the stars' direction is taken from now
    if (model.frame !== "stars") {
      model.anchor = model.time;
      model.holdBias = null;
    }
    const side = this.#faceApproach(id, swing);
    this.#endPair();
    if (!this.hasAttribute("data-kazoku-bar")) this.#hands?.controller.set(side ? { ...side, zoom } : { zoom }, true, "jump");
    this.#schedule();
    this.#gate?.request();
    this.#announceHop(zoom, side ?? undefined);
    return true;
  }

  /**
   * Turn the camera where it stands until a body is in the picture, by the least turn: no move of the camera's place, only the way it looks. A body is in the picture when its middle is inside the picture less `margin` of
   * each side (the left and right margins are `margin` of the width, the top and bottom `margin` of the height; 0.15 by default, 0 to 0.45). One already so is left alone and the answer is `false`, as it is for an id the
   * view does not know, the body already looked at, and a view that is riding (a camera beside the Moon in a ride is not turned: ride off first). The body becomes the one looked at (`body`) while `at` still names the body the camera stands at: the camera stays at its place and looks at it, from as far
   * as it stands (the zoom is worked out from that distance, inside the controls' limits; a body so far that the zoom's limit would move the camera is not turned to). It glides the way a move does, or at once with
   * `smooth: false` or for a reader who prefers reduced motion; nothing is drawn at rest and one draw more at most ends it.
   *
   * @param target - The body's id.
   * @param options - `smooth` (true by default) and `margin`.
   * @returns Whether the view turned.
   *
   * @example
   * ```ts no-run
   * import type { WakuseiSpace } from "@johnmorrisdotca/wakusei-planets/space/element";
   *
   * const space = document.querySelector<WakuseiSpace>("wakusei-space")!;
   * console.log(space.turnTo("mars", { smooth: false }));
   * ```
   */
  turnTo(target: BodyId | string, options: { smooth?: boolean; margin?: number } = {}): boolean {
    const id = readBody(target);
    const model = this.#model;
    if (!id || model.ride !== null || !model.pose.valid || id === model.focus) return false;
    const margin = Number.isFinite(options.margin) ? Math.min(0.45, Math.max(0, options.margin as number)) : 0.15;
    const site = this.#site(id);
    const p = model.pose.p;
    const [qx, qy, qz, qw] = model.pose.q;
    // the body in the camera's axes (it looks down -z): rotate by the inverse of the camera's turn
    const v: Vec3 = [site.at[0] - p[0], site.at[1] - p[1], site.at[2] - p[2]];
    // v' = v + w t + q x t, with t = 2 (-q x v): the vector turned by the conjugate
    const tx = 2 * (-(qy * v[2] - qz * v[1])), ty = 2 * (-(qz * v[0] - qx * v[2])), tz = 2 * (-(qx * v[1] - qy * v[0]));
    const c: Vec3 = [v[0] + qw * tx + (-qy * tz - -qz * ty), v[1] + qw * ty + (-qz * tx - -qx * tz), v[2] + qw * tz + (-qx * ty - -qy * tx)];
    const tall = Math.tan((model.pose.fov * Math.PI) / 360);
    const aspect = this.clientWidth > 0 && this.clientHeight > 0 ? this.clientWidth / this.clientHeight : 1;
    if (c[2] < 0) {
      const nx = c[0] / (-c[2] * tall * aspect), ny = c[1] / (-c[2] * tall);
      if (withinMargin(nx, ny, margin)) return false;
    }
    // the camera's place as seen from the body: the controls' yaw and tilt and the zoom that put the camera there, looking at it
    const away = Math.hypot(v[0], v[1], v[2]);
    if (away === 0) return false;
    const aim: Vec3 = [-v[0] / away, -v[1] / away, -v[2] / away];
    const across = site.radius * framedOf(id) * Math.max(1, (this.clientHeight || 1) / Math.max(1, this.clientWidth || 1));
    const zoom = (FIT_DISTANCE * across) / away;
    if (!(zoom >= CARRIED_LIMITS.zoomMin && zoom <= CARRIED_LIMITS.zoomMax) || away < 1.05 * site.radius) return false;
    model.anchor ??= model.time;
    const earth = orientation("earth", model.anchor);
    const lat = Math.asin(Math.max(-1, Math.min(1, dot(aim, earth.pole)))) / RAD;
    const lon = Math.atan2(dot(aim, cross(earth.pole, earth.meridian)), dot(aim, earth.meridian)) / RAD;
    const from = { ...model.view };
    const yaw = from.yaw + ((((model.centre.lon - lon - from.yaw + 180) % 360) + 360) % 360) - 180;
    const tilt = model.centre.lat - lat;
    const reduced = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
    const leaving = this.#leaving();
    this.#arrivedFrom = leaving;
    model.transition = options.smooth === false || reduced ? null : this.#startMove("direct", leaving, id);
    model.region = null;
    this.#showRegion();
    this.#selected = id;
    // the camera stays at the body it stood at, or the one it was already turned from: the view looks at `id`
    this.#turned = { at: this.#turned !== null && this.#turned.to === model.focus ? this.#turned.at : model.focus, to: id };
    model.focus = id;
    if (this.#hands !== undefined && !this.hasAttribute("data-kazoku-bar")) this.#hands.controller.set({ yaw, tilt, zoom }, true, "jump");
    else this.setView({ yaw, tilt, zoom, roll: from.roll, panX: from.panX, panY: from.panY }, true);
    this.#schedule();
    this.#gate?.request();
    return true;
  }

  /** The body the camera is at now: the target of the ride, or the body looked at. */
  #leaving(): BodyId {
    // a move that has been asked for and not yet drawn has not moved the camera: the body it leaves is still the one the camera is at, not the one the move was going to (a page that leaves a ride and then rides
    // on, in the same breath, would otherwise leave the planet from beside its moon and back out to the whole system to do it)
    const pending = this.#model.transition;
    if (pending !== null && pending.input === null && pending.leaving !== null) return pending.leaving;
    const ride = this.#model.ride;
    if (ride !== null) return typeof ride.target === "string" ? (ride.target as BodyId) : (ride.around as BodyId);
    return this.#model.focus;
  }

  /**
   * The kind of move a call gets: `cut` for `smooth: false`, for a reader who asked for reduced motion, or before the first draw; else the call's `transition`, or the view's. `auto` is `direct` when the
   * destination is on the screen as the move starts (it stays in view and grows), `turn-travel` when it is not.
   */
  #moveKind(options: { smooth?: boolean; transition?: TravelKind }, destination: BodyId | null = null): TravelKind {
    const reduced = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!(options.smooth ?? true) || reduced || !this.#model.pose.valid) return "cut";
    const kind = readTravel(options.transition, this.#travel.kind);
    if (kind !== "auto") return kind;
    const place = destination === null ? null : this.placeOf(destination);
    const inView = place !== null && place.x >= 0 && place.y >= 0 && place.x <= this.clientWidth && place.y <= this.clientHeight;
    return inView ? "direct" : "turn-travel";
  }

  /** A move from where the last draw left the camera, or null for a cut. The scene builds its path at the next draw. */
  #startMove(kind: TravelKind, leaving: BodyId | null, destination: BodyId | null, duration?: number): SpaceModel["transition"] {
    if (kind === "cut") return null;
    const pose = this.#model.pose;
    const leavingReach = this.#model.region !== null && leaving === "sun" ? (this.#model.regionDrawn?.reach ?? 0) : 0;
    return {
      start: performance.now(),
      duration: typeof duration === "number" && Number.isFinite(duration) && duration > 0 ? duration : 0,
      pace: this.#travel.pace,
      kind,
      from: { p: [pose.p[0], pose.p[1], pose.p[2]], q: [pose.q[0], pose.q[1], pose.q[2], pose.q[3]], fov: pose.fov },
      leaving,
      destination,
      leavingReach,
      input: null,
      plan: null,
      origin: [0, 0, 0],
    };
  }

  /** Where a body is drawn now, in Earth radii from the Earth's centre, and its drawn radius: the places the scene uses, worked out the same way. */
  #site(id: BodyId): { at: [number, number, number]; radius: number } {
    const mode = this.#model.mode;
    const pos = placeBodies(mode, frameAt(this.#model.time));
    if ((SPACE_BODIES as readonly string[]).includes(id)) return { at: [...pos[id as SpaceBody]] as [number, number, number], radius: radiusIn(id as SpaceBody, mode) };
    const host = (hostOf(id) ?? "earth") as SpacePlanet | SpaceDwarf;
    const real = moonOffset(id as MoonId, this.#model.time);
    const d = Math.hypot(real[0], real[1], real[2]);
    const k = (d === 0 ? 1 : moonDistance(mode, host, d) / d) * radiusIn(host, mode);
    const centre = pos[host];
    return { at: [centre[0] + real[0] * k, centre[1] + real[1] * k, centre[2] + real[2] * k], radius: Math.max(1e-6, (BODIES[id].radiusKm / BODIES[host].radiusKm) * radiusIn(host, mode) * moonScaleFor(mode, host, this.#model.moonSize, this.#model.time).factor) };
  }

  #cameraTold: SpaceCamera | null = null;
  #announceCamera(): void {
    if (!this.#view?.live) return;
    const camera = this.#model.camera;
    const last = this.#cameraTold;
    if (
      last !== null &&
      last.fov === camera.fov &&
      last.width === camera.width &&
      last.height === camera.height &&
      last.panX === camera.panX &&
      last.panY === camera.panY &&
      camera.position.every((value, i) => value === last.position[i]) &&
      camera.up.every((value, i) => value === last.up[i]) &&
      camera.forward.every((value, i) => value === last.forward[i])
    ) return;
    this.#cameraTold = camera;
    this.dispatchEvent(new CustomEvent<SpaceCamera>("wakusei-camera", { detail: copyCamera(camera) }));
  }

  #frameTold = "stars||";
  /** Tell the page when the frame the camera is held in changes (`wakusei-frame`): after a draw, which has worked out what was held. */
  #announceFrame(): void {
    const drawn = this.#model.frameDrawn;
    const key = `${drawn.drawn}|${drawn.pair ?? ""}|`;
    if (key === this.#frameTold) return;
    const previous = this.#frameTold.split("|")[0]!;
    this.#frameTold = key;
    this.dispatchEvent(new CustomEvent("wakusei-frame", { detail: { frame: drawn.drawn, asked: drawn.asked, pair: drawn.pair, previous } }));
  }

  /**
   * The direction the held frame has the camera looking from now, turned by a drag (`dyaw`, `dtilt`), and the stars' direction taken from now on: the drag moves the picture as it does in the stars' frame, and the framing
   * it leaves is the one the frame then keeps. The controls are left as they are; what the stars' direction needs more than their yaw and tilt is kept as a bias (`holdBias`) that holds while the anchor is this moment.
   */
  #reanchor(dyaw: number, dtilt: number, view: { yaw: number; tilt: number }): void {
    const model = this.#model;
    if (model.anchor === null) return;
    const was = model.holdBias !== null && model.holdBias.anchor === model.anchor ? model.holdBias : { yaw: 0, tilt: 0, up: [0, 1, 0] as Vec3 };
    const before = { yaw: view.yaw - dyaw + was.yaw, tilt: view.tilt - dtilt + was.tilt };
    const base = groundDirection(model.centre.lon - before.yaw, Math.max(-90, Math.min(90, model.centre.lat - before.tilt)), model.anchor);
    const held = heldAim(model, model.focus, base, was.up, model.mode, (id) => this.#site(id).at, 0);
    const aim = held.aim;
    // the stars' direction, taken from now, that looks from here once the drag has turned it
    const turned = controlsFor(aim, model.centre, model.time);
    const yaw = turned.yaw + dyaw;
    const tilt = turned.tilt + dtilt;
    model.anchor = model.time;
    model.holdBias = { anchor: model.time, yaw: yaw - view.yaw, tilt: tilt - view.tilt, up: held.up };
  }

  /** A move ends a pair unless it arrives with a companion, which becomes the pair. */
  #endPair(): void {
    const model = this.#model;
    if (model.frame !== "pair") return;
    if (model.companion !== null) {
      model.pairWith = model.companion as BodyId;
      return;
    }
    model.frame = "stars";
    model.pairWith = null;
    this.#gate?.request();
  }

  #siding = false;
  /** The body the camera was at when the latest arrival was chosen, so that body can stay in the picture. */
  #arrivedFrom: BodyId | null = null;

  /** Moons or the planet first, then the body left or the planet nearest that way, then the Sun. */
  #companions(id: BodyId): ArrivalCompanion[] {
    const out: ArrivalCompanion[] = [];
    const seen = new Set<string>();
    const add = (body: BodyId, rank: 1 | 2 | 3): void => {
      if (body === id || seen.has(body)) return;
      seen.add(body);
      out.push({ id: body, at: this.#site(body).at, rank });
    };
    const host = hostOf(id);
    if (host !== undefined) add(host, 1);
    for (const moon of (MOONS_OF as Record<string, readonly BodyId[]>)[id] ?? []) if (!SMALL_MOONS.has(moon)) add(moon, 1);
    if (this.#arrivedFrom !== null) add(this.#arrivedFrom, 2);
    const here = this.#site(id).at;
    const from = sub(this.#model.camera.position, here);
    const approach = length(from) < 1e-9 ? ([0, 0, 1] as Vec3) : unit(from);
    let nearest: { id: BodyId; score: number } | null = null;
    for (const planet of ["mercury", "venus", "earth", "mars", "jupiter", "saturn", "uranus", "neptune"] as const) {
      if (planet === id) continue;
      const away = sub(this.#site(planet).at, here);
      if (length(away) < 1e-9) continue;
      const score = dot(unit(away), approach);
      if (score > 0.15 && (nearest === null || score > nearest.score)) nearest = { id: planet, score };
    }
    if (nearest !== null) add(nearest.id, 2);
    if (id !== "sun") add("sun", 3);
    return out;
  }

  /**
   * The controls' yaw and tilt that look at a body from the side the camera comes from, swung so a companion is in the picture and the body stays at least half lit; null for the Earth before the camera has drawn.
   * The reader's own later turn is not touched: this runs for an arrival and for a double click, not for a drag.
   */
  #faceApproach(id: BodyId, swing = true): { yaw: number; tilt: number } | null {
    const model = this.#model;
    // a move asked for before the first draw (an address that opens at a body, `goTo` on a page that has just loaded) comes from where the view opens, the Earth: its camera is not drawn yet, and with no side
    // chosen the body is looked at from whichever side the default aim falls on, which for a body beyond the Earth is the night side half the day
    if (!model.pose.valid && id === "earth") return null;
    const body = this.#site(id);
    const sun = id === "sun" ? undefined : this.#site("sun").at;
    const aspect = this.clientWidth > 0 && this.clientHeight > 0 ? this.clientWidth / this.clientHeight : 16 / 9;
    // the body left is kept in the picture, behind the body gone to at its back left or right (`travelArrival`'s `behind`), whatever it does to the lit side
    const behind = swing && this.#arrivedFrom !== null && this.#arrivedFrom !== id ? this.#site(this.#arrivedFrom).at : undefined;
    const wanted = travelArrival({ body: body.at, radius: body.radius, from: model.camera.position, sun, aspect, companions: swing ? this.#companions(id) : [], ...(behind === undefined ? {} : { behind }) });
    // the body left, kept in the picture behind the body gone to, is the companion of that arrival
    model.companion = wanted.behind ? (wanted.companion ?? this.#arrivedFrom) : wanted.companion;
    const side: [number, number, number] = [wanted.position[0] - body.at[0], wanted.position[1] - body.at[1], wanted.position[2] - body.at[2]];
    const anchor = model.anchor ?? model.time;
    const avoidPole = model.transition !== null;
    // the scene aims from the ground direction of (lon - yaw, lat - tilt) at the anchor moment: search the pair that lies along the wanted side, coarse then fine
    const score = (yaw: number, tilt: number): number => {
      const aim = groundDirection(model.centre.lon - yaw, Math.max(-90, Math.min(90, model.centre.lat - tilt)), anchor);
      if (avoidPole && Math.abs(aim[1]) > TRAVEL_POLE_UP) return -Infinity;
      return aim[0] * side[0] + aim[1] * side[1] + aim[2] * side[2];
    };
    let best = { yaw: model.view.yaw, tilt: model.view.tilt, score: -Infinity };
    for (let yaw = -180; yaw < 180; yaw += 6) for (let tilt = -85; tilt <= 85; tilt += 5) {
      const n = score(yaw, tilt);
      if (n > best.score) best = { yaw, tilt, score: n };
    }
    for (let yaw = best.yaw - 6; yaw <= best.yaw + 6; yaw += 1) for (let tilt = Math.max(-89, best.tilt - 5); tilt <= Math.min(89, best.tilt + 5); tilt += 1) {
      const n = score(yaw, tilt);
      if (n > best.score) best = { yaw, tilt, score: n };
    }
    return { yaw: best.yaw, tilt: best.tilt };
  }

  /** Go to a stage out from the Sun: the Sun is looked at and the camera stands back until every orbit of the stage is in the picture; from another stage the move is a straight pull back or push in. */
  #goToRegion(region: SunRegion, options: { smooth?: boolean; transition?: TravelKind; duration?: number }): void {
    const model = this.#model;
    const leaving = this.#leaving();
    const kind = this.#moveKind(options, "sun");
    if (model.ride !== null) this.ride(null, { smooth: false });
    model.transition = this.#startMove(kind, model.region !== null ? "sun" : leaving, "sun", options.duration);
    model.companion = null;
    this.#endPair();
    model.region = region;
    this.#selected = "sun";
    model.focus = "sun";
    // at a stage the controls hold zoom 1: a zoom gesture is taken as a step out or in, not as a zoom
    if (!this.hasAttribute("data-kazoku-bar")) this.#hands?.controller.set({ zoom: 1 }, true, "jump");
    this.#showRegion();
    this.#schedule();
    this.#gate?.request();
    this.#announceHop(1);
    this.dispatchEvent(new CustomEvent("wakusei-region", { detail: { region, name: this.#regionName(region) }, bubbles: true, composed: true }));
  }

  /** The next stage out from the Sun from where the view is (the first stage from a body), with the same move as `goTo`; null, and nothing done, when the view is already at the widest stage. */
  stepOut(options: { smooth?: boolean; transition?: TravelKind; duration?: number } = {}): SunRegion | null {
    const here = this.#model.region;
    const next = here === null ? REGION_IDS[0]! : REGION_IDS[REGION_IDS.indexOf(here) + 1];
    if (next === undefined) return null;
    this.#goToRegion(next, options);
    return next;
  }

  /** The next stage in towards the Sun from the stage the view is at, or the Sun itself (`"sun"`, zoom 1) from the first stage; null, and nothing done, when the view is not at a stage. */
  stepIn(options: { smooth?: boolean; transition?: TravelKind; duration?: number } = {}): SunRegion | "sun" | null {
    const here = this.#model.region;
    if (here === null) return null;
    const i = REGION_IDS.indexOf(here);
    if (i <= 0) {
      this.goTo("sun", options);
      return "sun";
    }
    this.#goToRegion(REGION_IDS[i - 1]!, options);
    return REGION_IDS[i - 1]!;
  }

  #regionName(region: SunRegion): string {
    const name = SUN_REGIONS.find((entry) => entry.id === region)!.name;
    const lang = this.#lang();
    return lang === "ja" ? name.ja : lang === "fr" ? name.fr : name.en;
  }

  /** The stage's name in the corner of the view, in the element's language, or nothing at a body. */
  #showRegion(): void {
    const line = this.#regionLine;
    if (!line) return;
    const region = this.#model.region;
    line.textContent = region === null ? "" : this.#regionName(region);
    line.hidden = region === null;
  }

  /**
   * Go to the next body in the order of `bodyList()` (the Sun, Mercury, Venus, the Earth, the Moon, Mars, Phobos, Deimos, Ceres, Jupiter, its moons, and on), round to the Sun after the last.
   * `kind` keeps to one kind: `planet` is the eight planets with the Sun as the inner end, `dwarf-planet` the dwarf planets, and `moon` the moons of the host the view is at. The hop it announces names the previous and next of that kind.
   */
  next(options: { smooth?: boolean; kind?: "planet" | "moon" | "dwarf-planet" } = {}): BodyInfo {
    return this.#hop(1, options);
  }

  /** Go to the previous body in the same order, and of the same `kind` when one is given. */
  previous(options: { smooth?: boolean; kind?: "planet" | "moon" | "dwarf-planet" } = {}): BodyInfo {
    return this.#hop(-1, options);
  }

  /** Move one step of the hopper and announce neighbours of the same kind, then forget the kind so a later hop is among every body. */
  #hop(step: 1 | -1, options: { smooth?: boolean; kind?: "planet" | "moon" | "dwarf-planet" }): BodyInfo {
    const here = this.#model.focus;
    this.#hopKind = options.kind;
    try {
      this.goTo(hopFrom(here, step, (id) => canCentre(id) && inHopKind(id, here, options.kind)), options);
    } finally {
      this.#hopKind = undefined;
    }
    return this.bodyInfo(this.#model.focus);
  }

  /** Every body the view can go to, in the hopper's order, with its kind and, for a moon, its planet: a page's jump list. */
  bodyList(): BodyInfo[] {
    return HOP_ORDER.filter(canCentre).map((id) => this.bodyInfo(id));
  }

  /** The body a press has chosen and the page may be showing a card for, or null. A second press on it, or `goTo`, makes it the middle of the view. */
  get selected(): BodyId | null {
    return this.#selected;
  }
  set selected(id: BodyId | null) {
    this.#selected = id;
  }

  /** `zoom` is the zoom the page should bring the view to: given by `goTo`, left out when the body was only set (the zoom stays). `side` is the controls' yaw and tilt that look from the side the camera comes from, given by a `goTo` that travels. */
  #announceHop(zoom?: number, side?: { yaw: number; tilt: number }): void {
    this.dispatchEvent(new CustomEvent("wakusei-hop", { detail: { ...this.hopper, zoom, ...(side ? { yaw: side.yaw, tilt: side.tilt } : {}) }, bubbles: true, composed: true }));
  }

  /** The words shown beside each body, for a page in another language (`{ mars: "火星" }`). A body left out keeps its name in the element's `lang`. */
  get bodyNames(): Partial<Record<string, string>> {
    return { ...this.#names };
  }
  set bodyNames(value: Partial<Record<string, string>>) {
    this.#names = { ...value };
    for (const [id, button] of this.#pool) this.#nameLabel(button, id);
  }

  /**
   * The short words written beside a craft's dot when its full name is long (`{ juice: { en: "JUICE", ja: "ジュース", fr: "JUICE" }, webb: "Webb" }`): a text for every language, or an object with the `en`, `ja` and `fr` words. A craft left out is written in full. The craft's
   * name for a card, a press, an event and a screen reader stays the full one; only the written label is short. The package ships none: a page hands the table it wants (MODULES-1535).
   */
  get labelShort(): Readonly<Record<string, string | { en?: string; ja?: string; fr?: string }>> {
    return { ...this.#short };
  }
  set labelShort(value: Readonly<Record<string, string | { en?: string; ja?: string; fr?: string }>>) {
    this.#short = { ...value };
    for (const [id, button] of this.#pool) this.#nameLabel(button, id);
    if (this.#places) this.#placeLabels(this.#places);
  }

  /**
   * The rectangles of the view the names are kept out of, in the element's own box in CSS pixels (`[{ x, y, w, h }]`): the page's bar, its notices, its strip. A name that would lie under one goes round its dot or is left out; the dot stays.
   * Craft names move round their dot first; every name respects them. An empty list (the default) keeps nothing out.
   */
  get keepOut(): readonly KeepOut[] {
    return this.#keepOut.map((one) => ({ ...one }));
  }
  set keepOut(value: readonly KeepOut[]) {
    this.#keepOut = (Array.isArray(value) ? value : []).filter((one) => one !== null && typeof one === "object" && [one.x, one.y, one.w, one.h].every((n) => Number.isFinite(n))).map((one) => ({ x: one.x, y: one.y, w: one.w, h: one.h }));
    if (this.#places) this.#placeLabels(this.#places);
  }

  /**
   * The ids of the craft the page favourites: their names come before the other craft's when two touch (the craft chosen comes first of all). A body's name always comes before any craft's.
   */
  get favourites(): readonly string[] {
    return [...this.#favourites];
  }
  set favourites(value: readonly string[]) {
    this.#favourites = new Set(Array.isArray(value) ? value.map((id) => String(id).toLowerCase()) : []);
    if (this.#places) this.#placeLabels(this.#places);
  }

  /** What a screen reader hears after a body's name: "choose to look at it" by default, or the page's own words. */
  get bodyHint(): string {
    return this.#hint;
  }
  set bodyHint(value: string) {
    this.#hint = value;
    for (const [id, button] of this.#pool) this.#nameLabel(button, id);
  }

  /** The name, radius and distance from the Earth of a body now, for a page's own caption. */
  bodyInfo(id: BodyId): BodyInfo {
    const frame = this.#model.drawn?.frame ?? frameAt(this.#model.time);
    const km = AU_IN_EARTH_RADII * EARTH_RADIUS_KM;
    let geo: readonly [number, number, number] = [Number.NaN, Number.NaN, Number.NaN];
    const host = hostOf(id);
    if (id === "earth") geo = [0, 0, 0];
    else if (id === "sun") geo = frame.sun;
    else if (id === "moon") geo = frame.moon;
    else if ((SPACE_PLANETS as readonly string[]).includes(id)) geo = frame.planets[id as SpacePlanet];
    else if ((SPACE_DWARFS as readonly string[]).includes(id)) geo = frame.dwarfs[id as SpaceDwarf];
    else if ((SPACE_MINORS as readonly string[]).includes(id)) geo = frame.minors[id as SpaceMinor];
    else if (host !== undefined && ((SPACE_PLANETS as readonly string[]).includes(host) || (SPACE_DWARFS as readonly string[]).includes(host))) {
      // a moon: its planet's place and its offset in the planet's radii
      const at = (SPACE_DWARFS as readonly string[]).includes(host) ? frame.dwarfs[host as SpaceDwarf] : frame.planets[host as SpacePlanet];
      const offset = moonOffset(id as MoonId, this.#model.time);
      const radius = BODIES[host].radiusKm / km;
      geo = [at[0] + offset[0] * radius, at[1] + offset[1] * radius, at[2] + offset[2] * radius];
    }
    const info: BodyInfo = { id, name: this.#nameOf(id), kind: bodyKindOf(id), radiusKm: BODIES[id].radiusKm, distanceKm: Math.hypot(geo[0], geo[1], geo[2]) * km };
    if (host !== undefined) info.host = host;
    return info;
  }

  // --- riding along -------------------------------------------------------------------------------------------------------------------------------
  /**
   * Ride along with a body, a moon or a moving point of your own. By default the camera sits at it and looks at the body it goes round, with the way it is going at the top of the picture, at its real place for the moment shown,
   * so the ground slides beneath as it moves along its orbit. A drag looks about from there (a drag right turns the camera to its left and a drag up tips it towards the bottom of its picture, so the ground follows the pointer), the shared
   * controls' zoom narrows the view. A body of the view (`"moon"`, `"mars"`) goes round the Earth; a moon (`"io"`) goes round its planet; a point of your own (`{ at(ms) }`, a satellite, a probe) goes round `around` (the Earth by default) and the
   * element knows nothing of what it is. Another call switches smoothly; `null` stops. The draw rate follows how fast the picture moves, never more than 30 a second (one a second for a reader who asked for reduced motion), and nothing is drawn out of sight.
   *
   *
   * With the option `asteroids` on, an asteroid's id from `/asteroids` is a target too (`"apophis"`; `"asteroid:europa"` for the asteroid where the id is a moon's as well): the view is set to the true scale, the camera sits at the
   * asteroid looking at the Sun with the way it goes at the top (`view: "follow"` and `distanceKm` keep a distance and look at it instead, as `goTo` does), and `riding.target.id` is the asteroid's id.
   *
   * @param target - A body name, a moon name, an asteroid's id, a point, or `null` to stop.
   * @param options - `view`, `look`, `distanceKm`, `around`, `smooth` (see `RideOptions`).
   * @throws RangeError For an asteroid's id with the option `asteroids` off (the message says to turn it on), for the view `beside` with an asteroid, and, with the option on, for a name that is no body of the view and no asteroid.
   *
   * @example
   * ```ts no-run
   * import type { WakuseiSpace } from "@johnmorrisdotca/wakusei-planets/space/element";
   *
   * const space = document.querySelector<WakuseiSpace>("wakusei-space")!;
   * space.asteroids = true;
   * space.ride("apophis", { smooth: false });
   * space.ride(null);
   * ```
   */
  ride(target: RideTarget | (string & Record<never, never>) | null, options: RideOptions = {}): void {
    if (typeof target === "string") {
      const asteroid = this.#asteroidNamed(target, "ride");
      if (asteroid !== undefined) {
        this.#moveToAsteroid(asteroid, "ride", options);
        return;
      }
    }
    this.#asteroidMove = null;
    this.#asteroidRide = null;
    const model = this.#model;
    const leaving = this.#leaving();
    const wasRiding = model.ride !== null;
    if (target === null) {
      model.ride = null;
      model.focus = this.#focusBeforeRide;
    } else {
      const found = this.#resolveRide(target, options);
      if (!found) return;
      if (!wasRiding) this.#focusBeforeRide = model.focus;
      model.ride = found;
      // a ride arrives with no companion: it ends a pair
      model.companion = null;
      this.#endPair();
      if (found.view === "follow" && typeof target === "string" && (SPACE_BODIES as readonly string[]).includes(target)) model.focus = target as SpaceBody;
      else if (wasRiding) model.focus = this.#focusBeforeRide;
    }
    this.#lostTold = false;
    // a ride to somewhere other than the belt's own point ends the flight through it
    if (this.#flight !== null && (model.ride === null || model.ride.target !== this.#flight.point)) this.#flight = null;
    const destination = target !== null && typeof target === "string" ? (readBody(target) ?? null) : target === null ? this.#model.focus : null;
    model.transition = this.#startMove(this.#moveKind(options, destination), leaving, destination, options.duration);
    if (model.transition !== null && model.ride?.view === "beside" && typeof model.ride.target === "string") {
      // beside a moon the picture can be swung round the line from its planet by the controls' yaw: take the yaw that puts the camera nearest the side it comes from, so the way in is straight
      const yaw = this.#besideYaw(model.ride.target as MoonId | "moon");
      if (yaw !== null && !this.hasAttribute("data-kazoku-bar")) this.#hands?.controller.set({ yaw, tilt: 0 }, true, "jump");
    }
    model.region = null;
    this.#showRegion();
    this.#showNote();
    this.#schedule();
    this.#gate?.request();
    this.dispatchEvent(new CustomEvent("wakusei-ride", { detail: this.riding }));
  }

  /** The controls' yaw for the view from beside a moon that puts the camera nearest the side it comes from, in whole degrees; null before the first draw. */
  #besideYaw(moon: MoonId | "moon"): number | null {
    const model = this.#model;
    if (!model.pose.valid) return null;
    const host = (moon === "moon" ? "earth" : (hostOf(moon) ?? "earth")) as "earth" | SpacePlanet | SpaceDwarf;
    const site = this.#site(moon);
    const planet = this.#site(host);
    const sun = this.#site("sun").at;
    const north = orientation(host, model.time).pole;
    const from = model.camera.position;
    let best = { yaw: 0, near: -Infinity };
    for (let yaw = 0; yaw < 360; yaw += 10) {
      const camera = besideMoon({ moon: site.at, moonRadius: site.radius, host: planet.at, hostRadius: planet.radius, sun, north, aspect: 16 / 9, zoom: 1, yaw, tilt: 0 });
      const a: [number, number, number] = [camera.position[0] - site.at[0], camera.position[1] - site.at[1], camera.position[2] - site.at[2]];
      const b: [number, number, number] = [from[0] - site.at[0], from[1] - site.at[1], from[2] - site.at[2]];
      const near = (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / (Math.hypot(...a) * Math.hypot(...b) || 1);
      if (near > best.near) best = { yaw, near };
    }
    return best.yaw;
  }

  #resolveRide(target: RideTarget | string, options: RideOptions): RideState | undefined {
    const look = options.look ?? "down";
    const distanceKm = Math.max(100, options.distanceKm ?? 3000);
    if (typeof target !== "string") {
      const around = options.around && (SPACE_BODIES as readonly string[]).includes(options.around) ? options.around : "earth";
      if (options.view === "beside") return undefined;
      return { target, around, view: options.view ?? "from", look, distanceKm };
    }
    const id = target.toLowerCase();
    if ((SPACE_BODIES as readonly string[]).includes(id)) {
      // the view from beside a moon is for a moon: of the bodies of the view only the Moon is one
      if (options.view === "beside" && id !== "moon") return undefined;
      return { target: id as SpaceBody, around: "earth", view: id === "earth" ? "follow" : (options.view ?? "from"), look, distanceKm };
    }
    for (const [planet, moons] of Object.entries(MOONS_OF)) {
      if (!(moons as readonly string[]).includes(id) || !(SPACE_BODIES as readonly string[]).includes(planet) || planet === "earth") continue;
      return { target: id as MoonId, around: planet as SpaceBody, view: options.view ?? "from", look, distanceKm };
    }
    return undefined;
  }

  /**
   * The belts drawn, by name (`main`, `hilda`, `trojan`, `centaur`, `classical`, `resonant`, `scattered`): all seven by default, `[]` for none. The attribute `belts` says the same (`belts="off"`, `belts="main trojan"`). Each belt is one instanced draw of its own
   * colour, from the package's own source of NASA/JPL's Small-Body Database (`@johnmorrisdotca/wakusei-planets/belts`), fetched when the view first draws it.
   */
  get belts(): readonly BeltId[] {
    return this.#model.belts;
  }
  set belts(list: readonly BeltId[]) {
    this.#model.belts = BELT_IDS.filter((id) => list.includes(id));
    if (this.#flight !== null && !this.#model.belts.includes(this.#flight.belt)) this.leaveBelt();
    // with no belt shown the source is switched off, so its bodies are neither read nor held (the chunk of them is not fetched)
    this.#door.book.enableSource(BELTS_SOURCE_ID, this.#model.belts.length > 0);
    this.#gate?.request();
  }

  /**
   * Fly into a belt: the camera goes to a point on a circular orbit in the middle of the belt, tilted a few degrees to the ecliptic so that it passes through the belt's thickness, looking the way it goes with the ecliptic's north at the top, at true
   * distances (the squeezed scale is left), and a drag looks about. The dots round it are the belt's bodies; a line on the view says how many bodies there really are, and that neighbours are millions of kilometres apart, which is why the picture is
   * mostly empty. Time runs as the clock says (`speed`). `leaveBelt()` goes back.
   *
   * @param belt - The belt, `main` by default.
   * @param options - `smooth` (a glide, true by default).
   */
  enterBelt(belt: BeltId = "main", options: { smooth?: boolean } = {}): void {
    if (!(BELT_IDS as readonly string[]).includes(belt)) throw new RangeError(`belt must be one of ${BELT_IDS.join(", ")}, got ${JSON.stringify(belt)}`);
    if (this.#model.mode !== "true") this.scale = "true";
    if (!this.#model.belts.includes(belt)) this.belts = [...this.#model.belts, belt];
    const point = beltFlight(belt);
    this.#flight = { belt, point };
    this.ride(point, { around: "sun", view: "from", look: "ahead", smooth: options.smooth ?? true });
    // the note needs the bodies to know how thickly they lie; the line is shown as soon as they are here
    void loadBeltBodies().then((bodies) => {
      this.#spacing.set(belt, beltSpacing(belt, bodies, 2_461_200.5));
      this.#showNote();
    });
    this.#showNote();
  }

  /** Come out of a belt: the camera goes back to the body it looked at before. */
  leaveBelt(options: { smooth?: boolean } = {}): void {
    if (this.#flight === null) return;
    this.#flight = null;
    this.ride(null, { smooth: options.smooth ?? true });
    this.#showNote();
  }

  /** The belt the camera is flying through, or null. */
  get flyingThrough(): BeltId | null {
    return this.#flight?.belt ?? null;
  }

  /** The line about a belt that is on the view while the camera is in one, and the label of the Oort cloud's shell when it is drawn. */
  #showNote(): void {
    if (this.#noteLine === undefined) return;
    const riding = this.#model.ride;
    if (this.#flight !== null && (riding === null || riding.target !== this.#flight.point)) this.#flight = null;
    const spacing = this.#flight === null ? undefined : this.#spacing.get(this.#flight.belt);
    const language = this.#lang();
    if (this.#flight === null) {
      this.#noteLine.hidden = true;
      this.#noteLine.textContent = "";
    } else {
      this.#noteLine.hidden = false;
      this.#noteLine.textContent = spacing === undefined ? BELTS[this.#flight.belt].name[language] : beltNote(this.#flight.belt, spacing, language);
    }
    if (this.#oortLabel !== undefined) this.#oortLabel.textContent = `${OORT.name[language]} (${language === "ja" ? "内側のふち 約" : language === "fr" ? "bord intérieur d'environ " : "inner edge about "}${OORT.innerAu.toLocaleString(language === "ja" ? "ja-JP" : language === "fr" ? "fr-CA" : "en-US")}${language === "ja" ? "天文単位" : language === "fr" ? "\u00a0ua" : " au"})`;
  }

  /** Where the Oort label goes: at the point of the shell the scene found, or hidden when the shell is not drawn. */
  #placeOort(): void {
    if (this.#oortLabel === undefined) return;
    const at = this.#model.oort;
    if (at === null) {
      if (!this.#oortLabel.hidden) this.#oortLabel.hidden = true;
      return;
    }
    if (this.#oortLabel.textContent === "") this.#showNote();
    if (this.#oortLabel.hidden) this.#oortLabel.hidden = false;
    // the note fades out while a nearer body's disc is over its place
    const behind = this.#covered !== "name" && coverOf(at, this.#model.discs) !== null;
    if (this.#oortLabel.hasAttribute("data-covered") !== behind) this.#oortLabel.toggleAttribute("data-covered", behind);
    this.#oortLabel.style.transform = `translate(${Math.round(at.x) + 6}px,${Math.round(at.y) - 8}px)`;
  }

  /** What the camera is riding along with now, or null. */
  get riding(): Riding | null {
    return this.#model.ride ? { ...this.#model.ride } : null;
  }

  #rideLost(): void {
    if (this.#lostTold) return;
    this.#lostTold = true;
    this.dispatchEvent(new CustomEvent("wakusei-ride-lost", { detail: this.riding }));
  }

  /** The zoom that shows a part of the sky: the Earth alone, the Moon's orbit, the Sun, the planets out to Mars, all of them, or a planet's nearer moons, at this scale and moment. */
  zoomFor(named: SpacePreset | string): number {
    const mode = this.#model.mode;
    // a name in any case; one that is no preset gives 1, the zoom that fills the view with the body looked at, not NaN
    const preset = String(named).toLowerCase() as SpacePreset;
    if (!["earth", "moon", "sun", "inner", "solar-system"].includes(preset) && !(preset.endsWith("-moons") && findBody(preset.slice(0, -6)) !== undefined)) return 1;
    if (preset.endsWith("-moons")) {
      const id = preset.slice(0, -6) as SpacePlanet | SpaceDwarf;
      const sites = this.#painterNow().moons(id, this.#model.time);
      const distances = sites.map((site) => moonDistance(mode, id, Math.hypot(...site.offset)));
      // the moons within 22 radii; a system whose moons are all farther (a dwarf planet's) is framed by them all
      const near = distances.filter((r) => r <= 22);
      const reach = Math.max(1, ...(near.length > 0 ? near : distances));
      const radius = radiusIn(id, mode);
      return Math.min(1, (FIT_DISTANCE * radius) / ((reach * radius * 1.15) / Math.tan(17.5 * RAD)));
    }
    const frame = this.#model.drawn?.frame ?? frameAt(this.#model.time);
    const places = placeBodies(mode, frame);
    const away = (id: SpaceBody): number => Math.hypot(...places[id]);
    const reach = {
      earth: 0,
      moon: away("moon"),
      sun: away("sun"),
      inner: Math.max(away("mercury"), away("venus"), away("mars"), away("sun")),
      "solar-system": Math.max(...SPACE_PLANETS.map(away), away("sun")),
    }[preset as Exclude<SpacePreset, `${string}-moons`>];
    if (preset === "earth") return 1;
    const zoom = FIT_DISTANCE / Math.max(FIT_DISTANCE, reach * 3.4);
    // the Moon's own picture is a quarter of the Earth's in the compressed scale (it was drawn as 0.9 of it): the view of its orbit is still the one that holds the Earth too, three Moon-distances out
    return preset === "moon" && mode === "compressed" ? zoom * (radiusIn("moon", mode) / 0.9) : zoom;
  }

  /**
   * Predict a named framing or an exact zoom for a body, with pan reset. Uses the last settled camera's direction, screen size and date. For another body, it centres the normal camera on that body from the same direction.
   * The body and companion's centres can lie outside the frame. Beside a moon, the companion defaults to its planet. The view stays where it is and the query asks for no frame.
   *
   * @param id - The body to frame.
   * @param kind - `whole` includes the ring envelope. `close` measures the globe.
   * @param options - A requested share of the shorter side, a zoom to inspect, or a companion to project.
   * @returns The predicted framing, or `null` before a settled draw, during a glide or for a view with no framing for that body.
   * @example
   * ```ts no-run
   * import type { WakuseiSpace } from "@johnmorrisdotca/wakusei-planets/space/element";
   * const space = document.querySelector<WakuseiSpace>("wakusei-space")!;
   * const whole = space.framingFor(space.body, "whole", { companion: "sun" });
   * if (whole) space.controller?.set({ zoom: whole.zoom, panX: 0, panY: 0 });
   * ```
   */
  framingFor(id: BodyId | string, kind: BodyFraming, options: BodyFramingOptions = {}): BodyFramingResult | null {
    const { framing, ride, transition, region, focus } = this.#model;
    const focused = ride?.view === "beside" ? ride.target : focus;
    if (framing === null || this.#state !== "live" || transition !== null || region !== null || framing.beside !== (ride?.view === "beside")) return null;
    if ((ride !== null && ride.view !== "beside") || (kind !== "whole" && kind !== "close") || focused !== framing.focus) return null;
    const body = readBody(id);
    const input = body === undefined ? null : framing.forBody(body);
    if (input === null) return null;
    return solveFraming(input, kind, options, this.controller?.limits ?? CARRIED_LIMITS);
  }

  /**
   * The outside sources of this view (the data door): maps of a body, which take the place of the folder of tiles for it, and records of small bodies, which are drawn as points in one instanced draw. Each carries its own
   * licence and credit. Assign a list to replace them; a source `validateSource` refuses throws a `TypeError` and changes nothing. A property, not an attribute: data is not text.
   */
  get sources(): readonly DataSource[] {
    return this.#door.sources().filter((source) => source.info.id !== BELTS_SOURCE_ID);
  }
  set sources(list: readonly DataSource[]) {
    const own = this.#door.book.get(BELTS_SOURCE_ID);
    this.#door.setSources(own === undefined ? list : [own, ...list]);
  }
  /** Adds one source (checked at once: a `TypeError` for an empty credit, no licence, a clashing id or a map source with no body). Returns the function that removes it. */
  addSource(source: DataSource): () => void {
    return this.#door.book.addSource(source);
  }
  /** Removes a source by id: its loads are aborted, its tiles and records freed, its points and window taken off the picture, and its credit goes. Returns whether there was one. */
  removeSource(id: string): boolean {
    return this.#door.book.removeSource(id);
  }
  /** Switches a source off (`false`) or on, for a layers panel. */
  enableSource(id: string, on: boolean): void {
    this.#door.book.enableSource(id, on);
  }
  /**
   * The sources whose data was in the last drawn frame, the package's own first: the surface pictures and the positions of the bodies, the finer map tiles where a window of them is on a body, and each source of yours that
   * gave points or tiles. `creditLine(credits, "en" | "ja" | "fr")` from `@johnmorrisdotca/wakusei-planets/door` writes them with the licences. `wakusei-creditschange` fires when this set changes (not at each frame), with `detail: { credits }`.
   */
  credits(): Credit[] {
    return this.#door.credits();
  }

  /** What the element is doing, for a page or a test. */
  get stats(): {
    state: SpaceState;
    draws: number;
    contexts: number;
    canvas: { width: number; height: number; pixels: number };
    /** How far the camera is from the body it looks at, in that body's radii. */
    distance: number;
    assets: { entries: number; refs: number };
    time: number;
    /** How many frames the ephemeris has worked out. */
    lookups: number;
    /** The camera used for the last picture, with the point under it (`subCameraPoint`, or `null` while riding). */
    camera: SpaceCamera & { sub: { lon: number; lat: number } | null };
    /** What the painter has made at the last draw: the bodies with a drawing, the moons shown round a planet that is near, and the moons made and not yet let go. */
    bodies: { look: string; painted: number; moons: number; held: number };
    /** What the windows of finer map tiles on the bodies are doing at the last draw, summed: tile fetches made, tiles being fetched, tiles or windows that failed, and the finest level on a body now (`null` for none). */
    tiles: { requested: number; loading: number; failed: number; shown: number | null };
    ride: { riding: boolean; lost: boolean; gliding: boolean };
    /** The camera's move at the last draw, or null when it is still: its kind and path, its stage, how far along it is (0 to 1), its length in milliseconds, and whether the body left and the one gone to are in the picture. */
    travelling: { kind: string; path: string; stage: "turn" | "travel" | "arrive"; progress: number; duration: number; leaving: boolean; destination: boolean } | null;
    /** The stage out from the Sun the view is framed on, or null: its id and name, how far it reaches from the Sun and how far back the camera stands, in Earth radii. */
    region: { id: string; name: string; reach: number; distance: number } | null;
    /** The data door: the small bodies of a page's own sources in the one instanced draw (`points`), the package's own belts (`belts` bodies in `draws` instanced draws, one for each belt), and what the sources have done (tile loads started, failed and refused, bytes held, records read). */
    door: { points: number; belts: number; draws: number; sources: ReturnType<DoorHost["book"]["stats"]> };
    /** The catalogue's moons of the planets set to `all` (`moons`): whether any is asked for, whether the catalogue has loaded, how many dots and orbits the last draw drew, and the planets showing them. */
    allMoons: { on: boolean; loaded: boolean; dots: number; orbits: number; hosts: readonly string[] };
    /** The orbit lines drawn at the last draw (`earth`, the planets, `moon`), and how far each body is from its own line as a fraction of the line's radius: a body on its line reads under 0.01. `hidden` are the lines left out because a body is close, and `faded` the lines whose part near the close body is let go (only a line that passes through it). */
    orbits: { drawn: string[]; miss: Record<string, number>; hidden: string[]; faded: string[]; fade: { crowd: number; outness: number; opacity: number } };
    /** The styled orbits the page asked for (`setPaths`): how many the last draw drew, how many a list past 16 dropped, and how many of the kept names were not a body with an orbit. */
    paths: { drawn: number; dropped: number; unresolved: number };
    /** The arrowheads on the orbit lines at the last draw, by line (`earth`, the planets, `moon`): where each is and the way it points, the way the body goes (not the way the clock runs). */
    arrows: Record<string, { position: [number, number, number]; direction: [number, number, number] }[]>;
    /** How long an arrowhead on an orbit line is on the screen at the last draw, in CSS pixels (0 when none is drawn): the same at every zoom. */
    arrowPx: number;
    /** What help mode drew at the last draw, or null: the body, the axis it spins about, its north pole, and the axis the drawn arrow itself turns about. */
    help: { body: string; axis: [number, number, number]; pole: [number, number, number]; retrograde: boolean; arcTurn: [number, number, number] } | null;
    /** The names on the globes at the last draw: how many are drawn (made, their font in, and the body big enough on the screen), and the one on the body looked at (its text and its turn about the pole in radians), or null. */
    bodyLabels: { count: number; focus: { shown: boolean; text: string; turn: number; look: string } | null };
    /** The floating names after the last placement: how many are shown, whether each one was measured (a name measured at no width is placed again on the next frame), and the camera that placement belongs to. */
    labels: { shown: number; settled: boolean; panX: number; panY: number; roll: number; zoom: number };
    /** Starman and the Roadster at the last draw: whether the car was drawn (shown, its path in, the moment within 2018 to 2035), its place in Earth radii from the Earth's centre, and its radius on the screen in CSS pixels. */
    roadster: { shown: boolean; position: [number, number, number] | null; radiusPx: number };
    /** The deep-space craft at the last draw: how many dots, each id's status (`drawn` or `outside` the record), and the ids drawn. */
    spacecraft: { count: number; status: Record<string, "drawn" | "outside">; drawn: string[] };
    /** How large the squeezed view drew the moons of the system in the middle: the factor asked for, the one used, and whether a limit cut it. At true distances `factor` is 1. */
    moonSize: { asked: number; factor: number; clamped: boolean };
    /** The orbiters at the last draw: how many dots were drawn (their body big enough on the screen), each drawn craft's status (`tracked`, `predicted`, `modelled`); `dim` lists the craft drawn dim (`orbiterDim` from `/orbiters`); `lines` how many orbit lines and `track` how many points of ground track were drawn. */
    orbiters: { count: number; status: Record<string, "tracked" | "predicted" | "modelled" | "none">; dim: string[]; lines: number; track: number };
    /** The asteroids of `/asteroids` at the last draw (the attribute `asteroids`): how many were placed (all of them, with the option on and the records loaded), how many named, and the milliseconds the places took; 0, 0 and 0 with it off. */
    asteroids: { placed: number; named: number; ms: number };
    /** Surface pictures still being fetched. A rest test waits for 0, then for the draw count to stay still: a sharper picture draws one more frame when it arrives. */
    pictures: { pending: number };
    /** The body the last arrival kept in the picture beside the one gone to, or null. */
    companion: string | null;
    /** How the camera is held while time runs, as the last draw held it: the frame asked for, the frame held (`body` for a body with no known rotation, and `pair` with no companion, are held to the `stars`) and the body a pair is held with. */
    frame: { asked: FrameKind; frame: FrameKind; pair: string | null };
  } {
    const stats = this.#taken?.renderer.stats;
    return {
      state: this.#state,
      draws: stats?.draws ?? 0,
      contexts: stats?.contexts ?? 0,
      canvas: stats?.canvas ?? { width: 0, height: 0, pixels: 0 },
      distance: this.#model.drawn?.distance ?? 0,
      assets: { entries: stats?.assets.entries ?? 0, refs: stats?.assets.refs ?? 0 },
      time: this.time,
      lookups: this.#model.lookups,
      camera: { ...copyCamera(this.#model.camera), sub: this.subCameraPoint() },
      bodies: { look: this.#model.look, painted: this.#model.painted.bodies, moons: this.#model.painted.moons, held: this.#model.painted.held },
      tiles: { ...this.#model.tiles },
      door: { points: this.#model.door.points, belts: this.#model.door.belts, draws: this.#model.door.draws, sources: this.#door.book.stats() },
      allMoons: { on: this.#model.moonHosts.size > 0, loaded: this.#model.moonSource !== null, dots: this.#model.moonDots, orbits: this.#model.moonOrbits, hosts: this.moonHosts },
      ride: { riding: this.#model.ride !== null, lost: this.#model.rideLost, gliding: this.#model.transition !== null },
      travelling: this.#model.travelling === null ? null : { ...this.#model.travelling },
      region: this.#model.region === null ? null : { id: this.#model.region, name: this.#regionName(this.#model.region), reach: this.#model.regionDrawn?.reach ?? 0, distance: this.#model.regionDrawn?.distance ?? 0 },
      orbits: { drawn: [...this.#model.rings.drawn], miss: { ...this.#model.rings.miss }, hidden: [...this.#model.rings.hidden], faded: [...this.#model.rings.faded], fade: { ...this.#model.rings.fade } },
      paths: { drawn: this.#pathDrawn, dropped: this.#pathDropped, unresolved: this.#pathUnresolved },
      arrows: Object.fromEntries(Object.entries(this.#model.arrows).map(([id, list]) => [id, list.map((a) => ({ position: [...a.position] as [number, number, number], direction: [...a.direction] as [number, number, number] }))])),
      arrowPx: this.#model.arrowPx,
      help: this.#model.helpDrawn ? { body: this.#model.helpDrawn.body, axis: [...this.#model.helpDrawn.axis], pole: [...this.#model.helpDrawn.pole], retrograde: this.#model.helpDrawn.retrograde, arcTurn: [...this.#model.helpDrawn.arcTurn] } : null,
      bodyLabels: { count: this.#model.labelsDrawn.count, focus: this.#model.labelsDrawn.focus === null ? null : { ...this.#model.labelsDrawn.focus } },
      labels: { ...this.#labelReport },
      orbiters: { count: this.#model.orbitersDrawn.count, status: { ...this.#model.orbitersDrawn.status }, dim: [...this.#model.orbitersDrawn.dim], lines: this.#model.orbitersDrawn.lines, track: this.#model.orbitersDrawn.track },
      asteroids: { ...this.#model.asteroidsDrawn },
      roadster: { shown: this.#model.roadsterDrawn.shown, position: this.#model.roadsterDrawn.position === null ? null : [...this.#model.roadsterDrawn.position], radiusPx: this.#model.roadsterDrawn.radiusPx },
      spacecraft: { count: this.#model.craftDrawn.count, status: { ...this.#model.craftDrawn.status }, drawn: [...this.#model.craftDrawn.drawn] },
      companion: this.#model.companion,
      frame: { asked: this.#model.frameDrawn.asked, frame: this.#model.frameDrawn.drawn, pair: this.#model.frameDrawn.pair },
      moonSize: { asked: this.#model.moonSize, factor: this.#model.moonDrawn.factor, clamped: this.#model.moonDrawn.clamped },
      pictures: { pending: picturesPending() },
    };
  }

  // --- the game clock ----------------------------------------------------------------------------------------------------------------------------
  #readSpeed(): number {
    const raw = this.getAttribute("speed");
    const value = raw === null || raw === "" ? 1 : Number(raw);
    return Number.isFinite(value) ? value : 1;
  }

  /** While time runs, draw as often as it shows: real time once a minute; faster time as often as the fastest turning body in sight moves a pixel (1 to 30 times a second). A ride along moves the whole picture, so real time draws about as often as a pixel moves (once a second at least), and a reader who asked for reduced motion gets one step a second. */
  #schedule(): void {
    clearTimeout(this.#timer);
    this.#timer = undefined;
    if (!this.isConnected || this.#clock.speed === 0) return;
    const riding = this.#model.ride !== null;
    const pixels = Math.max(this.#model.motion || 0.015, this.#model.rideMotion) * Math.abs(this.#clock.speed);
    let perSecond = Math.min(30, Math.max(1, pixels));
    if (riding && typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches) perSecond = 1;
    const wait = !riding && this.#clock.speed === 1 ? REAL_TIME_TICK_MS : 1000 / perSecond;
    this.#timer = setTimeout(this.#tick, wait);
  }

  /** Bring the moment shown up to the page's clock, by the time that really passed at the speed it has run at, however few frames were drawn (`createGameClock`). */
  #advance(): void {
    if (this.isConnected) this.#model.time = this.#clock.advance();
  }

  /** Tell the page the moment shown: at most four times a second while time runs (`running`), and once, at once, when it holds. */
  #announce(running: boolean): void {
    const now = performance.now();
    if (running && now - this.#announced < TIME_EVENT_MS) return;
    this.#announced = running ? now : -Infinity;
    this.dispatchEvent(new CustomEvent("wakusei-timechange", { detail: { time: this.#model.time, running } }));
  }

  #tick = (): void => {
    this.#advance();
    this.#gate?.request();
    this.#schedule();
    this.dispatchEvent(new CustomEvent("wakusei-time", { detail: { time: this.#model.time } }));
    this.#announce(this.#clock.speed !== 0);
  };

  // --- labels --------------------------------------------------------------------------------------------------------------------------------------
  #lang(): "en" | "ja" | "fr" {
    const tag = (this.getAttribute("lang") ?? "").toLowerCase();
    return tag.startsWith("ja") ? "ja" : tag.startsWith("fr") ? "fr" : "en";
  }

  #nameOf(id: string): string {
    const lang = this.#lang();
    if (id === "roadster") return this.#names[id] ?? this.#model.roadsterPath?.name[lang] ?? "Starman";
    if (this.#model.craftIds.includes(id)) return this.#names[id] ?? this.#model.craftNames?.(id, lang) ?? id;
    if (this.#model.orbiterSet !== null && this.#model.orbiterSet.ids.includes(id)) return this.#names[id] ?? this.#model.orbiterSet.name(id)[lang];
    if (this.#isAsteroid(id)) return this.#names[asteroidIdOf(id)!] ?? this.#model.asteroidSet!.name(asteroidIdOf(id)!)[lang];
    const found = this.#catalogueMoon(id);
    if (found !== undefined) return this.#names[found.id] ?? (lang === "ja" ? (found.ja ?? found.label) : lang === "fr" ? (found.fr ?? found.label) : found.label);
    return this.#names[id] ?? BODIES[id as BodyId].name[lang];
  }

  #placeLabels(places: Record<string, BodyPlace | null>): void {
    this.#places = places;
    const box = this.#labelBox;
    if (!box) return;
    const wanted: LabelBox[] = [];
    const spots = new Map<string, { x: number; y: number; small: boolean; carried: boolean; flipped: boolean }>();
    let measuring = false;
    const frame = { width: box.clientWidth, height: box.clientHeight };
    const ids = [...new Set([...SPACE_BODIES, ...this.#pool.keys(), ...Object.keys(places)])];
    for (const id of ids) {
      let label = this.#pool.get(id);
      const at = places[id];
      if (!label) {
        if (!at) continue;
        const button = box.ownerDocument.createElement("button");
        button.type = "button";
        button.className = "sp-label";
        button.dataset["body"] = id;
        // a craft's name is marked, so a page's styles (and a test) can tell it from a body's
        if (this.#model.craftIds.includes(id)) button.dataset["craft"] = "";
        this.#nameLabel(button, id);
        box.append(button);
        this.#pool.set(id, button);
        label = button;
      }
      let ring = this.#rings.get(id);
      if (!ring) {
        ring = box.ownerDocument.createElement("div");
        ring.className = "sp-ring";
        ring.dataset["ring"] = id;
        ring.hidden = true;
        box.append(ring);
        this.#rings.set(id, ring);
      }
      if (!at) continue;
      const width = this.#widthOf(label);
      if (width === 0) measuring = true;
      // beside the dot, on the side that stays inside the view
      const { x, y, flipped } = nameSpot(at, { width, height: 16 }, frame);
      // a body that carries its drawn name gives its floating name up (it fades, and leaves its place to the others) unless the page keeps both; a body behind another gives it up for the arrow
      const hidden = at.behind !== undefined && this.#covered === "hide";
      const carried = hidden || (at.named === true && !this.#labelsAlways);
      const covered = at.behind !== undefined && this.#covered === "arrow";
      if (covered) continue;
      spots.set(id, { x, y, small: at.r < RING_BELOW_PX, carried, flipped });
      if (carried) continue;
      if (this.#model.craftIds.includes(id)) {
        // a craft's name comes after every body's: the craft chosen first, then a favourite, then the nearer to the body in view; it goes round its dot before it gives way
        const middle = places[this.#model.focus] ?? { x: frame.width / 2, y: frame.height / 2 };
        const chosen = this.#selected === (id as BodyId) || this.#hovered === (id as BodyId) || this.#model.companion === id;
        wanted.push({ id, x, y, width, height: 16, rank: craftRank({ chosen, favourite: this.#favourites.has(id) }), size: craftSize(Math.hypot(at.x - middle.x, at.y - middle.y)), alternates: nameAlternates(at, { width, height: 16 }, frame) });
      } else {
        const alternates = this.#highlightedBodies.has(id as BodyId) ? nameAlternates(at, { width, height: 16 }, frame) : undefined;
        wanted.push({ id, x, y, width, height: 16, rank: this.#rank(id), size: at.r, ...(alternates === undefined ? {} : { alternates }) });
      }
    }
    // no two names overlap and none lies under a keep-out rectangle: a moon gives way to its planet, a planet to the Sun, and every craft to every body
    const placed = placeLabels(wanted, LABEL_GAP, this.#keepOut);
    const shown = new Set(placed.keys());
    for (const [id, spot] of placed) {
      const was = spots.get(id)!;
      // a craft's name that went round its dot is on the left of it, or above or below
      const moved = was.x !== spot.x || was.y !== spot.y;
      spots.set(id, { ...was, x: spot.x, y: spot.y, flipped: moved ? spot.x + 1 < places[id]!.x : was.flipped });
    }
    const companion = this.#model.companion;
    if (companion !== null && spots.has(companion) && !this.#model.craftIds.includes(companion)) shown.add(companion);
    this.#nameBoxes = wanted.filter((one) => shown.has(one.id)).map((one) => ({ ...one, ...(placed.get(one.id) ?? {}) }));
    for (const id of ids) {
      const label = this.#pool.get(id);
      const ring = this.#rings.get(id);
      if (!label || !ring) continue;
      const spot = spots.get(id);
      if (!spot || (!spot.carried && !shown.has(id))) {
        if (!label.hidden) label.hidden = true;
        if (!ring.hidden) ring.hidden = true;
        // a hidden name forgets its fade, so that when it comes back it fades in rather than popping
        if (label.hasAttribute("data-carried")) {
          label.removeAttribute("data-carried");
          ring.removeAttribute("data-carried");
          label.setAttribute("aria-hidden", "false");
          label.tabIndex = 0;
        }
        continue;
      }
      if (label.hidden) label.hidden = false;
      if (label.hasAttribute("data-carried") !== spot.carried) {
        label.toggleAttribute("data-carried", spot.carried);
        ring.toggleAttribute("data-carried", spot.carried);
        label.setAttribute("aria-hidden", String(spot.carried));
        label.tabIndex = spot.carried ? -1 : 0;
      }
      if (label.hasAttribute("data-flip") !== spot.flipped) label.toggleAttribute("data-flip", spot.flipped);
      label.style.transform = `translate(${spot.x}px,${spot.y}px)`;
      // a body too small to see is marked: a ring round the place it is, as well as its name
      if (ring.hidden === spot.small) ring.hidden = !spot.small;
      if (spot.small) ring.style.transform = `translate(${Math.round(places[id]!.x)}px,${Math.round(places[id]!.y)}px)`;
    }
    this.#placeArrows(places);
    this.#followLine();
    this.#markFar();
    // the names written on the body keep off the names and dots just placed
    this.#markSurface();
    const drawn = this.#model.drawnView;
    let shownCount = 0;
    for (const label of this.#pool.values()) if (!label.hidden) shownCount += 1;
    this.#labelReport = { shown: shownCount, settled: !measuring, panX: drawn?.panX ?? 0, panY: drawn?.panY ?? 0, roll: drawn?.roll ?? 0, zoom: drawn?.zoom ?? 0 };
    // a name measured before it has a width is placed again on the next frame, once: a second miss does not keep asking for frames
    if (measuring && !this.#labelRetry) {
      this.#labelRetry = true;
      this.#gate?.request();
    } else if (!measuring) this.#labelRetry = false;
  }

  // --- far names, and the system under the pointer ---------------------------------------------------------------------------------------------------
  #hovered: BodyId | null = null;
  #hoverBy: "pointer" | "focus" = "pointer";
  #nameBoxes: LabelBox[] = [];
  /** The last placement of the floating names, for a page that waits to read them. A name measured at no width is not settled: it is placed again once. */
  #labelReport: LabelReport = { shown: 0, settled: false, panX: 0, panY: 0, roll: 0, zoom: 0 };
  #labelRetry = false;

  /** The bodies drawn at full strength: the system of the body under the pointer, or else the one in the middle of the view. */
  #lit(): ReadonlySet<string> {
    // the Sun in the middle lights the Sun and the eight planets; a body pointed at, the Sun too, lights its own system
    // a craft's name under the pointer is no body: it lights what the view's own focus lights
    const pointed = this.#hovered !== null && Object.hasOwn(BODIES, this.#hovered) ? this.#hovered : null;
    if (pointed === null && this.#highlightedBodies.size > 0) return this.#highlightedBodies;
    if (pointed === null && this.#model.focus === "sun") return new Set<string>(["sun", ...BODY_IDS.filter((id) => BODIES[id].kind === "planet")]);
    const { host, moons } = systemOf(pointed ?? this.#model.focus);
    return new Set<string>([host, ...moons]);
  }

  /** Mark the names, rings and arrows of the bodies outside the lit system: they are drawn at the far strength. Only what changed is touched, and nothing is drawn again. */
  #markFar(): void {
    const lit = this.#lit();
    const mark = (el: HTMLElement, id: string | undefined): void => {
      const far = id !== undefined && !lit.has(id);
      if (el.hasAttribute("data-far") !== far) el.toggleAttribute("data-far", far);
    };
    for (const [id, label] of this.#pool) mark(label, id);
    for (const [id, ring] of this.#rings) mark(ring, id);
    for (const arrow of this.#arrows.values()) mark(arrow, arrow.dataset["body"]);
  }

  /** The moon of the catalogue a view key names (`moon:dia`), where the planet is showing every moon and the catalogue has loaded. */
  #catalogueMoon(key: string): MoonSource["moons"][number] | undefined {
    const id = catalogueMoonIdOf(key);
    return id === undefined ? undefined : this.#model.moonSource?.moons.find((m) => m.id === id && this.#model.moonHosts.has(m.host));
  }
  /** The event detail for a moon of the catalogue. */
  #moonDetail(key: string): { id: string; name: string; kind: "catalogue-moon"; host: string } {
    const moon = this.#catalogueMoon(key)!;
    return { id: moon.id, name: this.#nameOf(key), kind: "catalogue-moon", host: moon.host };
  }

  /** A body comes under the pointer, a finger or the keyboard's focus (`wakusei-body-hover`, with its system), or none does (`wakusei-body-hover-end`). */
  #hover(id: BodyId | null, by: "pointer" | "focus"): void {
    if (id === this.#hovered) {
      if (id !== null) this.#hoverBy = by;
      return;
    }
    const was = this.#hovered;
    this.#hovered = id;
    this.#hoverBy = by;
    this.#markFar();
    if (id !== null && this.#catalogueMoon(id) !== undefined) this.dispatchEvent(new CustomEvent("wakusei-body-hover", { detail: this.#moonDetail(id), bubbles: true, composed: true }));
    else if (id !== null && this.#isAsteroid(id)) this.dispatchEvent(new CustomEvent("wakusei-body-hover", { detail: { id: asteroidIdOf(id), name: this.#nameOf(id), kind: "small-body" }, bubbles: true, composed: true }));
    else if (id !== null && ((id as string) === "roadster" || this.#model.craftIds.includes(id) || this.#model.orbiterSet?.ids.includes(id) === true)) this.dispatchEvent(new CustomEvent("wakusei-body-hover", { detail: { id, name: this.#nameOf(id), kind: "spacecraft" }, bubbles: true, composed: true }));
    else if (id !== null) this.dispatchEvent(new CustomEvent("wakusei-body-hover", { detail: { ...this.bodyInfo(id), system: systemOf(id) } satisfies BodyHover, bubbles: true, composed: true }));
    else if (was !== null) this.dispatchEvent(new CustomEvent("wakusei-body-hover-end", { detail: { id: catalogueMoonIdOf(was) ?? was }, bubbles: true, composed: true }));
  }

  /** The body at a point of the element, in CSS pixels: on its disc (at least 14 pixels round its place) or on its name. A press (`#up`) and the hover (`#pointAt`) both ask this, so what lights up under the pointer is what a press picks. */
  #bodyAt(x: number, y: number, pressing = false): BodyId | null {
    // the hover lights a system only with the names on; a press picks a body on its disc whether the names are shown or not
    if (!this.#places || (!pressing && !this.#model.labels)) return null;
    let best: BodyId | null = null;
    let bestD = Infinity;
    for (const [id, at] of Object.entries(this.#places)) {
      if (!at) continue;
      const d = Math.hypot(x - at.x, y - at.y);
      if (d <= Math.max(at.r, 14) && d < bestD) {
        best = id as BodyId;
        bestD = d;
      }
    }
    if (best !== null) return best;
    for (const box of this.#nameBoxes) if (x >= box.x && x <= box.x + box.width && y >= box.y && y <= box.y + box.height) return box.id as BodyId;
    // a dot of a moon of the catalogue (a planet set to `all`): the nearest within a finger's reach, after everything with a name
    let dot: MoonSpot | null = null;
    let dotD = MOON_DOT_HIT_PX;
    for (const spot of this.#model.moonSpots) {
      const d = Math.hypot(x - spot.x, y - spot.y);
      if (d <= dotD) {
        dot = spot;
        dotD = d;
      }
    }
    return dot === null ? null : (catalogueMoonKey(dot.id) as BodyId);
  }

  #pointAt(event: PointerEvent): BodyId | null {
    const rect = this.getBoundingClientRect();
    return this.#bodyAt(event.clientX - rect.left, event.clientY - rect.top);
  }

  // a mouse or a pen that moves over the view with no button down; a drag that turns the view leaves the lit system as it is
  #move = (event: PointerEvent): void => {
    if (event.pointerType === "touch" || event.buttons !== 0) return;
    if (this.#hoverBy === "focus" && this.#hovered !== null) return;
    const rect = this.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    // a body is under the pointer before a line is; with the names off nothing is lit
    const body = this.#bodyAt(x, y);
    const path = body === null ? this.#pathAt(x, y, event.pointerType === "touch" ? "touch" : "mouse") : null;
    const line = body === null && path === null && this.#model.labels && this.#model.orbits ? this.#lineAt(x, y, false) : null;
    this.#hover(body ?? (line?.id as BodyId | undefined) ?? null, "pointer");
    this.#lightLine(body === null && path === null ? line : null, x, y);
    this.#tellPath(path, "wakusei-path-hover", event.pointerType);
  };
  #leave = (event: PointerEvent): void => {
    if (event.pointerType !== "touch" && this.#hoverBy === "pointer") {
      this.#hover(null, "pointer");
      this.#lightLine(null);
    }
  };

  // --- the orbit line under the pointer ----------------------------------------------------------------------------------------------------------------
  /** The key of the orbit line lit by the pointer, which is the key of its body, or null. */
  #lineKey: string | null = null;
  #lineNameWidth = 0;

  /** The orbit line nearest a point of the element, in CSS pixels, within the reach of a pointer or of a finger. Worked out when asked, never at a draw. */
  #lineAt(x: number, y: number, touch: boolean): ScreenLine | null {
    return nearestLine(this.#model.orbitPaths(), { x, y }, touch ? LINE_TOUCH_PX : LINE_HIT_PX);
  }

  /**
   * Light an orbit line: its path in full strength over the picture, in a layer of the view's own, so that lighting a line draws nothing; and the name of its body beside the pointer. `null` puts both away.
   * The lit line is kept up with the pictures that follow (`#followLine`).
   */
  #lightLine(line: ScreenLine | null, x = 0, y = 0): void {
    const layer = this.#lineLayer;
    const name = this.#lineName;
    if (layer === undefined || name === undefined) return;
    if (line === null) {
      this.#lineKey = null;
      if (!layer.hasAttribute("hidden")) layer.setAttribute("hidden", "");
      if (!name.hidden) name.hidden = true;
      return;
    }
    if (line.id !== this.#lineKey) {
      this.#lineKey = line.id;
      layer.removeAttribute("hidden");
      layer.querySelector("path")!.setAttribute("stroke", line.colour);
      name.textContent = this.#nameOf(line.id);
      name.hidden = false;
      this.#lineNameWidth = name.offsetWidth;
    }
    this.#drawLine(line);
    // beside the pointer, on the side that stays inside the view
    const left = x + 14 + this.#lineNameWidth > this.clientWidth ? x - 14 - this.#lineNameWidth : x + 14;
    name.style.transform = `translate(${Math.round(Math.max(0, left))}px,${Math.round(Math.max(0, y - 20))}px)`;
  }

  /** The line's points as the path of the lit layer: a gap where the line is behind the camera. */
  #drawLine(line: ScreenLine): void {
    let d = "";
    let drawing = false;
    for (let i = 0; i + 1 < line.xy.length; i += 2) {
      const x = line.xy[i]!;
      if (Number.isNaN(x)) {
        drawing = false;
        continue;
      }
      d += `${drawing ? "L" : "M"}${x.toFixed(1)} ${line.xy[i + 1]!.toFixed(1)}`;
      drawing = true;
    }
    this.#lineLayer!.querySelector("path")!.setAttribute("d", d);
  }

  /** The styled orbits, as one overlay. Worked out when the view draws, and not while it rests. An empty list draws nothing. */
  #paintPaths(): void {
    const layer = this.#pathLayer;
    if (layer === undefined) return;
    const kept = this.#pathKept;
    if (kept.length === 0) {
      this.#pathScreens = [];
      this.#pathDrawn = 0;
      this.#pathUnresolved = 0;
      layer.replaceChildren();
      if (!layer.hasAttribute("hidden")) layer.setAttribute("hidden", "");
      return;
    }
    const time = this.#model.time;
    const screens: PathScreen[] = [];
    const drawn: SVGPathElement[] = [];
    let unresolved = 0;
    for (const request of kept) {
      const id = findBody(request.id);
      const span = id === undefined ? null : pathSpanMs(id);
      if (id === undefined || span === null) {
        unresolved += 1;
        continue;
      }
      const about = (hostOf(id) as BodyId | undefined) ?? "sun";
      const points = this.pathOf(id, time, time + span, { steps: 48, about });
      if (points.length === 0) {
        unresolved += 1;
        continue;
      }
      const look = styleOf(request, this.#pathTable);
      const xy: number[] = [];
      let d = "";
      let pen = false;
      for (const point of points) {
        const x = point.behind ? Number.NaN : point.x;
        const y = point.behind ? Number.NaN : point.y;
        xy.push(x, y);
        if (Number.isNaN(x) || Number.isNaN(y)) {
          pen = false;
          continue;
        }
        d += `${pen ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
        pen = true;
      }
      if (d === "") {
        unresolved += 1;
        continue;
      }
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", d);
      path.setAttribute("stroke", look.style.color);
      path.setAttribute("stroke-width", String(look.style.width));
      path.setAttribute("stroke-opacity", String(look.style.opacity));
      path.setAttribute("stroke-dasharray", look.style.dash === null ? "none" : look.style.dash.join(" "));
      drawn.push(path);
      screens.push({ id, style: look.name, xy });
    }
    layer.replaceChildren(...drawn);
    if (drawn.length === 0) layer.setAttribute("hidden", "");
    else layer.removeAttribute("hidden");
    this.#pathScreens = screens;
    this.#pathDrawn = screens.length;
    this.#pathUnresolved = unresolved;
  }

  /** The styled path under a point, within the reach of that pointer. A body under the pointer is asked first, by the caller. */
  #pathAt(x: number, y: number, pointer: "mouse" | "touch" | "pen"): PathHit | null {
    return nearestPath(this.#pathScreens, { x, y }, hitRadius(this.#pathHit, pointer));
  }

  #tellPath(hit: PathHit | null, type: "wakusei-path-hover" | "wakusei-path-click", pointer: string): void {
    if (hit === null) return;
    this.dispatchEvent(new CustomEvent(type, { detail: { id: hit.id, style: hit.style, x: hit.x, y: hit.y, distancePx: hit.distancePx, pointer }, bubbles: true, composed: true }));
  }

  /** After a draw: the lit line is where the draw put it, or gone (its body's line is no longer drawn). Only the lit line is worked out. */
  #followLine(): void {
    if (this.#lineKey === null) return;
    const line = this.#model.orbitPaths(this.#lineKey)[0];
    if (line === undefined) {
      if (this.#hovered === (this.#lineKey as BodyId)) this.#hover(null, "pointer");
      this.#lightLine(null);
    } else this.#drawLine(line);
  }
  #labelBlur = (event: FocusEvent): void => {
    const next = event.relatedTarget as HTMLElement | null;
    if (this.#hoverBy === "focus" && !(next && this.#labelBox?.contains(next))) this.#hover(null, "focus");
  };

  /** Where each body is for the picture: kept for `sight()`, and told to the page when it changes enough to matter. */
  #sight: Record<string, BodySight> = {};
  #told: Record<string, Sight> = {};
  #see(bodies: Record<string, SightInput>, frame: { width: number; height: number; axis: { x: number; y: number } }): void {
    const now: Record<string, BodySight> = {};
    for (const [id, input] of Object.entries(bodies)) {
      const body = id as BodyId;
      const orbiter = this.#model.orbiterSet !== null && this.#model.orbiterSet.ids.includes(id);
      const asteroid = this.#isAsteroid(id);
      const craft = orbiter || asteroid || this.#model.craftIds.includes(id) || id === "roadster";
      const one: BodySight = { id: asteroid ? asteroidIdOf(id)! : id, kind: orbiter ? "orbiter" : asteroid ? "small-body" : craft ? "spacecraft" : bodyKindOf(body), ...sightOf(input, frame.width, frame.height, frame.axis), offAxis: input.offAxis ?? 0, distance: input.distance ?? 0, distanceKm: input.distanceKm ?? null };
      const host = craft ? undefined : hostOf(body);
      if (host !== undefined) one.host = host;
      now[id] = one;
    }
    this.#sight = now;
    if (this.#sightTimer !== undefined || !sightChanged(this.#told, now)) return;
    // at most four times a second while the view moves; the last change is told when the wait is over
    const wait = this.#sightSent + SIGHT_EVENT_MS - performance.now();
    if (wait > 0) this.#sightTimer = setTimeout(this.#tellSight, wait);
    else this.#tellSight();
  }
  #sightSent = -Infinity;
  #sightTimer: ReturnType<typeof setTimeout> | undefined;
  #tellSight = (): void => {
    this.#sightTimer = undefined;
    // a timer can fire a few milliseconds early (CI heard two events 244 ms apart): the wait is made good, so the least time between two events is the one the property promises
    const early = this.#sightSent + SIGHT_EVENT_MS - performance.now();
    if (early > 0.5 && this.isConnected) {
      this.#sightTimer = setTimeout(this.#tellSight, early);
      return;
    }
    if (!this.isConnected || !sightChanged(this.#told, this.#sight)) return;
    this.#told = this.#sight;
    this.#sightSent = performance.now();
    this.dispatchEvent(new CustomEvent("wakusei-sight", { detail: { bodies: Object.values(this.#sight).map((one) => ({ ...one })) } }));
  };

  /** The quiet arrows for the bodies behind others (`covered="arrow"`): one per covering disc, just outside its edge, named for the surest body behind and counting the rest. */
  #placeArrows(places: Record<string, BodyPlace | null>): void {
    const box = this.#labelBox;
    if (!box) return;
    const arrows = this.#covered === "arrow" && this.#model.labels ? coverArrows(places, (id) => this.#rank(id)) : [];
    const live = new Set<string>();
    for (const arrow of arrows) {
      live.add(arrow.cover);
      let el = this.#arrows.get(arrow.cover);
      if (!el) {
        const button = box.ownerDocument.createElement("button");
        button.type = "button";
        el = button;
        el.className = "sp-arrow";
        el.dataset["cover"] = arrow.cover;
        box.append(el);
        this.#arrows.set(arrow.cover, el);
      }
      const text = arrow.bodies.length > 1 ? `${this.#nameOf(arrow.lead)} +${arrow.bodies.length - 1}` : this.#nameOf(arrow.lead);
      if (el.dataset["body"] !== arrow.lead || el.textContent !== text) {
        el.dataset["body"] = arrow.lead;
        el.textContent = text;
      }
      el.setAttribute("aria-label", coveredArrowLabel(this.getAttribute("lang"), { bodies: arrow.bodies.map((id) => this.#nameOf(id)).join(", "), cover: this.#nameOf(arrow.cover), hint: this.#hint }));
      // the tip sits at the arrow's place and points into the disc; the name hangs off the far side, to the right of the tip for an arrow on the right half of the disc and to the left for one on the left
      const onLeft = Math.cos((arrow.angle * Math.PI) / 180) > 0;
      el.style.setProperty("--turn", `${Math.round(arrow.angle)}deg`);
      el.style.transform = `translate(${Math.round(arrow.x)}px,${Math.round(arrow.y - 8)}px)${onLeft ? " translateX(-100%)" : ""}`;
      if (el.hidden) el.hidden = false;
    }
    for (const [cover, el] of this.#arrows) if (!live.has(cover) && !el.hidden) el.hidden = true;
  }

  /** How sure a body's name is of its place: the body looked at first, then the Sun, the planets, the dwarf planets and minor bodies, and the moons. */
  #rank(id: string): number {
    if (this.#highlightedBodies.has(id as BodyId)) return -1;
    if (id === this.#model.focus) return 0;
    if (id === "sun") return 1;
    if (id === "roadster" || this.#model.craftIds.includes(id)) return 3;
    if (this.#model.orbiterSet !== null && this.#model.orbiterSet.ids.includes(id)) return 5;
    if (this.#isAsteroid(id)) return 6;
    const kind = bodyKindOf(id as BodyId);
    return kind === "moon" ? 4 : kind === "planet" || kind === "star" ? 2 : 3;
  }

  #widths = new WeakMap<HTMLElement, number>();
  /** The width of a name's box on the screen, measured when its words change and not at every frame. */
  #widthOf(label: HTMLElement): number {
    let width = this.#widths.get(label);
    if (width === undefined) {
      const hidden = label.hidden;
      if (hidden) label.hidden = false;
      width = label.offsetWidth;
      if (hidden) label.hidden = true;
      if (width > 0) this.#widths.set(label, width);
    }
    return width;
  }

  /** Say which scale is on, on the view itself. */
  #nameScale(): void {
    if (!this.#scaleLine) return;
    const words = SCALE_WORDS[this.#lang()];
    this.#scaleLine.textContent = this.#scaleNames[this.#model.mode] ?? words[this.#model.mode];
  }

  /**
   * Where a body is, on the screen, over a stretch of time: the path it takes between two moments, in the view's own scale (the squeezed one or true distances) and as the camera sees it now, so a page can draw a track
   * that lies in the picture (the Moon's path round the Earth over a fortnight). The points run from `from` to `to`, `steps` + 1 of them (96 by default, from 1 to 512), each in CSS pixels in the element as `placeOf` has them;
   * one where the body is behind the camera has `behind` true and no place. `about` names the body the path is taken round: each place is the body's offset from `about` at that moment, put where `about` is now. A moon's
   * default is its planet (a ring round it, as its orbit is drawn, whatever the planet does meanwhile) and anything else's is none (the line it travels, as the camera sees it); `about: null` asks for none of a moon too.
   * Worked out when asked, from the last draw: nothing is drawn or stored for it, so it costs nothing while it is not called. The Sun, the planets, the Moon and the other major bodies and the moons of the planets are
   * placed; any other id, or a call before the first draw, gives an empty list. The path is of the view as it is now: a camera that turns or moves gives another.
   *
   * @param id - A body's name (`moon`, `mars`, `io`).
   * @param from - The first moment, in milliseconds since 1970.
   * @param to - The last moment.
   * @param options - `steps` (how many steps between the two moments) and `about` (the body the path is taken round).
   * @returns The points, oldest first.
   *
   * @example
   * ```ts
   * const space = document.querySelector("wakusei-space")!;
   * const day = 86_400_000;
   * const track = space.pathOf("moon", space.time - 7 * day, space.time + 7 * day);
   * console.log(track.length); // 97 once the view has drawn
   * ```
   */
  pathOf(id: BodyId, from: number, to: number, options: { steps?: number; about?: BodyId | null } = {}): BodyPathPoint[] {
    if (!Number.isFinite(from) || !Number.isFinite(to) || findBody(id) === undefined) return [];
    const steps = options.steps;
    const count = Math.max(1, Math.min(512, Math.round(steps !== undefined && Number.isFinite(steps) ? steps : 96)));
    const about = options.about === undefined ? (id === "moon" ? "earth" : ((hostOf(id) as BodyId | undefined) ?? null)) : options.about;
    return this.#model.bodyPath(id, Array.from({ length: count + 1 }, (_, i) => from + ((to - from) * i) / count), about);
  }

  /** Where a body is on the screen now: its centre and the enclosing radius of the disc that is drawn, in CSS pixels in the element, or `null` when it is behind the camera or not drawn. */
  placeOf(id: BodyId): BodyPlace | null {
    const at = this.#places?.[id];
    return at ? { ...at } : null;
  }

  /**
   * Which body's drawn disc hides a point of the scene at the last draw, or `null`: for a page that draws its own label over the view (a belt's name at its anchor, a pin) and wants it to go where a nearer body is in
   * front of it, the way the view's own names do. The point is in the scene's places (`stats.camera` is in the same ones); the discs are the bodies and moons placed on the screen, at the radius `placeOf(id).r`
   * gives. Always `null` while `labels` is off, since the discs are worked out with the names.
   *
   * @param point - A place in the scene.
   * @returns The id of the covering body, or `null` when the point is in the open or off the view.
   */
  coveredAt(point: readonly [number, number, number]): string | null {
    return this.#model.coverAt([point[0], point[1], point[2]]);
  }

  #nameLabel(button: HTMLElement, id: string): void {
    const text = this.#nameOf(id);
    // a craft with a short label is written short and named in full for a screen reader
    button.textContent = this.#shortOf(id) ?? text;
    this.#widths.delete(button);
    button.setAttribute("aria-label", `${text}: ${this.#hint}`);
  }

  /** The short words the page gave a craft, in the language shown, else its text for every language, else nothing. */
  #shortOf(id: string): string | undefined {
    if (!this.#model.craftIds.includes(id)) return undefined;
    const given = this.#short[id];
    if (given === undefined) return undefined;
    const words = typeof given === "string" ? given : given[this.#lang()] ?? given.en ?? given.ja;
    return words !== undefined && words.trim() !== "" ? words : undefined;
  }

  /** True for the full-screen mode (the `immersive` attribute): the element fills its box in any shape, a plain wheel zooms instead of scrolling the page, and a touch drag turns the view instead of scrolling it. */
  get immersive(): boolean {
    return this.hasAttribute("immersive");
  }
  set immersive(value: boolean) {
    this.toggleAttribute("immersive", value);
  }

  // In an immersive view a plain wheel zooms. It is passed on to the shared hands as the wheel's own pinch (Ctrl and a small step), so whichever hands hold the view (the element's, or a bar bound to it) apply it with their limits;
  // Ctrl, Command, Alt and Shift with the wheel are the family's own and are left alone.
  #wheel = (event: WheelEvent): void => {
    if (!this.hasAttribute("immersive") || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const pixels = event.deltaMode === 1 ? event.deltaY * 33 : event.deltaMode === 2 ? event.deltaY * 800 : event.deltaY;
    this.dispatchEvent(new WheelEvent("wheel", { deltaY: Math.max(-250, Math.min(250, pixels)) * WHEEL_AS_PINCH, deltaMode: 0, clientX: event.clientX, clientY: event.clientY, ctrlKey: true, bubbles: true, cancelable: true, composed: true }));
  };

  // A body is chosen by pressing on it or on its name (and by Tab and Enter on the name); a drag that turns the view is not a choice.
  #downX = 0;
  #downY = 0;
  #down = (event: PointerEvent): void => {
    if (event.button !== 0) return;
    if (event.pointerType === "touch") {
      // a finger lights the system it is on until it lifts
      this.#hover(this.#pointAt(event), "pointer");
      window.addEventListener("pointerup", this.#lift, { capture: true });
      window.addEventListener("pointercancel", this.#lift, { capture: true });
    }
    this.#downX = event.clientX;
    this.#downY = event.clientY;
    window.addEventListener("pointerup", this.#up, { capture: true, once: true });
  };
  #lift = (event: PointerEvent): void => {
    if (event.pointerType !== "touch") return;
    window.removeEventListener("pointerup", this.#lift, true);
    window.removeEventListener("pointercancel", this.#lift, true);
    if (this.#hoverBy === "pointer") this.#hover(null, "pointer");
  };
  #up = (event: PointerEvent): void => {
    if (this.#beamPress === event) return;
    if (Math.hypot(event.clientX - this.#downX, event.clientY - this.#downY) > 6) return;
    if (!this.#places) return;
    const rect = this.getBoundingClientRect();
    // the one hit test the hover uses: a body's disc (14 pixels at least) or, failing that, a drawn name's box, so a press on a name picks its body
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const best = this.#bodyAt(x, y, true);
    if (best) {
      this.#press(best);
      return;
    }
    // a styled path is its own press, and it does not also press the body
    const path = this.#pathAt(x, y, event.pointerType === "touch" ? "touch" : "mouse");
    if (path !== null) {
      this.#tellPath(path, "wakusei-path-click", event.pointerType);
      return;
    }
    // failing a body, an orbit line is a press on its body; Ctrl or Command goes there at once
    const line = this.#model.orbits ? this.#lineAt(x, y, event.pointerType === "touch") : null;
    if (line !== null) this.#press(line.id as BodyId, event.ctrlKey || event.metaKey);
  };
  #labelClick = (event: Event): void => {
    const target = event.target as HTMLElement | null;
    const id = target?.dataset?.["body"] as BodyId | undefined;
    if (!id) return;
    // a quiet arrow names a body behind another: the first press selects it, and a second press goes there, as a press on a name does
    this.#press(id);
  };

  /**
   * A press on a body or its name. `wakusei-body-click` tells the page every time, and the page takes it with `preventDefault` (the view stays, for the page's own Go). The first press on a body selects it (`wakusei-body-select`, for the page's card); a second press on the body that is selected makes it
   * the middle of the view (`goTo`), unless the page took the press or it already is, so a press never sends the view anywhere else. With `teleport` (Ctrl or Command held on an orbit line) the press selects and goes there at once, without the glide, unless the page took it.
   */
  #press(id: BodyId, teleport = false): void {
    if (this.#catalogueMoon(id) !== undefined) {
      // a moon of the catalogue is no body of the package: the press says which one, in the body event and in an event of its own; the first press selects it, and a second makes its planet the middle of the view
      const detail = this.#moonDetail(id);
      const taken = tellBodyClick(this, detail);
      this.dispatchEvent(new CustomEvent("wakusei-moon-click", { detail, bubbles: true, composed: true }));
      const first = this.#selected !== id;
      if (first) {
        this.#selected = id;
        this.dispatchEvent(new CustomEvent("wakusei-body-select", { detail, bubbles: true, composed: true }));
      }
      const host = detail.host as BodyId;
      if (!taken && (!first || teleport) && canCentre(host) && this.#model.focus !== host) this.goTo(host, teleport ? { smooth: false } : {});
      return;
    }
    // the Roadster and the orbiters are no bodies of the package: a press on such a name says so and goes nowhere
    if (this.#isAsteroid(id)) {
      // an asteroid is no body of the package: the press says which one, in the body event and in an event of its own, and goes nowhere
      tellBodyClick(this, { id: asteroidIdOf(id), name: this.#nameOf(id), kind: "small-body" });
      this.dispatchEvent(new CustomEvent("wakusei-asteroid-click", { detail: { id: asteroidIdOf(id), name: this.#nameOf(id) }, bubbles: true, composed: true }));
      return;
    }
    if ((id as string) === "roadster" || this.#model.craftIds.includes(id) || (this.#model.orbiterSet !== null && this.#model.orbiterSet.ids.includes(id))) {
      tellBodyClick(this, { id, name: this.#nameOf(id), kind: "spacecraft" });
      // an orbiter is told in an event of its own as well (`{ id, name }`, the id `orbiter` takes), the one above unchanged
      if (this.#model.orbiterSet !== null && this.#model.orbiterSet.ids.includes(id)) this.dispatchEvent(new CustomEvent("wakusei-orbiter-click", { detail: { id, name: this.#nameOf(id) }, bubbles: true, composed: true }));
      return;
    }
    const taken = tellBodyClick(this, this.bodyInfo(id));
    const first = this.#selected !== id;
    if (first) {
      this.#selected = id;
      this.dispatchEvent(new CustomEvent("wakusei-body-select", { detail: this.bodyInfo(id), bubbles: true, composed: true }));
    }
    if (!taken && (!first || teleport) && canCentre(id) && this.#model.focus !== id) this.goTo(id, teleport ? { smooth: false } : {});
  }
  #labelFocus = (event: Event): void => {
    const id = (event.target as HTMLElement | null)?.dataset?.["body"] as BodyId | undefined;
    if (!id) return;
    // a craft's name is no body: focus tells the page its id and name, as a press does
    const asteroid = this.#isAsteroid(id);
    const craft = asteroid || (id as string) === "roadster" || this.#model.craftIds.includes(id) || (this.#model.orbiterSet !== null && this.#model.orbiterSet.ids.includes(id));
    this.dispatchEvent(new CustomEvent("wakusei-body-focus", { detail: craft ? { id: asteroid ? asteroidIdOf(id) : id, name: this.#nameOf(id), kind: asteroid ? "small-body" : "spacecraft" } : this.bodyInfo(id), bubbles: true, composed: true }));
    this.#hover(id, "focus");
  };

  // --- the rest --------------------------------------------------------------------------------------------------------------------------------------
  #painterNow(): WakuseiPainter {
    return (this.#painter ??= createPainter({ textureBase: texturePaths(this).textureBase(), farBase: texturePaths(this).farBase(), tiles: tilesBase(this) ?? "off", book: this.#door.book }));
  }

  #textureCap(): number {
    const given = Number(this.getAttribute("max-texture"));
    const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
    const cap = Number.isFinite(given) && given > 0 ? Math.min(given, 4096) : 2048;
    return memory !== undefined && memory <= 2 ? Math.min(cap, 2048) : cap;
  }

  #lost = (): void => this.#set("lost");
  #restored = (): void => this.#set("live");

  #set(state: SpaceState): void {
    if (this.#state === state) return;
    this.#state = state;
    this.dataset["state"] = state;
    this.dispatchEvent(new CustomEvent("wakusei-state", { detail: { state } }));
  }

  #fail(reason: string): void {
    this.#set("unavailable");
    this.dispatchEvent(new CustomEvent("wakusei-unavailable", { detail: { reason } }));
  }
}

declare global {
  interface HTMLElementEventMap {
    "wakusei-camera": CustomEvent<SpaceCamera>;
  }
  interface HTMLElementTagNameMap {
    "wakusei-space": WakuseiSpace;
  }
}

if (typeof customElements !== "undefined" && !customElements.get("wakusei-space")) {
  customElements.define("wakusei-space", WakuseiSpace);
}
