export type Domain = 'car' | 'motorcycle' | 'scooter' | 'tool' | 'construction' | 'farmland';

export const DOMAIN_OPTIONS: { label: string; value: Domain }[] = [
  { label: 'Αυτοκίνητο', value: 'car' },
  { label: 'Μοτοσυκλέτα', value: 'motorcycle' },
  { label: 'Σκούτερ', value: 'scooter' },
  { label: 'Εργαλεία (συνεργείο)', value: 'tool' },
  { label: 'Οικοδομή', value: 'construction' },
  { label: 'Χωράφι (φάρμα)', value: 'farmland' },
];
