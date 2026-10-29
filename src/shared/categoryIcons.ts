export const CATEGORY_ICON_SLUGS = [
  'frena',
  'anaptixi',
  'symplektis',
  'yalokatharistires',
  'anarsi',
  'kinitiras',
  'ilektrika',
  'exatmisi',
  'metadosi',
  'klimatismos',
  'esoteriko',
  'karossi',
  'timoni',
  'moto-kinitiras',
  'moto-metadosi',
  'moto-anartisi-frena',
  'moto-perifereiaka',
  'ergaleia-cheiros',
  'anypsosi-trochou',
  'metrisi-revma-fos',
  'domika-ylika',
  'sidero-kaloupia',
  'ergaleia-oikodomis',
  'ergaleia-chorafiou',
  'michanimata-chorafiou',
  'kalliergeia-sygkomidi',
] as const;

export type CategoryIconSlug = (typeof CATEGORY_ICON_SLUGS)[number];

export function hasCategoryIcon(slug: string): slug is CategoryIconSlug {
  return (CATEGORY_ICON_SLUGS as readonly string[]).includes(slug);
}
