import { pixelRatioFor } from "@johnmorrisdotca/kazoku-ui/renderer";
import type { ViewChangeDetail, ViewControlsElement } from "@johnmorrisdotca/kazoku-ui/view-controls/element";
import type { SpaceCamera, WakuseiSpace } from "../src/space/element.ts";
import { stars } from "../src/stars.ts";
import { cross, dot, RAD, type Vec3 } from "../src/vec.ts";

function showStars(space: WakuseiSpace): void {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none";
  space.before(canvas);

  const sky = stars({ magnitude: 5 }).map(({ rightAscension, declination, magnitude }) => {
    const ra = rightAscension * RAD;
    const dec = declination * RAD;
    const direction: Vec3 = [Math.cos(dec) * Math.cos(ra), Math.sin(dec), -Math.cos(dec) * Math.sin(ra)];
    return { direction, size: Math.max(1, 2.5 - magnitude * 0.3) };
  });
  let last: SpaceCamera | undefined;
  space.addEventListener("wakusei-camera", ({ detail: camera }) => {
    const { width, height, fov, forward, up, panX, panY } = camera;
    if (!width || !height) return;
    // A change of position alone leaves the distant sky in place.
    const previous = last;
    if (
      previous &&
      previous.width === width && previous.height === height &&
      previous.fov === fov && previous.panX === panX && previous.panY === panY &&
      forward.every((v, i) => v === previous.forward[i]) && up.every((v, i) => v === previous.up[i])
    ) return;
    last = camera;
    const ratio = pixelRatioFor(width, height, devicePixelRatio);
    const w = Math.max(1, Math.floor(width * ratio));
    const h = Math.max(1, Math.floor(height * ratio));
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
    ctx.setTransform(w / width, 0, 0, h / height, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = "#cbd9ef";
    const right = cross(forward, up);
    const focal = height / (2 * Math.tan(fov * RAD / 2));
    for (const { direction, size } of sky) {
      const depth = dot(direction, forward);
      if (depth <= 0) continue;
      const x = width / 2 + panX + focal * dot(direction, right) / depth;
      const y = height / 2 + panY - focal * dot(direction, up) / depth;
      if (x >= 0 && x < width && y >= 0 && y < height) ctx.fillRect(x - size / 2, y - size / 2, size, size);
    }
  });
}

function firstVisit(): boolean {
  try {
    const key = "wakusei-camera-seen";
    if (localStorage.getItem(key)) return false;
    localStorage.setItem(key, "1");
  } catch {
    // Storage may be blocked for an embedded view.
  }
  return true;
}

export function bindSpaceCamera(space: WakuseiSpace, controls: ViewControlsElement, playing: boolean, label: () => string): void {
  showStars(space);
  const name = () => {
    controls.words = { autoTurn: label() };
  };
  name();
  window.addEventListener("wakusei-language", name);

  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const button = controls.shadowRoot!.querySelector<HTMLButtonElement>('[data-b="play"]')!;
  const link = new URLSearchParams(location.search);
  const saved = ["t", "yaw", "tilt", "roll", "zoom", "axis", "pace", "cameraPace", "direction", "tiltDirection", "rollDirection", "goto", "ride"];
  let opening = playing && !saved.some((key) => link.has(key)) && !motion.matches && !document.hidden;
  let restoreAddress = false;
  let stoppedYaw: number | undefined;
  const stop = () => {
    opening = false;
    controls.pause();
  };
  const input = (event: Event) => {
    // The turn button handles its own toggle, including keyboard activation.
    const activating =
      event.type === "pointerdown" || event.type === "touchstart" || event.type === "click" ||
      (event instanceof KeyboardEvent && ["Enter", " "].includes(event.key));
    if (activating && event.composedPath().includes(button)) {
      opening = false;
      return;
    }
    stop();
  };
  for (const type of ["pointerdown", "touchstart", "gesturestart", "wheel", "keydown", "click"]) {
    window.addEventListener(type, input, { capture: true, passive: true });
  }
  const preference = () => {
    button.disabled = motion.matches;
    if (motion.matches) stop();
  };
  preference();
  motion.addEventListener("change", preference);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
  });
  window.addEventListener("pagehide", stop);

  controls.addEventListener("kazoku-viewchange", (event) => {
    const detail = (event as CustomEvent<ViewChangeDetail>).detail;
    // A tap ends with a final drag event even when the pointer never moved.
    if (detail.reason === "drag" && detail.final && detail.yaw === stoppedYaw && controls.hasAttribute("address")) {
      controls.removeAttribute("address");
      restoreAddress = true;
    }
    stoppedYaw = restoreAddress && detail.reason === "pause" ? detail.yaw : undefined;
    if (restoreAddress && !detail.turning) {
      restoreAddress = false;
      // The bar checks the address attribute after dispatching the change.
      queueMicrotask(() => controls.setAttribute("address", ""));
    }
    if (detail.turning && (motion.matches || document.hidden)) {
      stop();
      return;
    }
    space.setView(detail, detail.final);
  });
  const start = () => {
    if (!opening || motion.matches || document.hidden) return;
    opening = false;
    // Keep the opening turn out of shared links. The bar saves on both play and pause.
    if (!firstVisit()) return;
    restoreAddress = controls.hasAttribute("address");
    if (restoreAddress) controls.removeAttribute("address");
    controls.play(60);
  };
  if (space.dataset.state === "live") start();
  else space.addEventListener("wakusei-ready", start, { once: true });
}
