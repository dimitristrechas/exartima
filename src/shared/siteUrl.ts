export const DEFAULT_SITE_URL = 'https://exartima.app';

export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL ?? process.env.SITE_URL;
  if (!raw) {
    return DEFAULT_SITE_URL;
  }

  try {
    const url = new URL(raw);
    return `${url.protocol}//${url.host}`;
  } catch {
    return DEFAULT_SITE_URL;
  }
}

export function isNoIndexEnvironment(): boolean {
  return process.env.NEXT_PUBLIC_NOINDEX === 'true' || process.env.NOINDEX === 'true';
}
