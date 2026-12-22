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
  const tagWords = new Map<WakuseiTagId, ReadonlySet<string>>();
  for (const tag of vocabulary) {
    const terms = [tag.id, tag.en, tag.ja, tag.fr, tag.reading, ...tag.search.en, ...tag.search.ja, ...tag.search.fr];
    tagWords.set(tag.id, new Set(terms.flatMap(words)));
    for (const term of terms) {
      const key = foldTagText(term);
      const ids = termIds.get(key) ?? new Set<WakuseiTagId>();
      ids.add(tag.id);
      termIds.set(key, ids);
    }
  }
  return (query) => {
    const ids = termIds.get(foldTagText(query));
    if (ids !== undefined) return (tags) => tags.some((id) => ids.has(id));
    const terms = words(query);
    if (terms.length < 2) return () => false;
    return (tags, names) => {
      const matches = terms.map((term) => tags.some((id) => tagWords.get(id)?.has(term)));
      if (!matches.some(Boolean)) return false;
      const nameWords = new Set(names.flatMap(words));
      return terms.every((term, index) => matches[index] || nameWords.has(term));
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
