'use client';

import { useEffect, useRef } from 'react';
import styles from './ConsentBanner.module.css';
import { useConsent } from './ConsentProvider';

export function ConsentBanner() {
  const { bannerOpen, bannerOpenedByUser, accept, reject } = useConsent();
  const bannerRef = useRef<HTMLElement>(null);

  // Move focus to the banner only when the user reopened it from the footer.
  // On initial page load the banner must not steal focus from the skip link.
  useEffect(() => {
    if (bannerOpen && bannerOpenedByUser) {
      bannerRef.current?.focus();
    }
  }, [bannerOpen, bannerOpenedByUser]);

  if (!bannerOpen) {
    return null;
  }

  return (
    <aside ref={bannerRef} aria-label="Ρυθμίσεις απορρήτου" className={styles.banner} tabIndex={-1}>
      <p className={styles.text}>
        Χρησιμοποιούμε προαιρετικά αναλυτικά στοιχεία (PostHog, ΕΕ) για να βελτιώνουμε το
        περιεχόμενο — φορτώνουν μόνο αν τα αποδεχτείς.{' '}
        <a className={styles.link} href="/privacy">
          Δες τι συλλέγουμε
        </a>
      </p>
      <div className={styles.actions}>
        <button className={styles.accept} onClick={accept} type="button">
          Αποδοχή
        </button>
        <button className={styles.reject} onClick={reject} type="button">
          Συνέχεια χωρίς ανάλυση
        </button>
      </div>
    </aside>
  );
}
