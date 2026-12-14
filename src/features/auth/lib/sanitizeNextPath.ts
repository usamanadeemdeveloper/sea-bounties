const DEFAULT_FALLBACK_PATH = '/my-orders';
const PARSE_BASE = 'http://internal.invalid';

interface SanitizeNextPathOptions {
  fallback?: string;
  allowAdmin?: boolean;
}

export function sanitizeNextPath(
  next?: string | null,
  options: SanitizeNextPathOptions = {}
): string {
  const { fallback = DEFAULT_FALLBACK_PATH, allowAdmin = false } = options;

  if (!next || !next.startsWith('/')) {
    return fallback;
  }

  try {
    const url = new URL(next, PARSE_BASE);

    // Backslashes, tabs, newlines, and "//" tricks resolve to another origin once parsed.
    if (url.origin !== PARSE_BASE) {
      return fallback;
    }

    const decodedPath = decodeURIComponent(url.pathname).toLowerCase();
    if (!allowAdmin && (decodedPath === '/admin' || decodedPath.startsWith('/admin/'))) {
      return fallback;
    }

    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return fallback;
  }
}
