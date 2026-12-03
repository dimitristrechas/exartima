import type { CollectionConfig } from 'payload';

// Ledger of seed/ slugs already imported, so boot seeding never re-creates deleted docs.
export const SeedImports: CollectionConfig = {
  slug: 'seed_imports',
  admin: {
    hidden: true,
  },
  access: {
    read: ({ req }) => Boolean(req.user),
    create: () => false,
    update: () => false,
    delete: ({ req }) => Boolean(req.user),
  },
  fields: [
    {
      name: 'key',
      type: 'text',
      required: true,
      unique: true,
      index: true,
    },
  ],
};
