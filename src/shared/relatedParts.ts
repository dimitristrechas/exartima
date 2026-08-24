import { normalizeGreek } from './normalizeGreek';

type AliasContainer = {
  aliases_el?: string[] | null;
};

export function hasSharedAlias(currentAliases: string[], relatedParts: AliasContainer[]): boolean {
  const normalizedCurrent = new Set(currentAliases.map(normalizeGreek));
  for (const related of relatedParts) {
    const relatedAliases = related.aliases_el ?? [];
    for (const alias of relatedAliases) {
      if (normalizedCurrent.has(normalizeGreek(alias))) {
        return true;
      }
    }
  }
  return false;
}

export function resolveRelatedTitle(
  currentAliases: string[],
  relatedParts: AliasContainer[],
): 'Μην το μπερδέψεις με' | 'Σχετικά εξαρτήματα' {
  return hasSharedAlias(currentAliases, relatedParts)
    ? 'Μην το μπερδέψεις με'
    : 'Σχετικά εξαρτήματα';
}
