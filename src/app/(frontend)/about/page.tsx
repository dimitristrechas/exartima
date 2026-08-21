import type { Metadata } from 'next';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Σχετικά',
  description:
    'Τι είναι το Exartima: ένας ελληνικός εκπαιδευτικός οδηγός για ανταλλακτικά αυτοκινήτου.',
};

export default function AboutPage() {
  return (
    <div className="page prose">
      <h1>Σχετικά</h1>
      <p>
        Το Exartima είναι ένας ελεύθερος, ελληνικός οδηγός για ανταλλακτικά αυτοκινήτου. Στόχος του
        είναι να καταλαβαίνεις τι είναι κάθε εξάρτημα — και τι εννοεί ο μηχανικός όταν λέει
        «τακάκια» ή «μπουζί».
      </p>
      <p>
        Είναι εκπαιδευτικό project ενός ατόμου, γραμμένο απλά και φιλικά. Δεν πουλάμε τίποτα και δεν
        δίνουμε οδηγίες επισκευής — δες την <Link href="/disclaimer">αποποίηση ευθύνης</Link>.
      </p>
    </div>
  );
}
