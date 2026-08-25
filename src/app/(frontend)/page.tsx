import config from '@payload-config';
import type { Metadata } from 'next';
import Link from 'next/link';
import { getPayload } from 'payload';
import { SearchForm } from '@/components/search/SearchForm';
import { HOME_CHIP_TERMS } from '@/shared/chips';
import { getDomainLabel, shouldShowDomainLabels } from '@/shared/domains';
import { DEFAULT_OG_IMAGE_PATH } from '@/shared/ogImage';

import styles from './Home.module.css';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  alternates: { canonical: '/' },
  openGraph: { images: [{ url: DEFAULT_OG_IMAGE_PATH }] },
};

async function getHomeData() {
  const payload = await getPayload({ config });

  const [partsResult, categoriesResult] = await Promise.all([
    payload.find({
      collection: 'parts',
      where: {
        _status: { equals: 'published' },
        domains: { contains: 'car' },
      },
      sort: '-publishedAt',
      limit: 12,
    }),
    payload.find({
      collection: 'categories',
      where: {
        domains: { contains: 'car' },
      },
      sort: 'sort_order',
      limit: 100,
    }),
  ]);

  return {
    recentParts: partsResult.docs,
    categories: categoriesResult.docs,
  };
}

export default async function HomePage() {
  const { recentParts, categories } = await getHomeData();

  return (
    <div className={styles.page}>
      <section className={styles.hero} aria-labelledby="hero-title">
        <h1 id="hero-title" className={styles.title}>
          Μάθε τα ανταλλακτικά του αυτοκινήτου σου — και κατάλαβε τι σου λέει το συνεργείο.
        </h1>
        <SearchForm variant="hero" />
      </section>

      <section className={styles.section} aria-labelledby="chips-title">
        <h2 id="chips-title" className={styles.sectionTitle}>
          Δημοφιλή όροι συνεργείου
        </h2>
        <ul className={styles.chips}>
          {HOME_CHIP_TERMS.map((term) => (
            <li key={term}>
              <Link className={styles.chip} href={`/search?q=${encodeURIComponent(term)}`}>
                {term}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.section} aria-labelledby="recent-title">
        <h2 id="recent-title" className={styles.sectionTitle}>
          Προσφάτως προστέθηκαν
        </h2>
        {recentParts.length > 0 ? (
          <ul className={styles.cards}>
            {recentParts.map((part) => (
              <li key={part.id} className={styles.card}>
                <Link href={`/parts/${part.slug}`} className={styles.cardLink}>
                  <span className={styles.cardName}>{part.name_el}</span>
                  {typeof part.summary_el === 'string' && (
                    <span className={styles.cardSummary}>{part.summary_el}</span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className={styles.empty}>Ακόμα δεν υπάρχουν εξαρτήματα.</p>
        )}
      </section>

      <section className={styles.section} aria-labelledby="categories-title">
        <h2 id="categories-title" className={styles.sectionTitle}>
          Κατηγορίες
        </h2>
        {categories.length > 0 ? (
          <ul className={styles.categoryList}>
            {categories.map((category) => (
              <li key={category.id} className={styles.categoryItem}>
                <Link href={`/categories/${category.slug}`} className={styles.categoryLink}>
                  <span className={styles.categoryName}>{category.name_el}</span>
                  {shouldShowDomainLabels(category.domains) && (
                    <span className={styles.categoryDomains}>
                      {category.domains.map(getDomainLabel).join(' · ')}
                    </span>
                  )}
                  {typeof category.description_el === 'string' && (
                    <span className={styles.categoryDescription}>{category.description_el}</span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className={styles.empty}>Ακόμα δεν υπάρχουν κατηγορίες.</p>
        )}
      </section>
    </div>
  );
}
