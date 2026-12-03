import type { CollectionConfig } from 'payload';
import { DOMAIN_OPTIONS } from '../shared/domains';
import type { LexicalDoc } from '../shared/lexicalText';
import { lexicalText } from '../shared/lexicalText';

const bodyBlockSlugs = ['whatIs', 'whatItDoes', 'where', 'whenYouHear'] as const;

type BodyBlockSlug = (typeof bodyBlockSlugs)[number];

const bodyBlockLabels: Record<BodyBlockSlug, string> = {
  whatIs: 'Τι είναι',
  whatItDoes: 'Τι κάνει',
  where: 'Πού βρίσκεται',
  whenYouHear: 'Πότε το ακούς στο συνεργείο',
};

function hasLexicalContent(value: unknown): boolean {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const root = (value as Record<string, unknown>).root;
  if (typeof root !== 'object' || root === null) {
    return false;
  }
  const children = (root as Record<string, unknown>).children;
  return Array.isArray(children) && children.length > 0;
}

function isPublishing(
  data: Record<string, unknown>,
  originalDoc?: Record<string, unknown>,
): boolean {
  if (data._status !== 'published') {
    return false;
  }
  if (!originalDoc) {
    return true;
  }
  return originalDoc._status !== 'published';
}

function currentValue<T>(
  key: string,
  data: Record<string, unknown>,
  originalDoc?: Record<string, unknown>,
): T | undefined {
  if (key in data) {
    return data[key] as T;
  }
  return originalDoc?.[key] as T | undefined;
}

export function buildSearchText(data: Record<string, unknown>): string {
  const fragments: string[] = [];

  if (typeof data.name_el === 'string') {
    fragments.push(data.name_el);
  }

  if (Array.isArray(data.aliases_el)) {
    for (const alias of data.aliases_el) {
      if (typeof alias === 'string') {
        fragments.push(alias);
      }
    }
  }

  if (Array.isArray(data.keywords_el)) {
    for (const keyword of data.keywords_el) {
      if (typeof keyword === 'string') {
        fragments.push(keyword);
      }
    }
  }

  if (typeof data.summary_el === 'string') {
    fragments.push(data.summary_el);
  }

  const body = data.body as Array<{ blockType?: string; content?: LexicalDoc }> | undefined;
  if (Array.isArray(body)) {
    for (const block of body) {
      if (block.content) {
        fragments.push(lexicalText(block.content));
      }
    }
  }

  return fragments.join(' ').replace(/\s+/g, ' ').trim();
}

export const Parts: CollectionConfig = {
  slug: 'parts',
  admin: {
    useAsTitle: 'name_el',
    defaultColumns: ['name_el', 'slug', 'publishedAt', '_status'],
  },
  versions: {
    drafts: true,
  },
  fields: [
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        description: 'URL-friendly slug (ASCII), e.g. mpouzi',
      },
    },
    {
      name: 'name_el',
      type: 'text',
      required: true,
      label: 'Όνομα εξαρτήματος (Ελληνικά)',
    },
    {
      name: 'summary_el',
      type: 'textarea',
      required: true,
      maxLength: 160,
      label: 'Σύντομη περιγραφή (μέχρι 160 χαρακτήρες)',
    },
    {
      name: 'body',
      type: 'blocks',
      required: true,
      blocks: bodyBlockSlugs.map((slug) => ({
        slug,
        fields: [
          {
            name: 'content',
            type: 'richText',
            required: true,
            label: bodyBlockLabels[slug],
          },
        ],
        labels: {
          singular: bodyBlockLabels[slug],
          plural: bodyBlockLabels[slug],
        },
      })),
      label: 'Περιεχόμενο εξαρτήματος',
    },
    {
      name: 'domains',
      type: 'select',
      hasMany: true,
      options: DOMAIN_OPTIONS,
      defaultValue: ['car'],
      required: true,
      label: 'Τομείς',
    },
    {
      name: 'categories',
      type: 'relationship',
      relationTo: 'categories',
      hasMany: true,
      required: true,
      label: 'Κατηγορίες',
    },
    {
      name: 'aliases_el',
      type: 'text',
      hasMany: true,
      required: true,
      label: 'Ψευδώνυμα / όροι συνεργείου',
      admin: {
        description: 'Π.χ. μπουζί, τακάκια, δίσκος',
      },
    },
    {
      name: 'keywords_el',
      type: 'text',
      hasMany: true,
      label: 'Λέξεις-κλειδιά',
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      label: 'Εικόνα',
    },
    {
      name: 'image_alt_el',
      type: 'text',
      label: 'ALT κειμένου εικόνας (Ελληνικά)',
      admin: {
        description: 'Υποχρεωτικό αν ανεβάσεις εικόνα',
      },
    },
    {
      name: 'search_text_el',
      type: 'textarea',
      label: 'Κείμενο αναζήτησης (υπολογίζεται αυτόματα)',
      admin: {
        hidden: true,
      },
    },
    {
      name: 'relatedParts',
      type: 'relationship',
      relationTo: 'parts',
      hasMany: true,
      label: 'Σχετικά εξαρτήματα (για αποσαφήνιση όρων)',
      admin: {
        description: 'Υποχρεωτικό όταν ένα ψευδώνυμο υπάρχει και σε άλλο εξάρτημα',
      },
    },
    {
      name: 'publishedAt',
      type: 'date',
      admin: {
        position: 'sidebar',
        readOnly: true,
      },
    },
  ],
  hooks: {
    beforeChange: [
      ({ data, originalDoc }) => {
        const dataRecord = data as Record<string, unknown>;
        const originalRecord = originalDoc as Record<string, unknown> | undefined;
        const isPublishEvent = isPublishing(dataRecord, originalRecord);

        if (isPublishEvent) {
          const body = currentValue<unknown[]>('body', dataRecord, originalRecord) ?? [];
          for (const slug of bodyBlockSlugs) {
            const block = body.find((item) => (item as { blockType?: string }).blockType === slug);
            const content = (block as { content?: unknown } | undefined)?.content;
            if (!block || !hasLexicalContent(content)) {
              throw new Error(`Λείπει ή είναι κενό το πεδίο «${bodyBlockLabels[slug]}».`);
            }
          }

          const categories =
            currentValue<unknown[]>('categories', dataRecord, originalRecord) ?? [];
          if (categories.length === 0) {
            throw new Error('Πρέπει να επιλέξεις τουλάχιστον μία κατηγορία.');
          }
        }

        const image = currentValue<unknown>('image', dataRecord, originalRecord);
        const imageAlt = currentValue<string | undefined>(
          'image_alt_el',
          dataRecord,
          originalRecord,
        );
        if (image && !imageAlt) {
          throw new Error('Το πεδίο ALT εικόνας είναι υποχρεωτικό όταν ανεβάζεις εικόνα.');
        }

        // Partial updates (e.g. seed's relatedParts pass) only carry changed fields.
        dataRecord.search_text_el = buildSearchText({ ...originalRecord, ...dataRecord });

        if (isPublishEvent && !data.publishedAt) {
          data.publishedAt = new Date().toISOString();
        }

        return data;
      },
    ],
  },
};
