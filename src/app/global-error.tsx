'use client';

import * as Sentry from '@sentry/nextjs';
import Link from 'next/link';
import { useEffect } from 'react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <html lang="el">
      <body
        style={{
          fontFamily:
            'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
          lineHeight: 1.6,
          margin: 0,
          padding: '2rem',
          color: '#1a1a1a',
          backgroundColor: '#ffffff',
        }}
      >
        <main id="main">
          <div style={{ maxWidth: '40rem', margin: '0 auto' }}>
            <h1 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Κάτι πήγε στραβά</h1>
            <p style={{ marginBottom: '1.5rem' }}>
              Προσπάθησε ξανά σε λίγο ή επίστρεψε στην αρχική.
            </p>
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <button
                onClick={reset}
                type="button"
                style={{
                  padding: '0.5rem 1rem',
                  fontSize: '1rem',
                  cursor: 'pointer',
                }}
              >
                Προσπάθεια ξανά
              </button>
              <Link href="/" style={{ fontSize: '1rem' }}>
                Αρχική σελίδα
              </Link>
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
