import config from '@payload-config';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getPayload } from 'payload';
import { LexicalContent } from '@/components/lexical/LexicalContent';
import { hasPartImage, PartImage } from '@/components/media/PartImage';
import { ReportForm } from '@/components/report/ReportForm';
import type { Category, Part } from '@/payload-types';
import { getDomainLabel, isDomain, shouldShowDomainLabels } from '@/shared/domains';
import { DEFAULT_OG_IMAGE_PATH } from '@/shared/ogImage';
import { buildPartSections } from '@/shared/partBlocks';
import { resolveRelatedTitle } from '@/shared/relatedParts';

import styles from './PartPage.module.css';

export const dynamic = 'force-dynamic';

type PartPageProps = {
  params: Promise<{ slug: string }>;
};

async function getPart(slug: string): Promise<{ part: Part; allCategories: Category[] }> {
  const payload = await getPayload({ config });

  const [partResult, categoriesResult] = await Promise.all([
    payload.find({
      collection: 'parts',
      where: {
        slug: { equals: slug },
        _status: { equals: 'published' },
      },
      depth: 1,
      limit: 1,
    }),
    payload.find({
      collection: 'categories',
      sort: 'sort_order',
      limit: 100,
    }),
  ]);

  const part = partResult.docs[0] as Part | undefined;
  if (!part) {
    notFound();
  }

  return { part, allCategories: categoriesResult.docs as Category[] };
}

function isPopulatedPart(related: number | Part): related is Part {
  return typeof related === 'object' && related !== null && typeof related.slug === 'string';
}

function categoryName(
  category: number | Category,
  namesById: Map<number | string, string>,
): string {
  if (typeof category === 'object' && category !== null) {
    return category.name_el;
  }
  return namesById.get(category) ?? '';
}

function categoryNamesForPart(part: Part, namesById: Map<number | string, string>): string[] {
  if (!Array.isArray(part.categories)) {
    return [];
  }
  return part.categories.map((category) => categoryName(category, namesById)).filter(Boolean);
}

function getPartImageUrl(part: Part): string | undefined {
  if (typeof part.image === 'object' && part.image !== null && typeof part.image.url === 'string') {
    return part.image.url;
  }
  return undefined;
}

export async function generateMetadata({ params }: PartPageProps): Promise<Metadata> {
  const { slug } = await params;
  const { part } = await getPart(slug);
  const imageUrl = getPartImageUrl(part);

  return {
    title: part.name_el,
    description: part.summary_el,
    alternates: { canonical: `/parts/${part.slug}` },
    openGraph: {
      title: part.name_el,
      description: part.summary_el,
      type: 'article',
      images: [{ url: imageUrl ?? DEFAULT_OG_IMAGE_PATH }],
    },
  };
}

export default async function PartPage({ params }: PartPageProps) {
  const { slug } = await params;
  const { part, allCategories } = await getPart(slug);

  const namesById = new Map<number | string, string>();
  for (const category of allCategories) {
    namesById.set(category.id, category.name_el);
  }

  const primaryCategory = Array.isArray(part.categories) ? part.categories[0] : undefined;
  const primaryCategoryName = primaryCategory
    ? categoryName(primaryCategory, namesById)
    : undefined;
  const primaryCategorySlug =
    typeof primaryCategory === 'object' && primaryCategory !== null
      ? primaryCategory.slug
      : undefined;

  const sections = buildPartSections(part.body ?? []);
  const populatedRelated = (part.relatedParts ?? []).filter(isPopulatedPart);
  const relatedTitle = resolveRelatedTitle(part.aliases_el, populatedRelated);
  const categoryNames = categoryNamesForPart(part, namesById);

  return (
    <div className={styles.page}>
      <nav aria-label="Περιήγηση" className={styles.breadcrumbs}>
        <ol>
          <li>
            <Link href="/">Αρχική</Link>
          </li>
          {primaryCategoryName && primaryCategorySlug ? (
            <li>
              <Link href={`/categories/${primaryCategorySlug}`}>{primaryCategoryName}</Link>
            </li>
          ) : null}
          <li aria-current="page">{part.name_el}</li>
        </ol>
      </nav>

      <header className={styles.header}>
        <h1 className={styles.title}>{part.name_el}</h1>
        <p className={styles.summary}>{part.summary_el}</p>
        {categoryNames.length > 0 && (
          <p className={styles.meta}>Κατηγορία: {categoryNames.join(', ')}</p>
        )}
        {Array.isArray(part.domains) && shouldShowDomainLabels(part.domains.filter(isDomain)) && (
          <p className={styles.meta}>
            Τομέας: {part.domains.filter(isDomain).map(getDomainLabel).join(' · ')}
          </p>
        )}
      </header>

      {hasPartImage(part.image) && (
        <div className={styles.media}>
          <PartImage image={part.image} imageAlt={part.image_alt_el} className={styles.image} />
        </div>
      )}

      {sections.length > 0 && (
        <div className={styles.sections}>
          {sections.map((section) => (
            <section key={section.slug} aria-labelledby={`block-${section.slug}`}>
              <h2 id={`block-${section.slug}`} className={styles.sectionTitle}>
                {section.label}
              </h2>
              <div className={styles.prose}>
                {section.contents.map((data, index) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: fixed block order within a section
                  <LexicalContent key={index} data={data} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {part.aliases_el.length > 0 && (
        <section className={styles.aliases} aria-labelledby="aliases-title">
          <h2 id="aliases-title" className={styles.sectionTitle}>
            Έτσι το λένε στο συνεργείο
          </h2>
          <ul className={styles.aliasList}>
            {part.aliases_el.map((alias) => (
              <li key={alias}>
                <Link href={`/search?q=${encodeURIComponent(alias)}`} className={styles.aliasLink}>
                  {alias}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {populatedRelated.length > 0 && (
        <section className={styles.related} aria-labelledby="related-title">
          <h2 id="related-title" className={styles.sectionTitle}>
            {relatedTitle}
          </h2>
          <ul className={styles.relatedList}>
            {populatedRelated.map((related) => {
              const relatedCategoryNames = categoryNamesForPart(related, namesById);
              return (
                <li key={related.id} className={styles.relatedItem}>
                  <Link href={`/parts/${related.slug}`} className={styles.relatedLink}>
                    <span className={styles.relatedName}>{related.name_el}</span>
                    <span className={styles.relatedSummary}>{related.summary_el}</span>
                    {relatedCategoryNames.length > 0 && (
                      <span className={styles.relatedMeta}>
                        Κατηγορία: {relatedCategoryNames.join(', ')}
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <ReportForm partSlug={part.slug} />

      <p className={styles.disclaimer}>
        Εκπαιδευτικό περιεχόμενο, δεν αντικαθιστά επίσκεψη σε συνεργείο.{' '}
        <Link href="/disclaimer">Αποποίηση ευθύνης</Link>.
      </p>
    </div>
  );
}
