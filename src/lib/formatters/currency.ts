/**
 * Formats integer Pakistani Rupees (PKR) into a localized currency string.
 * All monetary values in the domain are stored as whole PKR integers to avoid floating-point drift.
 */
export function formatPkr(amountPkr: number): string {
  const safeAmount = Math.round(amountPkr);
  return `Rs. ${safeAmount.toLocaleString('en-PK')}`;
}
