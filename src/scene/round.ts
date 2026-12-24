// A body that looks round wherever it is in the picture. A perspective camera draws a sphere away from the middle of the picture as an ellipse, long along the line to the middle: at an angle `theta` off the line of sight
// the ellipse is about `1 / cos(theta)` as long as it is wide, and a wide window's edge is 40 degrees or more off it. The body is drawn as the ellipsoid that makes a circle: the sphere squeezed along that line, across the
// line of sight to its centre, by the factor the cone of sight from the camera needs for a circular section by the picture's plane (the circular sections of an elliptic cone: tan(theta)^2 = (1/A^2 - 1/B^2) / (1/B^2 + 1)
// for a cone of half-angles A across the squeezed way and B across the other, and with B = r / sqrt(d^2 - r^2) the factor A / B is below). The body's colours, lighting and texture are still the sphere's own; only where
// its points land on the screen changes, in the vertex shaders (`ROUND_GLSL`), by `squashPoint`'s sum. Pure, no allocation beyond the arrays themselves.
import { cross, dot, length, unit, type Vec3 } from "../vec.ts";

/** How a body is squeezed to look round: along the unit `axis` (about the body's centre, in the scene's axes) to `k` times its length, `k` from 0 to 1, 1 for no change. */
export interface Round {
  axis: Vec3;
  k: number;
}

/** No squeeze. */
export const NOT_SQUEEZED: Round = { axis: [1, 0, 0], k: 1 };

/** The weight of the squeeze falls to nothing as the body's edge gets this close to 90 degrees off the line of sight (in radians): there the plane of the picture cuts the cone of sight in a curve that is no ellipse. */
const FADE_FROM = (75 * Math.PI) / 180;
const FADE_TO = (88 * Math.PI) / 180;

/**
 * How the body at `centre` with `radius` is squeezed to look round through a perspective camera at `eye` looking along `forward` (a unit vector), in the scene's axes. A body in the middle of the picture, one the camera is in
 * or at, and one behind it are not squeezed.
 *
 * @param eye - The camera's position.
 * @param forward - The direction the camera looks in, a unit vector.
 * @param centre - The body's centre.
 * @param radius - The body's radius.
 * @returns The squeeze.
 */
export function roundShape(eye: Vec3, forward: Vec3, centre: Vec3, radius: number): Round {
  const to: Vec3 = [centre[0] - eye[0], centre[1] - eye[1], centre[2] - eye[2]];
  const d = length(to);
  if (!(d > radius * 1.001) || !(radius > 0)) return NOT_SQUEEZED;
  const sight: Vec3 = [to[0] / d, to[1] / d, to[2] / d];
  const cos = dot(forward, sight);
  if (!(cos > 0)) return NOT_SQUEEZED;
  // the way the line of sight to the body's centre leans to the camera's own, across it
  const lean: Vec3 = [forward[0] - cos * sight[0], forward[1] - cos * sight[1], forward[2] - cos * sight[2]];
  const across = length(lean);
  if (!(across > 1e-9)) return NOT_SQUEEZED;
  const theta = Math.acos(Math.min(1, cos));
  const tan2 = (1 - cos * cos) / (cos * cos);
  const half = Math.asin(radius / d);
  const k = 1 / Math.sqrt(1 + (tan2 * d * d) / (d * d - radius * radius));
  // the whole of the squeeze while the body's far edge is well inside the picture's plane's reach, none as it nears 90 degrees
  const t = Math.min(1, Math.max(0, (theta + half - FADE_FROM) / (FADE_TO - FADE_FROM)));
  const weight = 1 - t * t * (3 - 2 * t);
  return { axis: [lean[0] / across, lean[1] / across, lean[2] / across], k: 1 - weight * (1 - k) };
}

/**
 * How much wider a body is drawn away from the middle of the picture than at the middle: a perspective camera draws the same body `1 / cos(theta)` as wide at `theta` off the line of sight (the picture's plane is that much
 * farther from the camera there). With the body drawn round, this is the factor on its radius on the screen; the on-axis radius is `(height / 2) * r / sqrt(d^2 - r^2) / tan(fov / 2)` pixels.
 *
 * @param eye - The camera's position.
 * @param forward - The direction the camera looks in, a unit vector.
 * @param centre - The body's centre.
 * @returns 1 in the middle of the picture, more away from it; 1 for a body behind the camera.
 */
export function edgeStretch(eye: Vec3, forward: Vec3, centre: Vec3): number {
  const to: Vec3 = [centre[0] - eye[0], centre[1] - eye[1], centre[2] - eye[2]];
  const d = length(to);
  if (!(d > 0)) return 1;
  const cos = dot(forward, to) / d;
  return cos > 0.2 ? 1 / cos : 1;
}

