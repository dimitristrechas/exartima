'use client';

import type { ReactNode } from 'react';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { ConsentBanner } from './ConsentBanner';
import { PostHogGate } from './PostHogGate';

export type ConsentStatus = 'undecided' | 'accepted' | 'rejected';

const STORAGE_KEY = 'exartima-consent';

type ConsentContextValue = {
  status: ConsentStatus;
  bannerOpen: boolean;
  accept: () => void;
  reject: () => void;
  openSettings: () => void;
};

const ConsentContext = createContext<ConsentContextValue | null>(null);

export function useConsent(): ConsentContextValue {
  const ctx = useContext(ConsentContext);
  if (!ctx) {
    throw new Error('useConsent must be used within ConsentProvider');
  }
  return ctx;
}

export function ConsentProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<ConsentStatus>('undecided');
  const [bannerOpen, setBannerOpen] = useState(false);

  // Read stored choice after mount to avoid SSR hydration mismatch.
  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored === 'accepted' || stored === 'rejected') {
        setStatus(stored);
      } else {
        setBannerOpen(true);
      }
    } catch {
      // localStorage unavailable — show the banner so the user can still choose
      setBannerOpen(true);
    }
  }, []);

  const accept = useCallback(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, 'accepted');
    } catch {
      // ignore — choice simply won't persist
    }
    setStatus('accepted');
    setBannerOpen(false);
  }, []);

  const reject = useCallback(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, 'rejected');
    } catch {
      // ignore — choice simply won't persist
    }
    setStatus('rejected');
    setBannerOpen(false);
  }, []);

  const openSettings = useCallback(() => {
    setBannerOpen(true);
  }, []);

  const value = useMemo(
    () => ({ status, bannerOpen, accept, reject, openSettings }),
    [status, bannerOpen, accept, reject, openSettings],
  );

  return (
    <ConsentContext.Provider value={value}>
      {children}
      <ConsentBanner />
      <PostHogGate />
    </ConsentContext.Provider>
  );
}
