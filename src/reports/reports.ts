import { normalizeGreek } from '../shared/normalizeGreek';

export const ISSUE_TYPES = ['name', 'description', 'image', 'category_domain'] as const;

export type IssueType = (typeof ISSUE_TYPES)[number];

export const ISSUE_TYPE_LABELS: Record<IssueType, string> = {
  name: 'Όνομα',
  description: 'Περιγραφή',
  image: 'Εικόνα',
  category_domain: 'Κατηγορία / τομέας',
};

export const MAX_MESSAGE_LENGTH = 2000;
export const MAX_SLUG_LENGTH = 200;
export const MAX_PAGE_URL_LENGTH = 500;

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export type ReportInput = {
  partSlug: unknown;
  issueTypes: unknown;
  message?: unknown;
  pageUrl?: unknown;
};

export type ValidReport = {
  partSlug: string;
  issueTypes: IssueType[];
  message?: string;
  pageUrl?: string;
};

function isSitePath(value: string): boolean {
  return (
    value.length <= MAX_PAGE_URL_LENGTH &&
    value.startsWith('/') &&
    !value.startsWith('//') &&
    !/[\s\\]/.test(value)
  );
}

function isIssueType(value: unknown): value is IssueType {
  return typeof value === 'string' && (ISSUE_TYPES as readonly string[]).includes(value);
}

export function validateReportInput(
  input: ReportInput,
): { ok: true; report: ValidReport } | { ok: false; error: string } {
  const partSlug = typeof input.partSlug === 'string' ? input.partSlug.trim() : '';
  if (!partSlug) {
    return { ok: false, error: 'Λείπει το εξάρτημα της αναφοράς.' };
  }
  if (partSlug.length > MAX_SLUG_LENGTH || !SLUG_PATTERN.test(partSlug)) {
    return { ok: false, error: 'Μη έγκυρο εξάρτημα.' };
  }

  if (!Array.isArray(input.issueTypes) || input.issueTypes.length === 0) {
    return { ok: false, error: 'Διάλεξε τουλάχιστον έναν τύπο προβλήματος.' };
  }
  if (!input.issueTypes.every(isIssueType)) {
    return { ok: false, error: 'Μη έγκυρος τύπος προβλήματος.' };
  }

  const message =
    typeof input.message === 'string' && input.message.trim() ? input.message.trim() : undefined;
  if (message && message.length > MAX_MESSAGE_LENGTH) {
    return {
      ok: false,
      error: `Το μήνυμα δεν μπορεί να ξεπερνά τους ${MAX_MESSAGE_LENGTH} χαρακτήρες.`,
    };
  }

  const pageUrl =
    typeof input.pageUrl === 'string' && input.pageUrl.trim() ? input.pageUrl.trim() : undefined;
  if (pageUrl && !isSitePath(pageUrl)) {
    return { ok: false, error: 'Μη έγκυρο URL σελίδας.' };
  }

  return { ok: true, report: { partSlug, issueTypes: input.issueTypes, message, pageUrl } };
}

export type AliasPart = {
  slug: string;
  aliases_el?: string[] | null;
};

export type AliasResolution =
  | { type: 'part'; slug: string }
  | { type: 'search'; query: string }
  | { type: 'none' };

/**
 * Resolve a /ο/:alias slug to a redirect target.
 * Diacritic- and case-insensitive, same normalization as search.
 * Multiple alias hits → search page (disambiguation), mirroring search behavior.
 */
function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export function resolveAliasRedirect(parts: AliasPart[], alias: string): AliasResolution {
  const norm = normalizeGreek(safeDecode(alias));
  if (!norm) {
    return { type: 'none' };
  }
  const matches = parts.filter(
    (part) =>
      part.slug === norm ||
      (Array.isArray(part.aliases_el) &&
        part.aliases_el.some((a) => typeof a === 'string' && normalizeGreek(a) === norm)),
  );
  if (matches.length === 1) {
    return { type: 'part', slug: matches[0].slug };
  }
  if (matches.length > 1) {
    return { type: 'search', query: norm };
  }
  return { type: 'none' };
}
