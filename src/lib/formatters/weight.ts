/**
 * Formats integer grams into human-readable weight labels (e.g., 500 g, 1 kg, 1.5 kg).
 * Inventory and cart quantities are stored as integer grams for exact arithmetic.
 */
export function formatWeight(grams: number): string {
  if (grams < 1000) {
    return `${grams} g`;
  }
  const kg = grams / 1000;
  return Number.isInteger(kg) ? `${kg} kg` : `${kg.toFixed(1)} kg`;
}
