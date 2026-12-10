import { normalizeGreek } from './normalizeGreek';

type AliasContainer = {
  aliases_el?: string[] | null;
};

export const CONFUSABLE_TITLE = 'Μην το μπερδέψεις με';
export const RELATED_TITLE = 'Σχετικά εξαρτήματα';

// Head term = first word of an alias: «τρόμπα βενζίνης» and «τρόμπα φρένων» share «τρόμπα».
function headTerms(aliases: string[] | null | undefined): Set<string> {
  const heads = new Set<string>();
  for (const alias of aliases ?? []) {
    const head = normalizeGreek(alias).split(' ')[0];
    if (head) heads.add(head);
  }
  return heads;
}

export function partitionRelated<T extends AliasContainer>(
  currentAliases: string[],
  relatedParts: T[],
): { confusable: T[]; related: T[] } {
  const currentHeads = headTerms(currentAliases);
  const confusable: T[] = [];
  const related: T[] = [];
  for (const part of relatedParts) {
    const sharesHead = [...headTerms(part.aliases_el)].some((head) => currentHeads.has(head));
    (sharesHead ? confusable : related).push(part);
  }
  return { confusable, related };
}
