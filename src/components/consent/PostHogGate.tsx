'use client';

import type { PostHog } from 'posthog-js';
import { useEffect, useRef } from 'react';

import { useConsent } from './ConsentProvider';

/**
 * Loads PostHog ONLY when all of the following hold:
 * - the user explicitly accepted analytics (localStorage consent)
 * - NEXT_PUBLIC_POSTHOG_KEY is set (empty on dev/staging → never loads)
 *
 * Explicit events only — no autocapture, no pageview, no session replay.
 */
export function PostHogGate() {
  const { status } = useConsent();
  const clientRef = useRef<PostHog | null>(null);
  const initAttempted = useRef(false);

  useEffect(() => {
    const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
    const host = process.env.NEXT_PUBLIC_POSTHOG_HOST || 'https://eu.i.posthog.com';

    if (status !== 'accepted' || !key) {
      return;
    }
    if (clientRef.current || initAttempted.current) {
      return;
    }
    initAttempted.current = true;

    let cancelled = false;
    import('posthog-js')
      .then(({ default: posthog }) => {
        if (cancelled) {
          return;
        }
        posthog.init(key, {
          api_host: host,
          autocapture: false,
          capture_pageleave: false,
          capture_pageview: false,
        });
        posthog.capture('consent_accepted');
        clientRef.current = posthog;
      })
      .catch(() => {
        // allow retry on next effect run if the dynamic import failed
        initAttempted.current = false;
      });

    return () => {
      cancelled = true;
    };
  }, [status]);

  // If the user switches to "rejected" later, stop analytics without sending
  // a rejection event — a reject choice means no further data to PostHog.
  useEffect(() => {
    if (status !== 'rejected' || !clientRef.current) {
      return;
    }
    const client = clientRef.current;
    clientRef.current = null;
    initAttempted.current = false;
    try {
      client.shutdown();
    } catch {
      // shutdown is best-effort
    }
  }, [status]);

  return null;
}
