import type { CollectionConfig } from 'payload';

export const ISSUE_TYPE_OPTIONS = [
  { label: 'Όνομα', value: 'name' },
  { label: 'Περιγραφή', value: 'description' },
  { label: 'Εικόνα', value: 'image' },
  { label: 'Κατηγορία / τομέας', value: 'category_domain' },
] as const;

export type IssueType = (typeof ISSUE_TYPE_OPTIONS)[number]['value'];

export const REPORT_STATUS_OPTIONS = [
  { label: 'Νέα', value: 'new' },
  { label: 'Ελέγχθηκε', value: 'reviewed' },
  { label: 'Διορθώθηκε', value: 'fixed' },
  { label: 'Απορρίφθηκε', value: 'dismissed' },
] as const;

export const ContentReports: CollectionConfig = {
  slug: 'content_reports',
  labels: {
    singular: 'Αναφορά περιεχομένου',
    plural: 'Αναφορές περιεχομένου',
  },
  admin: {
    useAsTitle: 'page_url',
    defaultColumns: ['part', 'issue_types', 'status', 'createdAt'],
    description:
      'Ανώνυμες αναφορές «Βρήκες λάθος;» από τις σελίδες εξαρτημάτων. Triage από τον διαχειριστή.',
  },
  access: {
    // Locked down: the public form posts to /api/reports, which uses the Local API.
    create: () => false,
    read: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  fields: [
    {
      name: 'part',
      type: 'relationship',
      relationTo: 'parts',
      required: true,
      label: 'Εξάρτημα',
    },
    {
      name: 'issue_types',
      type: 'select',
      hasMany: true,
      required: true,
      options: [...ISSUE_TYPE_OPTIONS],
      label: 'Τύποι προβλήματος',
    },
    {
      name: 'message',
      type: 'textarea',
      label: 'Μήνυμα αναφοράς',
      admin: {
        description: 'Προαιρετικό σχόλιο του αναγνώστη (έως 2000 χαρακτήρες).',
      },
    },
    {
      name: 'page_url',
      type: 'text',
      label: 'URL σελίδας',
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'new',
      options: [...REPORT_STATUS_OPTIONS],
      label: 'Κατάσταση',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'admin_notes',
      type: 'textarea',
      label: 'Σημειώσεις διαχειριστή',
    },
    {
      name: 'reporter_ip_hash',
      type: 'text',
      label: 'Hash IP αναφέροντος (HMAC-SHA256)',
      admin: {
        readOnly: true,
        description: 'Μόνο για περιορισμό κατάχρησης. Δεν αποθηκεύεται η ίδια η IP.',
      },
    },
  ],
};
