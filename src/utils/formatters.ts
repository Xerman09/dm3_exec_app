/**
 * Display formatters & HIPAA-safe masking utilities.
 */

export function formatCurrency(amount: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatCompactNumber(value: number): string {
  return new Intl.NumberFormat('en-US', {
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(value);
}

/**
 * Masks a full name to initials for minimum-necessary PHI display in executive list views.
 * Example: ("Jane", "Doe") -> "J. D."
 */
export function maskPersonName(firstName?: string | null, lastName?: string | null): string {
  const f = firstName?.trim();
  const l = lastName?.trim();
  const parts = [f ? `${f[0].toUpperCase()}.` : '', l ? `${l[0].toUpperCase()}.` : ''].filter(
    Boolean,
  );
  return parts.length > 0 ? parts.join(' ') : 'N/A';
}
