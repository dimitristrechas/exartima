import config from '@payload-config';
import type { Metadata } from 'next';
import Link from 'next/link';
import { getPayload } from 'payload';
import { SearchForm } from '@/components/search/SearchForm';
import { HOME_CHIP_TERMS } from '@/shared/chips';
import {
  DOMAIN_OPTIONS,
  type Domain,
  getDomainLabel,
  isDomain,
  shouldShowDomainLabels,
} from '@/shared/domains';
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
      },
      sort: '-publishedAt',
      depth: 0,
      limit: 1000,
    }),
    payload.find({
      collection: 'categories',
      sort: 'sort_order',
      limit: 100,
    }),
  ]);

  const allParts = partsResult.docs;
  const recentParts = [...allParts]
    .sort(
      (a, b) =>
        new Date(typeof b.publishedAt === 'string' ? b.publishedAt : 0).getTime() -
        new Date(typeof a.publishedAt === 'string' ? a.publishedAt : 0).getTime(),
    )
    .slice(0, 12);

  const carCategories = categoriesResult.docs.filter(
    (category) => Array.isArray(category.domains) && category.domains.includes('car'),
  );

  const countsByDomain = new Map<Domain, number>();
  for (const part of allParts) {
    if (!Array.isArray(part.domains)) continue;
    for (const domain of part.domains) {
      if (isDomain(domain)) {
        countsByDomain.set(domain, (countsByDomain.get(domain) ?? 0) + 1);
      }
    }
  }
  const domains = DOMAIN_OPTIONS.filter((option) => (countsByDomain.get(option.value) ?? 0) > 0);

  return {
    recentParts,
    categories: carCategories,
    domains: domains.map((option) => ({
      ...option,
      count: countsByDomain.get(option.value) ?? 0,
    })),
  };
}

export default async function HomePage() {
  const { recentParts, categories, domains } = await getHomeData();

  return (
    <div className={styles.page}>
      <section className={styles.hero} aria-labelledby="hero-title">
        <h1 id="hero-title" className={styles.title}>
          Τι σου είπε ο μάστορας;
        </h1>
        <p className={styles.lead}>Γράψ’ το ή πες το όπως το άκουσες. Σου εξηγούμε απλά.</p>
        <SearchForm variant="hero" />
      </section>

      <section className={styles.section} aria-labelledby="chips-title">
        <h2 id="chips-title" className={styles.sectionTitle}>
          Ακούγονται συχνά
        </h2>
        <ul className={styles.chips}>
          {HOME_CHIP_TERMS.map((term) => (
            <li key={term}>
              <Link className={styles.chip} href={`/search?q=${encodeURIComponent(term)}`}>
                «{term}»
                <span aria-hidden="true" className={styles.chipArrow}>
                  →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.section} aria-labelledby="domains-title">
        <h2 id="domains-title" className={styles.sectionTitle}>
          Διάλεξε τομέα
        </h2>
        <ul className={styles.categoryList}>
          {domains.map((domain) => (
            <li key={domain.value} className={styles.categoryItem}>
              <Link href={`/categories?domain=${domain.value}`} className={styles.categoryLink}>
                <span className={styles.categoryName}>{domain.label}</span>
                <span className={styles.categoryDomains}>
                  {domain.count} {domain.count === 1 ? 'εξάρτημα' : 'εξαρτήματα'}
                </span>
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
                  {Array.isArray(part.domains) &&
                    shouldShowDomainLabels(part.domains.filter(isDomain)) && (
                      <span className={styles.categoryDomains}>
                        {part.domains.filter(isDomain).map(getDomainLabel).join(' · ')}
                      </span>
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
