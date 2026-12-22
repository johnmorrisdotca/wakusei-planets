import { TAGS, type WakuseiTagId } from "./tags.ts";

export type TagSelection = WakuseiTagId | readonly WakuseiTagId[];

export function matchesTagSelection(tags: readonly WakuseiTagId[], selection?: TagSelection): boolean {
  if (selection === undefined) return true;
  return typeof selection === "string" ? tags.includes(selection) : selection.some((id) => tags.includes(id));
}

function words(text: string): string[] {
  return text.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").normalize("NFC").toLowerCase().replace(/œ/g, "oe").match(/[\p{L}\p{N}]+/gu) ?? [];
}

export const foldTagText = (text: string): string => words(text).join("");

const TAG_SEARCH_TERMS = new Map(TAGS.map((tag) => [
  tag.id,
  [tag.id, tag.en, tag.ja, tag.fr, tag.reading, ...tag.search.en, ...tag.search.ja, ...tag.search.fr],
]));
const termIds = new Map<string, WakuseiTagId[]>();
const tagWords = new Map<WakuseiTagId, ReadonlySet<string>>();
for (const [id, terms] of TAG_SEARCH_TERMS) {
  tagWords.set(id, new Set(terms.flatMap(words)));
  for (const term of terms) {
    const key = foldTagText(term);
    const ids = termIds.get(key) ?? [];
    if (!ids.includes(id)) ids.push(id);
    termIds.set(key, ids);
  }
}

export function tagMatcher(query: string): (tags: readonly WakuseiTagId[], names: readonly string[]) => boolean {
  const ids = termIds.get(foldTagText(query));
  if (ids !== undefined) return (tags) => tags.some((id) => ids.includes(id));
  const terms = words(query);
  if (terms.length < 2) return () => false;
  return (tags, names) => {
    const matches = terms.map((term) => tags.some((id) => tagWords.get(id)?.has(term)));
    if (!matches.some(Boolean)) return false;
    const nameWords = new Set(names.flatMap(words));
    return terms.every((term, index) => matches[index] || nameWords.has(term));
  };
}

/** Collect exact name matches first, preserving catalogue order within each group. */
export function findTagged<T>(
  records: readonly T[],
  text: string,
  tagsOf: (record: T) => readonly WakuseiTagId[],
  namesOf: (record: T) => readonly string[],
  selection?: TagSelection,
  fold: (text: string) => string = foldTagText,
): T[] {
  const exact: T[] = [];
  const byTag: T[] = [];
  const needle = fold(text);
  const byKind = tagMatcher(text);
  for (const record of records) {
    const tags = tagsOf(record);
    if (!matchesTagSelection(tags, selection)) continue;
    const names = namesOf(record);
    if (text.trim() === "" || (needle !== "" && names.some((name) => fold(name) === needle))) exact.push(record);
    else if (byKind(tags, names)) byTag.push(record);
  }
  return [...exact, ...byTag];
}
