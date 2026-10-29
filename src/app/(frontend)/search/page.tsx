import type { Metadata } from 'next';
import Link from 'next/link';
import { SearchForm } from '@/components/search/SearchForm';
import { searchParts } from '@/search/search';
import { HOME_CHIP_TERMS } from '@/shared/chips';
import { getDomainLabel, shouldShowDomainLabels } from '@/shared/domains';

import styles from './SearchPage.module.css';

export const dynamic = 'force-dynamic';

type SearchPageProps = {
  searchParams: Promise<{ q?: string }>;
};

export async function generateMetadata({ searchParams }: SearchPageProps): Promise<Metadata> {
  const params = await searchParams;
  const query = typeof params.q === 'string' ? params.q.trim() : '';
  return {
    title: query ? `Αναζήτηση: ${query}` : 'Αναζήτηση',
    robots: { index: false, follow: false },
  };
}

function resultCountText(total: number): string {
  if (total === 0) {
    return 'Κανένα αποτέλεσμα';
  }
  if (total === 1) {
    return 'Βρέθηκε 1 αποτέλεσμα';
  }
  return `Βρέθηκαν ${total} αποτελέσματα`;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const query = typeof params.q === 'string' ? params.q.trim() : '';
  const hasQuery = query.length > 0;

  const { direct, related } = hasQuery ? await searchParts(query) : { direct: [], related: [] };
  const total = direct.length + related.length;

  const popularChips = (
    <ul className={styles.chips}>
      {HOME_CHIP_TERMS.map((term) => (
        <li key={term}>
          <Link className={styles.chip} href={`/search?q=${encodeURIComponent(term)}`}>
            {term}
          </Link>
        </li>
      ))}
    </ul>
  );

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Αναζήτηση</h1>

      <SearchForm defaultValue={query} variant="inline" />

      {hasQuery && (
        <p className={styles.count} aria-live="polite" aria-atomic="true">
          {resultCountText(total)}
        </p>
      )}

      {!hasQuery && (
        <div className={styles.empty}>
          <p className={styles.hint}>
            Γράψε έναν όρο που άκουσες στο συνεργείο — π.χ. «μπουζί» ή «δίσκος».
          </p>
          <h2 className={styles.chipsTitle}>Δημοφιλή όροι συνεργείου</h2>
          {popularChips}
        </div>
      )}

      {hasQuery && total === 0 && (
        <div className={styles.empty}>
          <p>Δεν το βρήκαμε — δοκίμασε άλλη λέξη.</p>
          <h2 className={styles.chipsTitle}>Δημοφιλή όροι συνεργείου</h2>
          {popularChips}
        </div>
      )}

      {direct.length > 0 && (
        <section className={styles.group} aria-labelledby="direct-title">
          <h2 id="direct-title" className={styles.groupTitle}>
            Άμεση αντιστοίχιση όρου
          </h2>
          <ul className={styles.results}>
            {direct.map((result) => (
              <li key={result.id} className={styles.result}>
                <Link href={`/parts/${result.slug}`} className={styles.resultLink}>
                  {result.name}
                </Link>
                <p className={styles.resultSummary}>{result.summary}</p>
                {result.categoryNames.length > 0 && (
                  <p className={styles.resultMeta}>Κατηγορία: {result.categoryNames.join(', ')}</p>
                )}
                {shouldShowDomainLabels(result.domains) && (
                  <p className={styles.resultMeta}>
                    Τομέας: {result.domains.map(getDomainLabel).join(' · ')}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {related.length > 0 && (
        <section className={styles.group} aria-labelledby="related-title">
          <h2 id="related-title" className={styles.groupTitle}>
            Σχετικά εξαρτήματα
          </h2>
          <ul className={styles.results}>
            {related.map((result) => (
              <li key={result.id} className={styles.result}>
                <Link href={`/parts/${result.slug}`} className={styles.resultLink}>
                  {result.name}
                </Link>
                <p className={styles.resultSummary}>{result.summary}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
