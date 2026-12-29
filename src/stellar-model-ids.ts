import { STELLAR_INTERIOR_DATA } from "./data/stellar-interior.ts";
import { STAR_SUN, type StarNumbers } from "./star.ts";

export const STELLAR_MODEL_IDS = {
  dwarf: "mesa-red-dwarf",
  solarMass: "mesa-solar-zams",
  massive: "mesa-massive-zams",
  giant: "mesa-giant-tip",
  whiteDwarf: "mesa-hot-white-dwarf",
} as const;

const ids: ReadonlySet<string> = new Set(Object.entries(STELLAR_MODEL_IDS)
  .filter(([key]) => key in STELLAR_INTERIOR_DATA)
  .map(([, id]) => id));

export function isStellarModelId(id: string | undefined): boolean {
  return id !== undefined && ids.has(id);
}

export function isSolarPreset(star: StarNumbers): boolean {
  const name = star.name?.trim();
  return (name === "Sun" || name === "sun") && star.radiusSun === STAR_SUN.radiusSun &&
    star.temperatureK === STAR_SUN.temperatureK && star.luminosityClass === STAR_SUN.luminosityClass &&
    star.rotationDays === STAR_SUN.rotationDays && star.oblateness === STAR_SUN.oblateness;
}
