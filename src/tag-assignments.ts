import type { AsteroidKind } from "./asteroids.ts";
import type { BodyFacts, BodyId, MoonId, PlanetId } from "./facts.ts";
import type { MoonGroup } from "./moon-catalogue.ts";
import { TAG_PARENTS, type WakuseiTagId } from "./tags.ts";

export type Tagged<T> = T & { readonly tags: readonly WakuseiTagId[] };

const parents: Readonly<Partial<Record<WakuseiTagId, WakuseiTagId>>> = TAG_PARENTS;

export function tagIds(...kinds: WakuseiTagId[]): readonly WakuseiTagId[] {
  const tags = new Set(kinds);
  for (const tag of tags) {
    const parent = parents[tag];
    if (parent !== undefined) tags.add(parent);
  }
  return Object.freeze([...tags].sort());
}

const planetKinds: Readonly<Record<Exclude<PlanetId, "pluto">, WakuseiTagId>> = {
  mercury: "terrestrial-planet",
  venus: "terrestrial-planet",
  earth: "terrestrial-planet",
  mars: "terrestrial-planet",
  jupiter: "gas-giant",
  saturn: "gas-giant",
  uranus: "ice-giant",
  neptune: "ice-giant",
};

// The main facts group includes these four candidates alongside the recognized dwarfs.
const dwarfCandidates = new Set<BodyId>(["orcus", "quaoar", "gonggong", "sedna"]);
// JPL-based groups of the drawn moons that are neither major, inner nor regular.
// Keep this list small so the main entry does not load the full moon catalogue.
const drawnMoonGroups: Readonly<Partial<Record<MoonId, MoonGroup>>> = {
  phoebe: "norse",
  nereid: "prograde",
  vanth: "none",
  hiiaka: "none",
  namaka: "none",
  dysnomia: "none",
};

const moonKinds = {
  regular: tagIds("regular-moon"),
  irregular: tagIds("irregular-moon"),
  unknown: tagIds("moon"),
};

export function moonTags(group: MoonGroup): readonly WakuseiTagId[] {
  if (group === "none") return moonKinds.unknown;
  return group === "inner" || group === "major" || group === "regular" ? moonKinds.regular : moonKinds.irregular;
}

export function bodyTags(id: BodyId, kind: BodyFacts["kind"]): readonly WakuseiTagId[] {
  if (kind === "planet" && id !== "pluto") return tagIds(planetKinds[id as keyof typeof planetKinds]);
  if (kind === "moon") return moonTags(drawnMoonGroups[id as MoonId] ?? "regular");
  if (kind === "dwarf-planet" || id === "pluto") {
    const classification = dwarfCandidates.has(id) ? "candidate-dwarf-planet" : "dwarf-planet";
    return id === "ceres" ? tagIds(classification) : tagIds(classification, "trans-neptunian-object");
  }
  return tagIds(id === "arrokoth" ? "trans-neptunian-object" : kind);
}

export function asteroidTags(kind: AsteroidKind): readonly WakuseiTagId[] {
  if (kind === "centaur") return tagIds("centaur");
  return tagIds(kind === "trans-neptunian" ? "trans-neptunian-object" : "asteroid");
}
