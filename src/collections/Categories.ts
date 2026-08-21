import type { CollectionConfig } from 'payload';
import { DOMAIN_OPTIONS } from '../shared/domains';

export const Categories: CollectionConfig = {
  slug: 'categories',
  admin: {
    useAsTitle: 'name_el',
    defaultColumns: ['name_el', 'slug', 'sort_order'],
  },
  fields: [
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        description: 'URL-friendly slug (ASCII), e.g. frena',
      },
    },
    {
      name: 'name_el',
      type: 'text',
      required: true,
      label: 'Όνομα (Ελληνικά)',
    },
    {
      name: 'description_el',
      type: 'textarea',
      label: 'Περιγραφή (Ελληνικά)',
    },
    {
      name: 'sort_order',
      type: 'number',
      label: 'Σειρά εμφάνισης',
      defaultValue: 0,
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
  ],
};
