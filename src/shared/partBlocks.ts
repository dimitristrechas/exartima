export const BODY_BLOCK_ORDER = ['whatIs', 'whatItDoes', 'where', 'whenYouHear'] as const;

export type BodyBlockSlug = (typeof BODY_BLOCK_ORDER)[number];

export const PART_SECTIONS = [
  { slug: 'overview', label: 'Τι είναι και τι κάνει', blocks: ['whatIs', 'whatItDoes'] },
  { slug: 'where', label: 'Πού βρίσκεται', blocks: ['where'] },
  { slug: 'whenYouHear', label: 'Πότε το ακούς στο συνεργείο', blocks: ['whenYouHear'] },
] as const satisfies readonly { slug: string; label: string; blocks: readonly BodyBlockSlug[] }[];

type BodyBlockLike = {
  blockType?: string;
  content?: Record<string, unknown> | null;
};

export type PartSection = {
  slug: (typeof PART_SECTIONS)[number]['slug'];
  label: string;
  contents: Record<string, unknown>[];
};

export function buildPartSections(body: BodyBlockLike[]): PartSection[] {
  const contentByType = new Map<string, Record<string, unknown>>();
  for (const block of body) {
    if (block.blockType && block.content) {
      contentByType.set(block.blockType, block.content);
    }
  }

  return PART_SECTIONS.flatMap(({ slug, label, blocks }) => {
    const contents = blocks
      .map((type: BodyBlockSlug) => contentByType.get(type))
      .filter((content) => content !== undefined);
    return contents.length > 0 ? [{ slug, label, contents }] : [];
  });
}