/**
 * The enclosing radius, in CSS pixels, of the disc the body is drawn as: the squashed sphere's outline around the projected centre.
 * A small body is the on-axis radius times `edgeStretch`. A large body off the middle of a wide view extends beyond that, and this is the radius that contains the drawn disc.
 * The result is `1e5` when the camera is inside the body, or the body fills the forward view.
 *
 * @param eye - The camera's position.
 * @param forward - The direction the camera looks in, a unit vector.
 * @param centre - The body's centre.
 * @param radius - The body's radius, in the same units as `eye` and `centre`.
 * @param height - The picture's height in CSS pixels.
 * @param tanHalf - `tan` of half the vertical field of view.
 * @returns The radius in CSS pixels.
 */
export function discPixels(eye: Vec3, forward: Vec3, centre: Vec3, radius: number, height: number, tanHalf: number): number {
  const rel: Vec3 = [centre[0] - eye[0], centre[1] - eye[1], centre[2] - eye[2]];
  const away = length(rel);
  const depth = dot(forward, rel);
  if (!(radius > 0) || !(tanHalf > 0) || !(height > 0) || !(away > radius * 1.001)) return 1e5;
  const onAxis = ((height / 2) * (radius / Math.sqrt(away * away - radius * radius))) / tanHalf;
  if (!(depth > away * 0.2)) return onAxis;
  const shape = roundShape(eye, forward, centre, radius);
  const hint: Vec3 = Math.abs(forward[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  const right = unit(cross(forward, hint));
  const up = cross(right, forward);
  const cx = (rel[0] * right[0] + rel[1] * right[1] + rel[2] * right[2]) / depth;
  const cy = (rel[0] * up[0] + rel[1] * up[1] + rel[2] * up[2]) / depth;
  const ax = shape.axis[0], ay = shape.axis[1], az = shape.axis[2];
  const grow = 1 / (shape.k * shape.k) - 1;
  const relA = rel[0] * ax + rel[1] * ay + rel[2] * az;
  const opens = (dx: number, dy: number): boolean => {
    const x = right[0] * (cx + dx) + up[0] * (cy + dy) + forward[0];
    const y = right[1] * (cx + dx) + up[1] * (cy + dy) + forward[1];
    const z = right[2] * (cx + dx) + up[2] * (cy + dy) + forward[2];
    const dirA = x * ax + y * ay + z * az;
    const quad = x * x + y * y + z * z + grow * dirA * dirA;
    const linear = x * rel[0] + y * rel[1] + z * rel[2] + grow * dirA * relA;
    const constant = away * away + grow * relA * relA - radius * radius;
    return linear * linear - quad * constant > 0;
  };
  let most = 0;
  for (let i = 0; i < 16; i += 1) {
    const ang = (i / 16) * Math.PI * 2;
    const c = Math.cos(ang);
    const s = Math.sin(ang);
    let lo = 0;
    let hi = Math.max(0.02, (radius / Math.sqrt(away * away - radius * radius)) * 2);
    let grown = 0;
    while (opens(c * hi, s * hi) && grown < 8) {
      hi *= 1.6;
      grown += 1;
    }
    if (opens(c * hi, s * hi)) {
      if (hi > most) most = hi;
      continue;
    }
    for (let n = 0; n < 24; n += 1) {
      const mid = (lo + hi) / 2;
      if (opens(c * mid, s * mid)) lo = mid;
      else hi = mid;
    }
    if (lo > most) most = lo;
  }
  return Math.max(onAxis, most * (height / 2) / tanHalf);
}

/**
 * Where a point of the body moves to when the body is squeezed: the same shift that the vertex shaders apply. For a layer that is laid over the body (a name, a mark) and must stay on its drawn surface.
 *
 * @param point - A point in the scene's axes.
 * @param centre - The body's centre.
 * @param round - The squeeze from `roundShape`.
 * @returns The moved point.
 */
export function squashPoint(point: Vec3, centre: Vec3, round: Round): Vec3 {
  if (round.k >= 1) return point;
  const d: Vec3 = [point[0] - centre[0], point[1] - centre[1], point[2] - centre[2]];
  const along = (1 - round.k) * dot(d, round.axis);
  return [point[0] - round.axis[0] * along, point[1] - round.axis[1] * along, point[2] - round.axis[2] * along];
}

/**
 * The shader's side of the squeeze: declare the two uniforms and `roundWorld`, which takes a world position and gives the one it is drawn at. The centre is the model matrix's own place (the body's group is at its
 * centre and its meshes are at the group's origin).
 */
export const ROUND_GLSL = /* glsl */ `
uniform vec3 uRoundAxis;
uniform float uRoundK;
vec4 roundWorld(vec4 w) {
  if (uRoundK < 1.0) {
    vec3 c = modelMatrix[3].xyz;
    vec3 d = w.xyz - c;
    w.xyz = c + d - (1.0 - uRoundK) * uRoundAxis * dot(d, uRoundAxis);
  }
  return w;
}`;
