import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getPayload } from 'payload';
import config from '../src/payload.config';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const seedDir = path.resolve(__dirname, '..', 'seed');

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

const categoriesSeed: CategorySeed[] = JSON.parse(
  fs.readFileSync(path.join(seedDir, 'categories.json'), 'utf8'),
);
const partsSeed: PartSeed[] = JSON.parse(fs.readFileSync(path.join(seedDir, 'parts.json'), 'utf8'));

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

async function seed() {
  const payload = (await getPayload({ config })) as unknown as Record<string, any>;

  try {
    const categoryIdBySlug = new Map<string, number | string>();

    for (const seedCategory of categoriesSeed) {
      const existing = await payload.find({
        collection: 'categories',
        where: { slug: { equals: seedCategory.slug } },
        limit: 1,
        pagination: false,
      });

      const categoryData: Record<string, unknown> = { ...seedCategory };
      let doc: { id: number | string };
      if (existing.docs[0]) {
        doc = (await payload.update({
          collection: 'categories',
          id: existing.docs[0].id,
          data: categoryData,
        })) as { id: number | string };
      } else {
        doc = (await payload.create({
          collection: 'categories',
          data: categoryData,
        })) as { id: number | string };
      }
      categoryIdBySlug.set(seedCategory.slug, doc.id);
    }

    const partIdBySlug = new Map<string, number | string>();

    for (const seedPart of partsSeed) {
      const existing = await payload.find({
        collection: 'parts',
        where: { slug: { equals: seedPart.slug } },
        limit: 1,
        pagination: false,
      });

      const isDraft = seedPart.status === 'draft';
      const partData: Record<string, unknown> = {
        slug: seedPart.slug,
        name_el: seedPart.name_el,
        summary_el: seedPart.summary_el,
        domains: seedPart.domains,
        categories: seedPart.categorySlugs
          .map((slug) => categoryIdBySlug.get(slug))
          .filter((id): id is number | string => id !== undefined),
        aliases_el: seedPart.aliases_el,
        keywords_el: seedPart.keywords_el ?? [],
        body: buildBody(seedPart.body),
        _status: isDraft ? 'draft' : 'published',
      };

      let doc: { id: number | string };
      if (existing.docs[0]) {
        doc = (await payload.update({
          collection: 'parts',
          id: existing.docs[0].id,
          data: partData,
        })) as { id: number | string };
      } else {
        doc = (await payload.create({
          collection: 'parts',
          data: partData,
        })) as { id: number | string };
      }
      partIdBySlug.set(seedPart.slug, doc.id);
    }

    for (const seedPart of partsSeed) {
      const id = partIdBySlug.get(seedPart.slug);
      if (!id) continue;

      const relatedIds = seedPart.relatedPartSlugs
        .map((slug) => partIdBySlug.get(slug))
        .filter((relId): relId is number | string => relId !== undefined);

      const relatedData: Record<string, unknown> = {
        relatedParts: relatedIds,
      };
      if (seedPart.status !== 'draft') {
        relatedData._status = 'published';
      }
      await payload.update({ collection: 'parts', id, data: relatedData });
    }

    console.log(`Seeded ${categoriesSeed.length} categories and ${partsSeed.length} parts.`);
  } finally {
    await payload.db?.destroy();
  }
}

seed()
  .then(() => {
    process.exit(0);
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
