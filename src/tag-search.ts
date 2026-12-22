import type { WakuseiTag, WakuseiTagId } from "./tags.ts";

export type TagSelection = WakuseiTagId | readonly WakuseiTagId[];

export function matchesTagSelection(tags: readonly WakuseiTagId[], selection?: TagSelection): boolean {
  if (selection === undefined) return true;
  return typeof selection === "string" ? tags.includes(selection) : selection.some((id) => tags.includes(id));
}

function words(text: string): string[] {
  return text.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").normalize("NFC").toLowerCase().replace(/œ/g, "oe").match(/[\p{L}\p{N}]+/gu) ?? [];
}

export const foldTagText = (text: string): string => words(text).join("");

type TagMatcher = (tags: readonly WakuseiTagId[], names: readonly string[]) => boolean;

export function createTagSearch(vocabulary: readonly WakuseiTag[]): (query: string) => TagMatcher {
  const termIds = new Map<string, Set<WakuseiTagId>>();
  for (const tag of vocabulary) {
    for (const term of [tag.id, tag.en, tag.ja, tag.fr, tag.reading, ...tag.search.en, ...tag.search.ja, ...tag.search.fr]) {
      const key = foldTagText(term);
      const ids = termIds.get(key) ?? new Set<WakuseiTagId>();
      ids.add(tag.id);
      termIds.set(key, ids);
    }
  }
  return (query) => {
    const terms = words(query);
    return (tags, names) => {
      const nameWords = new Set(names.flatMap(words));
      // The query must split into whole tag terms and words of the record's names, with at least one tag term.
      const covers = (from: number, tagged: boolean): boolean => {
        if (from === terms.length) return tagged;
        for (let to = terms.length; to > from; to--) {
          const ids = termIds.get(terms.slice(from, to).join(""));
          if (ids !== undefined && tags.some((id) => ids.has(id)) && covers(to, true)) return true;
        }
        return nameWords.has(terms[from]!) && covers(from + 1, tagged);
      };
      return covers(0, false);
    };
  };
}

/** Collect exact name matches first, preserving catalogue order within each group. */
export function findTagged<T>(
  records: readonly T[],
  text: string,
  tagsOf: (record: T) => readonly WakuseiTagId[],
  namesOf: (record: T) => readonly string[],
  byKind: TagMatcher,
  selection?: TagSelection,
  fold: (text: string) => string = foldTagText,
): T[] {
  const exact: T[] = [];
  const byTag: T[] = [];
  const needle = fold(text);
  for (const record of records) {
    const tags = tagsOf(record);
    if (!matchesTagSelection(tags, selection)) continue;
    const names = namesOf(record);
    if (text.trim() === "" || (needle !== "" && names.some((name) => fold(name) === needle))) exact.push(record);
    else if (byKind(tags, names)) byTag.push(record);
  }
  return [...exact, ...byTag];
}
