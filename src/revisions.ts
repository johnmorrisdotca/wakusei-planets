// Ids that were renamed, and the types of revisions.json. A body id is permanent: it is never removed, and never renamed so that it stops working.

/**
 * The bodies that were renamed, each old id with the id it became. An old id keeps working: `BODIES` finds it and gives the new body's facts.
 * It is not in `BODY_IDS`. Empty until a body is renamed.
 *
 * @example
 * ```ts
 * import { RENAMED_IDS } from "@johnmorrisdotca/wakusei-planets";
 *
 * const saved = "an-id-you-stored";
 * console.log(RENAMED_IDS[saved] ?? saved); // the body's id now, however it was named when you stored it
 * ```
 */
export const RENAMED_IDS: Readonly<Record<string, string>> = {};

/**
 * One drawing of a body, as `revisions.json` lists it.
 *
 * @example
 * ```ts
 * import type { BodyRevision } from "@johnmorrisdotca/wakusei-planets";
 *
 * const first: BodyRevision = { revision: 1, version: "1.0.0", hash: "0123456789abcdef" };
 * console.log(first.version);
 * ```
 */
export interface BodyRevision {
  /** 1 for the first drawing, then 2, 3 and on. */
  revision: number;
  /** The package version this drawing first shipped in. */
  version: string;
  /** A fingerprint of the body's line drawing (the first 16 hex digits of the SHA-256 of `lineSvg(id)`): it changes when the drawing does, and for nothing else. */
  hash: string;
}

/**
 * The file `@johnmorrisdotca/wakusei-planets/revisions.json`: for every body, the revision it is at now, the version that revision first shipped in,
 * and every revision it has had. A release that redraws a body adds a revision, and the changelog names the body.
 *
 * @example
 * ```ts
 * import type { RevisionsFile } from "@johnmorrisdotca/wakusei-planets";
 *
 * const file: RevisionsFile = { version: "1.0.0", bodies: { mars: { revision: 1, revisedIn: "1.0.0", history: [{ revision: 1, version: "1.0.0", hash: "0123456789abcdef" }] } } };
 * console.log(file.bodies.mars.revision);
 * ```
 */
export interface RevisionsFile {
  /** The package version the file belongs to. */
  version: string;
  bodies: Record<string, { revision: number; revisedIn: string; history: BodyRevision[] }>;
}
