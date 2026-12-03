import { normalizeGreek } from '../shared/normalizeGreek';

export type SearchTier = 'alias' | 'name' | 'summary_keyword' | 'body';

export type ClassifiableRow = {
  name_el: string;
  summary_el: string;
  aliases_el: string[] | null;
  keywords_el: string[] | null;
};

export const tierRank: Record<SearchTier, number> = {
  alias: 0,
  name: 1,
  summary_keyword: 2,
  body: 3,
};

export function hasExactAlias(aliases: string[] | null | undefined, normQuery: string): boolean {
  return (aliases ?? []).some((a) => normalizeGreek(a) === normQuery);
}

type Rankable = { tier: SearchTier; exactAlias: boolean; name: string };

export function compareRanked(a: Rankable, b: Rankable): number {
  return (
    tierRank[a.tier] - tierRank[b.tier] ||
    Number(b.exactAlias) - Number(a.exactAlias) ||
    a.name.localeCompare(b.name, 'el')
  );
}

export function classifyTier(row: ClassifiableRow, normQuery: string): SearchTier {
  const aliases = row.aliases_el ?? [];
  if (aliases.some((a) => normalizeGreek(a).includes(normQuery))) {
    return 'alias';
  }

  if (normalizeGreek(row.name_el).includes(normQuery)) {
    return 'name';
  }

  if (normalizeGreek(row.summary_el).includes(normQuery)) {
    return 'summary_keyword';
  }

  const keywords = row.keywords_el ?? [];
  if (keywords.some((k) => normalizeGreek(k).includes(normQuery))) {
    return 'summary_keyword';
  }

  return 'body';
}
