const wholeEuros = new Intl.NumberFormat('en-IE', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
});

export function formatEuros(cents: number): string {
  return wholeEuros.format(cents / 100);
}

/** Text shown in an amount field: `125050` → `1250.50`. */
export function centsToInput(cents: number | null): string {
  if (cents === null) return '';
  return cents % 100 === 0 ? String(cents / 100) : (cents / 100).toFixed(2);
}

/**
 * Accepts both `1,250.50` and `1 250,50`: a point or comma followed by one or two digits starts
 * the cents. Returns `null` for an empty field and `undefined` when it is not an amount.
 */
export function inputToCents(text: string): number | null | undefined {
  const compact = text.replace(/[\s€]/g, '');
  if (compact === '') return null;
  const match = /^(\d+|\d{1,3}(?:[.,]\d{3})+)(?:[.,](\d{0,2}))?$/.exec(compact);
  if (!match?.[1]) return undefined;
  const euros = Number(match[1].replace(/[.,]/g, ''));
  const cents = Number((match[2] ?? '').padEnd(2, '0'));
  return euros * 100 + cents;
}
