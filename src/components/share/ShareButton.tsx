'use client';

import { useState } from 'react';

import styles from './ShareButton.module.css';

type ShareButtonProps = {
  title: string;
  text: string;
};

export function ShareButton({ title, text }: ShareButtonProps) {
  const [status, setStatus] = useState('');

  async function share() {
    const url = window.location.href;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title, text, url });
      } catch {
        // user cancelled
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setStatus('Αντιγράφηκε ο σύνδεσμος. Στείλ’ τον όπου θες.');
    } catch {
      setStatus('Δεν έγινε η αντιγραφή. Αντέγραψε τη διεύθυνση από τον browser.');
    }
  }

  return (
    <div className={styles.wrap}>
      <button type="button" className={styles.button} onClick={share}>
        Στείλ’ το σε φίλο
      </button>
      <p className={styles.status} role="status">
        {status}
      </p>
    </div>
  );
}
