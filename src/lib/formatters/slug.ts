/**
 * Generates a clean URL-safe slug from a human-readable title or label.
 */
export function toSlug(input: string, separator: '-' | '_' = '-'): string {
  const normalized = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, separator)
    .replace(new RegExp(`^${separator}+|${separator}+$`, 'g'), '');

  return normalized || `item${separator}${Date.now().toString(36)}`;
}
