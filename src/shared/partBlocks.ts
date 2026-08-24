export const BODY_BLOCK_ORDER = ['whatIs', 'whatItDoes', 'where', 'whenYouHear'] as const;

export type BodyBlockSlug = (typeof BODY_BLOCK_ORDER)[number];

export const BODY_BLOCK_LABELS: Record<BodyBlockSlug, string> = {
  whatIs: 'Τι είναι',
  whatItDoes: 'Τι κάνει',
  where: 'Πού βρίσκεται',
  whenYouHear: 'Πότε το ακούς στο συνεργείο',
};

type BodyBlockLike = {
  blockType?: string;
  content?: Record<string, unknown> | null;
};

export type OrderedBlock = {
  slug: BodyBlockSlug;
  label: string;
  content: Record<string, unknown>;
};

export function orderBodyBlocks(body: BodyBlockLike[]): OrderedBlock[] {
  const byType = new Map<string, BodyBlockLike>();
  for (const block of body) {
    if (block.blockType) {
      byType.set(block.blockType, block);
    }
  }

  const ordered: OrderedBlock[] = [];
  for (const slug of BODY_BLOCK_ORDER) {
    const block = byType.get(slug);
    if (block?.content) {
      ordered.push({ slug, label: BODY_BLOCK_LABELS[slug], content: block.content });
    }
  }
  return ordered;
}
