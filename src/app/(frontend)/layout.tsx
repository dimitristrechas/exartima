import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';

import { ConsentProvider } from '@/components/consent/ConsentProvider';
import { ConsentSettingsButton } from '@/components/consent/ConsentSettingsButton';

import './styles.css';

export const metadata: Metadata = {
  title: {
    default: 'Exartima — Μάθε τα ανταλλακτικά του αυτοκινήτου σου',
    template: '%s | Exartima',
  },
  description:
    'Ελληνικός εκπαιδευτικός οδηγός ανταλλακτικών: μάθε τι είναι κάθε εξάρτημα και τι σου λέει το συνεργείο.',
};

export default function RootLayout(props: { children: ReactNode }) {
  const { children } = props;

  return (
    <html lang="el">
      <body>
        <ConsentProvider>
          <a className="skip-link" href="#main">
            Παράλειψη στο κύριο περιεχόμενο
          </a>
          <header className="site-header">
            <div className="site-header__inner">
              <Link className="site-header__home" href="/">
                Exartima
              </Link>
            </div>
          </header>
          <main id="main">{children}</main>
          <footer className="site-footer">
            <div className="site-footer__inner">
              <nav aria-label="Υποσέλιδο">
                <ul className="site-footer__nav">
                  <li>
                    <Link href="/disclaimer">Αποποίηση ευθύνης</Link>
                  </li>
                  <li>
                    <Link href="/privacy">Πολιτική απορρήτου</Link>
                  </li>
                  <li>
                    <Link href="/about">Σχετικά</Link>
                  </li>
                  <li>
                    <ConsentSettingsButton />
                  </li>
                </ul>
              </nav>
            </div>
          </footer>
        </ConsentProvider>
      </body>
    </html>
  );
}
