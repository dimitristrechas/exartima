import type { Payload } from 'payload';

import categoriesJson from '../../seed/categories.json';
import partsJson from '../../seed/parts.json';

type CategorySeed = {
  slug: string;
  name_el: string;
  description_el?: string;
  sort_order?: number;
  domains: string[];
};

type PartSeed = {
  slug: string;
  name_el: string;
  summary_el: string;
  domains: string[];
  categorySlugs: string[];
  aliases_el: string[];
  keywords_el?: string[];
  relatedPartSlugs: string[];
  status?: 'draft' | 'published';
  body: Record<string, string>;
};

type Id = number | string;

export type SeedResult = { created: number; updated: number; skipped: number };

const categoriesSeed = categoriesJson as CategorySeed[];
const partsSeed = partsJson as PartSeed[];

const BODY_BLOCK_KEYS = ['whatIs', 'whatItDoes', 'where', 'whenYouHear'] as const;

function lexicalParagraph(text: string) {
  return {
    root: {
      type: 'root',
      children: [
        {
          type: 'paragraph',
          children: [{ type: 'text', text, version: 1 }],
          version: 1,
        },
      ],
      direction: null,
      format: '',
      indent: 0,
      version: 1,
    },
  };
}

function buildBody(body: Record<string, string>) {
  return BODY_BLOCK_KEYS.map((key) => ({
    blockType: key,
    content: lexicalParagraph(body[key] ?? ''),
  }));
}

/**
 * Default: import each seed slug once. Slugs already recorded in `seed_imports` are never
 * touched again (admin edits and deletions stick); slugs already in the DB are adopted as-is.
 * overwrite: rewrite every seed doc from `seed/` (local resets, deliberate repairs).
 */
export async function runSeed(
  payloadInstance: Payload,
  { overwrite = false }: { overwrite?: boolean } = {},
): Promise<SeedResult> {
  // biome-ignore lint/suspicious/noExplicitAny: Local API generics don't cover dynamic seed data.
  const payload = payloadInstance as unknown as Record<string, any>;
  const result: SeedResult = { created: 0, updated: 0, skipped: 0 };

  const importedDocs = await payload.find({
    collection: 'seed_imports',
    limit: 0,
    pagination: false,
  });
  const imported = new Set<string>(importedDocs.docs.map((doc: { key: string }) => doc.key));

  async function markImported(key: string) {
    if (imported.has(key)) return;
    await payload.create({ collection: 'seed_imports', data: { key } });
    imported.add(key);
  }

  async function findIdBySlug(collection: string, slug: string): Promise<Id | undefined> {
    const existing = await payload.find({
      collection,
      where: { slug: { equals: slug } },
      limit: 1,
      pagination: false,
    });
    return existing.docs[0]?.id ?? undefined;
  }

  async function upsert(
    collection: string,
    key: string,
    slug: string,
    data: Record<string, unknown>,
  ): Promise<{ id?: Id; written: boolean }> {
    const existingId = await findIdBySlug(collection, slug);

    if (!overwrite && (imported.has(key) || existingId !== undefined)) {
      await markImported(key);
      result.skipped++;
      return { id: existingId, written: false };
    }

    let id: Id;
    if (existingId !== undefined) {
      id = (await payload.update({ collection, id: existingId, data })).id;
      result.updated++;
    } else {
      id = (await payload.create({ collection, data })).id;
      result.created++;
    }
    await markImported(key);
    return { id, written: true };
  }

  const categoryIdBySlug = new Map<string, Id>();
  for (const seedCategory of categoriesSeed) {
    const { id } = await upsert('categories', `category:${seedCategory.slug}`, seedCategory.slug, {
      ...seedCategory,
    });
    if (id !== undefined) categoryIdBySlug.set(seedCategory.slug, id);
  }

  const partIdBySlug = new Map<string, Id>();
  const writtenSlugs = new Set<string>();
  for (const seedPart of partsSeed) {
    const { id, written } = await upsert('parts', `part:${seedPart.slug}`, seedPart.slug, {
      slug: seedPart.slug,
      name_el: seedPart.name_el,
      summary_el: seedPart.summary_el,
      domains: seedPart.domains,
      categories: seedPart.categorySlugs
        .map((slug) => categoryIdBySlug.get(slug))
        .filter((catId): catId is Id => catId !== undefined),
      aliases_el: seedPart.aliases_el,
      keywords_el: seedPart.keywords_el ?? [],
      body: buildBody(seedPart.body),
      _status: seedPart.status === 'draft' ? 'draft' : 'published',
    });
    if (id !== undefined) partIdBySlug.set(seedPart.slug, id);
    if (written) writtenSlugs.add(seedPart.slug);
  }

  for (const seedPart of partsSeed) {
    const id = partIdBySlug.get(seedPart.slug);
    if (!writtenSlugs.has(seedPart.slug) || id === undefined) continue;

    const relatedData: Record<string, unknown> = {
      relatedParts: seedPart.relatedPartSlugs
        .map((slug) => partIdBySlug.get(slug))
        .filter((relId): relId is Id => relId !== undefined),
    };
    if (seedPart.status !== 'draft') {
      relatedData._status = 'published';
    }
    await payload.update({ collection: 'parts', id, data: relatedData });
  }

  return result;
}
