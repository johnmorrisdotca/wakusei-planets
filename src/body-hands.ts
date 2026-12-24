// Whether a body takes the shared hands, and how its camera is handed to a line globe that draws itself.

/** Whether the shared gesture controls apply to a body. They do not apply to a still or to another package's shaded Earth. They do apply to the line Earth, whose globe receives the view. */
export const bodyHandsOn = (live: string | null, delegating: "line" | "shaded" | undefined): boolean => live !== "off" && delegating !== "shaded";

/** The camera a line globe understands: turn, tip, zoom and pan in CSS pixels. */
export interface LineView {
  yaw: number;
  tilt: number;
  zoom: number;
  panX: number;
  panY: number;
}

/** Passes the body's camera view to a line globe, if that globe has `setView`. A shaded picture that moves itself is left alone. */
export const passLineView = (el: unknown, view: { yaw?: number; tilt?: number; zoom?: number; panX?: number; panY?: number }): void => {
  const target = el as { setView?: (view: LineView, final?: boolean) => void } | null | undefined;
  if (target === null || target === undefined || typeof target.setView !== "function") return;
  target.setView({ yaw: view.yaw ?? 0, tilt: view.tilt ?? 0, zoom: view.zoom ?? 1, panX: view.panX ?? 0, panY: view.panY ?? 0 }, true);
};
