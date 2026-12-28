export function wordPatterns(search: string | undefined): string[] {
  return wordsOf(search ?? "").map((word) => `%${escapeLikeWildcards(word)}%`);
}

export function nameMatchesEveryPattern(patternsParam: string): string {
  return `unaccent(name) ilike all (select unaccent(pattern) from unnest(${patternsParam}::text[]) as pattern)`;
}

function wordsOf(text: string): string[] {
  return text.split(/\s+/).filter((word) => word !== "");
}

function escapeLikeWildcards(term: string): string {
  return term.replace(/[\\%_]/g, "\\$&");
}
