'use client';

import { useState } from 'react';
import { ISSUE_TYPE_LABELS, ISSUE_TYPES, type IssueType } from '@/reports/reports';
import styles from './ReportForm.module.css';

type Status =
  | { kind: 'idle' }
  | { kind: 'sending' }
  | { kind: 'error'; message: string }
  | { kind: 'done' };

export function ReportForm({ partSlug }: { partSlug: string }) {
  const [checked, setChecked] = useState<IssueType[]>([]);
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<Status>({ kind: 'idle' });

  function toggle(type: IssueType) {
    setChecked((prev) => (prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]));
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (status.kind === 'sending') {
      return;
    }
    setStatus({ kind: 'sending' });
    try {
      const response = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          partSlug,
          issueTypes: checked,
          message: message.trim() ? message.trim() : undefined,
          pageUrl: window.location.pathname,
        }),
      });
      const data = (await response.json()) as { ok: boolean; error?: string };
      if (response.ok && data.ok) {
        setStatus({ kind: 'done' });
        setChecked([]);
        setMessage('');
      } else {
        setStatus({ kind: 'error', message: data.error ?? 'Κάτι πήγε στραβά. Δοκίμασε ξανά.' });
      }
    } catch {
      setStatus({ kind: 'error', message: 'Κάτι πήγε στραβά. Δοκίμασε ξανά.' });
    }
  }

  return (
    <section aria-labelledby="report-title" className={styles.report}>
      <h2 id="report-title" className={styles.title}>
        Βρήκες λάθος;
      </h2>
      {status.kind === 'done' ? (
        <p role="status" className={styles.success}>
          Ευχαριστούμε! Θα το κοιτάξουμε.
        </p>
      ) : (
        <form onSubmit={handleSubmit} className={styles.form}>
          <fieldset className={styles.fieldset}>
            <legend className={styles.legend}>Τι δεν είναι σωστό;</legend>
            <div className={styles.checkboxes}>
              {ISSUE_TYPES.map((type) => (
                <label key={type} className={styles.checkbox}>
                  <input
                    type="checkbox"
                    checked={checked.includes(type)}
                    onChange={() => toggle(type)}
                  />
                  {ISSUE_TYPE_LABELS[type]}
                </label>
              ))}
            </div>
          </fieldset>
          <label className={styles.messageLabel} htmlFor="report-message">
            Πες μας περισσότερα (προαιρετικά)
          </label>
          <textarea
            id="report-message"
            className={styles.message}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            maxLength={2000}
            rows={3}
          />
          <p className={styles.privacy}>Ανώνυμα — χωρίς στοιχεία επικοινωνίας.</p>
          <div aria-live="polite">
            {status.kind === 'error' && <p className={styles.error}>{status.message}</p>}
          </div>
          <button
            type="submit"
            className={styles.submit}
            disabled={status.kind === 'sending' || checked.length === 0}
          >
            {status.kind === 'sending' ? 'Στέλνεται…' : 'Αποστολή αναφοράς'}
          </button>
        </form>
      )}
    </section>
  );
}
