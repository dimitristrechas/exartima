import config from '@payload-config';
import type { Metadata } from 'next';
import Link from 'next/link';
import { getPayload } from 'payload';
import type { Category } from '@/payload-types';
import {
  DOMAIN_OPTIONS,
  type Domain,
  getDomainLabel,
  isDomain,
  shouldShowDomainLabels,
} from '@/shared/domains';
import { DEFAULT_OG_IMAGE_PATH } from '@/shared/ogImage';

import styles from './CategoriesPage.module.css';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Κατηγορίες',
  description: 'Περιήγηση σε κατηγορίες ανταλλακτικών και εργαλείων ανά τομέα.',
  alternates: { canonical: '/categories' },
  openGraph: { images: [{ url: DEFAULT_OG_IMAGE_PATH }] },
};

async function getCategories(): Promise<Category[]> {
  const payload = await getPayload({ config });
  const result = await payload.find({
    collection: 'categories',
    sort: 'sort_order',
    limit: 100,
  });
  return result.docs as Category[];
}

type CategoriesPageProps = {
  searchParams: Promise<{ domain?: string }>;
};

function activeDomain(value: unknown): Domain | undefined {
  return isDomain(value) ? value : undefined;
}

function primaryDomain(category: Category): Domain {
  const domains = Array.isArray(category.domains) ? category.domains.filter(isDomain) : [];
  return domains[0] ?? 'car';
}

function CategoryList({ categories }: { categories: Category[] }) {
  if (categories.length === 0) {
    return <p className={styles.empty}>Ακόμα δεν υπάρχουν κατηγορίες.</p>;
  }
  return (
    <ul className={styles.list}>
      {categories.map((category) => (
        <li key={category.id} className={styles.item}>
          <Link href={`/categories/${category.slug}`} className={styles.link}>
            <span className={styles.name}>{category.name_el}</span>
            {shouldShowDomainLabels(
              Array.isArray(category.domains) ? category.domains.filter(isDomain) : [],
            ) && (
              <span className={styles.domains}>
                {category.domains.filter(isDomain).map(getDomainLabel).join(' · ')}
              </span>
            )}
            {typeof category.description_el === 'string' && (
              <span className={styles.description}>{category.description_el}</span>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default async function CategoriesPage({ searchParams }: CategoriesPageProps) {
  const params = await searchParams;
  const domain = activeDomain(params.domain);
  const categories = await getCategories();

  const visible = domain
    ? categories.filter(
        (category) => Array.isArray(category.domains) && category.domains.includes(domain),
      )
    : categories;

  const grouped = new Map<Domain, Category[]>();
  for (const category of visible) {
    const key = primaryDomain(category);
    const list = grouped.get(key) ?? [];
    list.push(category);
    grouped.set(key, list);
  }
  const groupOrder = DOMAIN_OPTIONS.map((option) => option.value).filter((value) =>
    grouped.has(value),
  );

  return (
    <div className={styles.page}>
      <nav aria-label="Περιήγηση" className={styles.breadcrumbs}>
        <ol>
          <li>
            <Link href="/">Αρχική</Link>
          </li>
          <li aria-current="page">Κατηγορίες</li>
        </ol>
      </nav>

      <h1 className={styles.title}>
        {domain ? `Κατηγορίες: ${getDomainLabel(domain)}` : 'Κατηγορίες'}
      </h1>

      <nav aria-label="Τομείς" className={styles.domainNav}>
        <ul className={styles.domainTabs}>
          <li>
            <Link
              href="/categories"
              aria-current={domain === undefined ? 'page' : undefined}
              className={styles.domainLink}
            >
              Όλοι
            </Link>
          </li>
          {DOMAIN_OPTIONS.map((option) => (
            <li key={option.value}>
              <Link
                href={`/categories?domain=${option.value}`}
                aria-current={domain === option.value ? 'page' : undefined}
                className={styles.domainLink}
              >
                {option.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {domain ? (
        <CategoryList categories={visible} />
      ) : (
        groupOrder.map((group) => (
          <section key={group} aria-labelledby={`domain-${group}`}>
            <h2 id={`domain-${group}`} className={styles.groupTitle}>
              {getDomainLabel(group)}
            </h2>
            <CategoryList categories={grouped.get(group) ?? []} />
          </section>
        ))
      )}
    </div>
  );
}
