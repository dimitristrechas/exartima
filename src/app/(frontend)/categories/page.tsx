import config from '@payload-config';
import type { Metadata } from 'next';
import Link from 'next/link';
import { getPayload } from 'payload';
import type { Category } from '@/payload-types';
import { getDomainLabel, shouldShowDomainLabels } from '@/shared/domains';
import { DEFAULT_OG_IMAGE_PATH } from '@/shared/ogImage';

import styles from './CategoriesPage.module.css';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Κατηγορίες',
  description: 'Περιήγηση σε κατηγορίες ανταλλακτικών αυτοκινήτου.',
  alternates: { canonical: '/categories' },
  openGraph: { images: [{ url: DEFAULT_OG_IMAGE_PATH }] },
};

async function getCategories(): Promise<Category[]> {
  const payload = await getPayload({ config });
  const result = await payload.find({
    collection: 'categories',
    where: {
      domains: { contains: 'car' },
    },
    sort: 'sort_order',
    limit: 100,
  });
  return result.docs as Category[];
}

export default async function CategoriesPage() {
  const categories = await getCategories();

  return (
    <div className={styles.page}>
      <nav aria-label="Breadcrumb" className={styles.breadcrumbs}>
        <ol>
          <li>
            <Link href="/">Αρχική</Link>
          </li>
          <li aria-current="page">Κατηγορίες</li>
        </ol>
      </nav>

      <h1 className={styles.title}>Κατηγορίες ανταλλακτικών</h1>

      {categories.length > 0 ? (
        <ul className={styles.list}>
          {categories.map((category) => (
            <li key={category.id} className={styles.item}>
              <Link href={`/categories/${category.slug}`} className={styles.link}>
                <span className={styles.name}>{category.name_el}</span>
                {shouldShowDomainLabels(category.domains) && (
                  <span className={styles.domains}>
                    {category.domains.map(getDomainLabel).join(' · ')}
                  </span>
                )}
                {typeof category.description_el === 'string' && (
                  <span className={styles.description}>{category.description_el}</span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className={styles.empty}>Ακόμα δεν υπάρχουν κατηγορίες.</p>
      )}
    </div>
  );
}
