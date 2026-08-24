export const ACCENT_FROM = 'άέήίόύώϊϋΐΰς';
export const ACCENT_TO = 'αεηιουωιυιυσ';

export function normalizeGreek(input: string): string {
  let out = '';
  for (const char of input.toLowerCase()) {
    const idx = ACCENT_FROM.indexOf(char);
    out += idx >= 0 ? ACCENT_TO[idx] : char;
  }
  return out.trim().replace(/\s+/g, ' ');
}
