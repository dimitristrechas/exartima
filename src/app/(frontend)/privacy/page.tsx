import type { Metadata } from 'next';

import { ConsentSettingsButton } from '@/components/consent/ConsentSettingsButton';
import { DEFAULT_OG_IMAGE_PATH } from '@/shared/ogImage';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Πολιτική απορρήτου',
  description:
    'Τι συλλέγουμε, τι δεν συλλέγουμε και πώς ελέγχεις τις ρυθμίσεις απορρήτου στο Exartima.',
  alternates: { canonical: '/privacy' },
  openGraph: { images: [{ url: DEFAULT_OG_IMAGE_PATH }] },
};

export default function PrivacyPage() {
  return (
    <div className="page prose">
      <h1>Πολιτική απορρήτου</h1>
      <p>
        Αυτή η σελίδα εξηγεί απλά τι δεδομένα χρησιμοποιεί το Exartima — και τι μπορείς να ελέγξεις
        εσύ.
      </p>

      <h2>Τι συλλέγουμε</h2>
      <ul>
        <li>
          <strong>Αναλυτικά στοιχεία (PostHog, ΕΕ)</strong> — μόνο αν τα αποδεχτείς. Συλλέγουμε
          συγκεκριμένα γεγονότα (π.χ. όρος αναζήτησης σε απλοποιημένη μορφή, προβολή σελίδας) για να
          βελτιώνουμε το περιεχόμενο. Χωρίς αυτόματη καταγραφή συνεδρίας ή replay.
        </li>
        <li>
          <strong>Τεχνικά σφάλματα (Sentry)</strong> — χρησιμοποιούμε το Sentry για να βλέπουμε
          σφάλματα του site. Αυτό είναι λειτουργική παρακολούθηση, όχι αναλυτικά στοιχεία, και δεν
          εξαρτάται από την αποδοχή σου.
        </li>
      </ul>

      <h2>Τι δεν συλλέγουμε</h2>
      <ul>
        <li>Λογαριασμούς χρήστη — το site δεν έχει σύνδεση για το κοινό.</li>
        <li>Ηχητικό από την φωνητική αναζήτηση — ο ήχος μένει στον browser σου.</li>
      </ul>

      <h3>Φωνητική αναζήτηση</h3>
      <p>
        Η φωνητική αναζήτηση χρησιμοποιεί το Web Speech API του browser σου. Ο ήχος δεν αποστέλλεται
        σε εμάς· η μετατροπή γίνεται από τον ίδιο τον browser ή τον κατασκευαστή του.
      </p>

      <h2>Συναίνεση</h2>
      <p>
        Τα αναλυτικά στοιχεία φορτώνουν μόνο αφού πατήσεις «Αποδοχή» στο μήνυμα απορρήτου. Αν
        διαλέξεις «Συνέχεια χωρίς ανάλυση», δεν φορτώνει τίποτα.
      </p>

      <h2>Άλλαξε τις ρυθμίσεις απορρήτου</h2>
      <p>
        Μπορείς να αλλάξεις την επιλογή σου ανά πάσα στιγμή — εδώ ή από το «Ρυθμίσεις απορρήτου» στο
        υποσέλιδο κάθε σελίδας.
      </p>
      <p>
        <ConsentSettingsButton className="privacy-settings-button" />
      </p>

      <h2>Διατήρηση δεδομένων</h2>
      <p>
        Τα αναλυτικά δεδομένα διατηρούνται για περίπου 12 μήνες στον λογαριασμό μας στο PostHog
        Cloud (ΕΕ). Δες την{' '}
        <a href="https://posthog.com/privacy" rel="noopener noreferrer" target="_blank">
          πολιτική απορρήτου του PostHog
        </a>{' '}
        για λεπτομέρειες.
      </p>

      <h2>Επικοινωνία</h2>
      <p>
        Για ερωτήσεις απορρήτου, στείλε email στο{' '}
        <a href="mailto:privacy@exartima.app">privacy@exartima.app</a>.
      </p>
    </div>
  );
}
