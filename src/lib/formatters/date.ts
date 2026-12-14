export function formatOrderDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString('en-PK', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Karachi',
  });
}
