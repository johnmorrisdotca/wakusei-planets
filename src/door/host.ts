// What an element does with the data door: it keeps a view's sources (`sources`, `addSource`, `removeSource`, `enableSource`, the attribute `data="own"`), tells the page when the set of credited sources changes
// (`wakusei-creditschange`), and answers `credits()`. `<wakusei-body>` and `<wakusei-space>` both use it, so the two behave the same. Not part of the `/door` entry: it sends events, so it is for the elements.
import type { Credit, DataSource } from "../data-door.ts";
import { createSourceBook, creditsOf, type SourceBook, type SourceBookOptions } from "./book.ts";

/** What an element tells its host about the last drawn frame. */
export interface DoorFrame {
  /** The package's own credits, with how many marks each gave (`ownCredit`). */
  own(): readonly Credit[];
  /** How many marks or tiles each of the book's sources gave, by id. */
  used(): ReadonlyMap<string, number>;
}

export interface DoorHost {
  readonly book: SourceBook;
  /** The sources set by a page, in the order added. */
  sources(): readonly DataSource[];
  /** Replaces every source: all are checked first, and if one is refused nothing changes and the `TypeError` is thrown. */
  setSources(list: readonly unknown[]): void;
  /** The credits of the last drawn frame, the package's own first. */
  credits(): Credit[];
  /** Fires `wakusei-creditschange` when the set of credited sources changed since the last call (not at each draw). */
  announce(): void;
}

/**
 * Makes the door of one element.
 *
 * @param target - The element: it gets `wakusei-creditschange`.
 * @param frame - What the last drawn frame contained.
 * @param options - The kinds of source the element draws, and the budget.
 * @param redraw - Called to request a redraw when a source is added, removed or switched, or a tile arrives.
 * @returns The host.
 */
export function createDoorHost(target: EventTarget, frame: DoorFrame, options: SourceBookOptions, redraw: () => void): DoorHost {
  const book = createSourceBook(options);
  let shown = "";
  const credits = (): Credit[] => creditsOf(frame.own(), book, frame.used());
  const announce = (): void => {
    const now = credits();
    const signature = now.map((credit) => credit.source.id).join(",");
    if (signature === shown) return;
    shown = signature;
    target.dispatchEvent(new CustomEvent("wakusei-creditschange", { detail: { credits: now } }));
  };
  book.onChange(() => {
    redraw();
    announce();
  });
  return {
    book,
    sources: () => book.sources,
    setSources(list) {
      const old = [...book.sources];
      const checker = createSourceBook(options);
      for (const one of list) checker.addSource(one);
      checker.dispose();
      for (const one of old) book.removeSource(one.info.id);
      for (const one of list) book.addSource(one);
    },
    credits,
    announce,
  };
}
