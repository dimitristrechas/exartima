export type Domain = 'car' | 'motorcycle' | 'scooter' | 'tool' | 'construction' | 'farmland';

export const DOMAIN_OPTIONS: { label: string; value: Domain }[] = [
  { label: 'Αυτοκίνητο', value: 'car' },
  { label: 'Μοτοσυκλέτα', value: 'motorcycle' },
  { label: 'Σκούτερ', value: 'scooter' },
  { label: 'Εργαλεία (συνεργείο)', value: 'tool' },
  { label: 'Οικοδομή', value: 'construction' },
  { label: 'Χωράφι (φάρμα)', value: 'farmland' },
];

export function getDomainLabel(value: Domain): string {
  return DOMAIN_OPTIONS.find((option) => option.value === value)?.label ?? value;
}

export function shouldShowDomainLabels(domains: Domain[]): boolean {
  return domains.length > 1 || !domains.includes('car');
}

const DOMAIN_VALUES = new Set<string>(DOMAIN_OPTIONS.map((option) => option.value));

export function isDomain(value: unknown): value is Domain {
  return typeof value === 'string' && DOMAIN_VALUES.has(value);
}
