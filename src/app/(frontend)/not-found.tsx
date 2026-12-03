import Link from 'next/link';
import { SearchForm } from '@/components/search/SearchForm';

import styles from './NotFound.module.css';

export default function NotFound() {
  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Δεν βρήκαμε αυτή τη σελίδα.</h1>
      <p className={styles.lead}>Μήπως ήθελες να ψάξεις κάτι;</p>
      <SearchForm variant="inline" />
      <p className={styles.homeLink}>
        <Link href="/">Επιστροφή στην αρχική</Link>
      </p>
    </div>
  );
}
