'use client';

import { useConsent } from './ConsentProvider';

/**
 * Footer / privacy-page button that reopens the consent banner
 * («Ρυθμίσεις απορρήτου» per PRD §5.6).
 */
export function ConsentSettingsButton({ className }: { className?: string }) {
  const { openSettings } = useConsent();

  return (
    <button className={className ?? 'site-footer__button'} onClick={openSettings} type="button">
      Ρυθμίσεις απορρήτου
    </button>
  );
}
