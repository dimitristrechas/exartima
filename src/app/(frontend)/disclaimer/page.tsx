import type { Metadata } from 'next';

import { DEFAULT_OG_IMAGE_PATH } from '@/shared/ogImage';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Αποποίηση ευθύνης',
  description:
    'Η αποποίηση ευθύνης του exartima.app: εκπαιδευτικό περιεχόμενο, όχι επαγγελματική συμβουλή.',
  alternates: { canonical: '/disclaimer' },
  openGraph: { images: [{ url: DEFAULT_OG_IMAGE_PATH }] },
};

export default function DisclaimerPage() {
  return (
    <div className="page prose">
      <h1>Αποποίηση ευθύνης</h1>
      <p>
        Το exartima.app παρέχει <strong>εκπαιδευτικό και ενημερωτικό περιεχόμενο</strong> σχετικά με
        εξαρτήματα και όρους που ακούγονται σε συνεργεία. <strong>Δεν</strong> αποτελεί
        επαγγελματική συμβουλή για επισκευή, διάγνωση, ασφάλεια ή αγορά ανταλλακτικών.
      </p>
      <p>
        Το περιεχόμενο <strong>δεν αντικαθιστά</strong> τεχνικό ή τον κατασκευαστή του οχήματός σου.
        Δεν εγγυόμαστε ότι οι πληροφορίες είναι πλήρεις, ενημερωμένες ή σωστές για κάθε όχημα.
      </p>
      <p>
        <strong>Δεν φέρουμε ευθύνη</strong> για ζημία, κόστος ή αποτέλεσμα ασφάλειας από τη χρήση
        αυτής της ιστοσελίδας. Για επισκευές ή αγορές, <strong>ρώτα έναν επαγγελματία</strong>.
      </p>
      <h2>Φωνητική αναζήτηση</h2>
      <p>
        Αν χρησιμοποιείς το μικρόφωνο, η φωνή επεξεργάζεται από τον browser ή τη συσκευή σου:{' '}
        <strong>δεν αποθηκεύουμε</strong> ηχητικό. Το μικρόφωνο γεμίζει μόνο το πεδίο αναζήτησης.
      </p>
      <p>Χρησιμοποιώντας το exartima.app, αποδέχεσαι αυτή την αποποίηση.</p>
    </div>
  );
}
