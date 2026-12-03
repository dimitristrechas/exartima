import type { Metadata } from 'next';
import Link from 'next/link';

import { DEFAULT_OG_IMAGE_PATH } from '@/shared/ogImage';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Σχετικά',
  description:
    'Τι είναι το exartima.app: ένας ελληνικός εκπαιδευτικός οδηγός για ανταλλακτικά αυτοκινήτου.',
  alternates: { canonical: '/about' },
  openGraph: { images: [{ url: DEFAULT_OG_IMAGE_PATH }] },
};

export default function AboutPage() {
  return (
    <div className="page prose">
      <h1>Σχετικά</h1>
      <p>
        Το exartima.app είναι ένας ελεύθερος, ελληνικός οδηγός για ανταλλακτικά αυτοκινήτου. Στόχος
        του είναι να καταλαβαίνεις τι είναι κάθε εξάρτημα και τι εννοεί ο μηχανικός όταν λέει
        «τακάκια» ή «μπουζί».
      </p>
      <p>
        Είναι εκπαιδευτικό project ενός ατόμου, γραμμένο απλά και φιλικά. Δεν πουλάμε τίποτα και δεν
        δίνουμε οδηγίες επισκευής. Δες την <Link href="/disclaimer">αποποίηση ευθύνης</Link>.
      </p>
    </div>
  );
}
