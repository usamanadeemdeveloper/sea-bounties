export const MAX_SEARCH_LENGTH = 80;

/**
 * Normalizes and bounds user search input so queries are safe from
 * control-character injection and oversized payloads.
 */
export function sanitizeSearchQuery(raw: string): string {
  let cleaned = '';
  for (const ch of raw) {
    const code = ch.charCodeAt(0);
    cleaned += code < 32 || code === 127 ? ' ' : ch;
  }
  return cleaned.replace(/\s+/g, ' ').trim().slice(0, MAX_SEARCH_LENGTH);
}

/**
 * Escapes PostgREST / SQL LIKE metacharacters for any parameterized
 * `.ilike()` or `.or()` search filter.
 */
export function escapePostgrestLike(raw: string): string {
  return sanitizeSearchQuery(raw).replace(/[%_\\,().]/g, '\\$&');
}
