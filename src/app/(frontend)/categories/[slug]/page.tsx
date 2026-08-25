import config from '@payload-config';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getPayload } from 'payload';
import type { Category, Part } from '@/payload-types';
import { getDomainLabel, shouldShowDomainLabels } from '@/shared/domains';
import { DEFAULT_OG_IMAGE_PATH } from '@/shared/ogImage';

import styles from './CategoryPage.module.css';

export const dynamic = 'force-dynamic';

type CategoryPageProps = {
  params: Promise<{ slug: string }>;
};

async function getCategory(slug: string): Promise<{ category: Category; parts: Part[] }> {
  const payload = await getPayload({ config });

  const categoryResult = await payload.find({
    collection: 'categories',
    where: { slug: { equals: slug } },
    limit: 1,
  });
  const category = categoryResult.docs[0] as Category | undefined;
  if (!category) {
    notFound();
  }

  const partsResult = await payload.find({
    collection: 'parts',
    where: {
      _status: { equals: 'published' },
      domains: { in: category.domains },
      categories: { contains: category.id },
    },
    sort: 'name_el',
    limit: 200,
  });

  return { category, parts: partsResult.docs as Part[] };
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const { category } = await getCategory(slug);
  const description =
    typeof category.description_el === 'string'
      ? category.description_el
      : `Εξαρτήματα στην κατηγορία ${category.name_el}.`;

  return {
    title: category.name_el,
    description,
    alternates: { canonical: `/categories/${category.slug}` },
    openGraph: {
      title: category.name_el,
      description,
      type: 'website',
      images: [{ url: DEFAULT_OG_IMAGE_PATH }],
    },
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;
  const { category, parts } = await getCategory(slug);

  return (
    <div className={styles.page}>
      <nav aria-label="Breadcrumb" className={styles.breadcrumbs}>
        <ol>
          <li>
            <Link href="/">Αρχική</Link>
          </li>
          <li>
            <Link href="/categories">Κατηγορίες</Link>
          </li>
          <li aria-current="page">{category.name_el}</li>
        </ol>
      </nav>

      <h1 className={styles.title}>{category.name_el}</h1>
      {shouldShowDomainLabels(category.domains) && (
        <p className={styles.domains}>{category.domains.map(getDomainLabel).join(' · ')}</p>
      )}
      {typeof category.description_el === 'string' && (
        <p className={styles.lead}>{category.description_el}</p>
      )}

      {parts.length > 0 ? (
        <ul className={styles.list}>
          {parts.map((part) => (
            <li key={part.id} className={styles.item}>
              <Link href={`/parts/${part.slug}`} className={styles.link}>
                <span className={styles.name}>{part.name_el}</span>
                <span className={styles.summary}>{part.summary_el}</span>
                {part.aliases_el.length > 0 && (
                  <span className={styles.aliases}>Έτσι το λένε: {part.aliases_el.join(', ')}</span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className={styles.empty}>Ακόμα δεν υπάρχουν εξαρτήματα σε αυτή την κατηγορία.</p>
      )}
    </div>
  );
}
