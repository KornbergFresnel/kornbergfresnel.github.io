/**
 * Number formatting shared by the experiment figure components (build time)
 * and the client-side chart engine. Keeping one implementation guarantees
 * that axis labels, tooltips and "Show the numbers" tables agree.
 */

export type NumberFormat = 'auto' | 'number' | 'compact' | 'percent' | 'scientific';

const compactFormatter = new Intl.NumberFormat('en-US', {
  notation: 'compact',
  maximumFractionDigits: 1,
});

const numberFormatterCache = new Map<number, Intl.NumberFormat>();

function numberFormatter(decimals: number): Intl.NumberFormat {
  let formatter = numberFormatterCache.get(decimals);
  if (!formatter) {
    formatter = new Intl.NumberFormat('en-US', { maximumFractionDigits: decimals });
    numberFormatterCache.set(decimals, formatter);
  }
  return formatter;
}

function formatAuto(value: number): string {
  if (value === 0) return '0';
  const magnitude = Math.abs(value);
  if (magnitude >= 10_000) return compactFormatter.format(value);
  if (magnitude < 0.001) return value.toExponential(1);
  return numberFormatter(3).format(value);
}

/**
 * Format a numeric value for axes, tooltips and tables.
 *
 * - `auto` — compact for big numbers, scientific for tiny ones, 3 decimals otherwise
 * - `number` — grouped decimal (`12,345.6`)
 * - `compact` — SI-style suffix (`12.3k`, `4.2M`)
 * - `percent` — appends `%`; values are percentage points, not fractions
 * - `scientific` — exponential notation (`1.2e-3`)
 */
export function formatNumber(
  value: number,
  format: NumberFormat = 'auto',
  decimals?: number,
): string {
  if (!Number.isFinite(value)) return '—';

  switch (format) {
    case 'compact':
      return new Intl.NumberFormat('en-US', {
        notation: 'compact',
        maximumFractionDigits: decimals ?? 1,
      }).format(value);
    case 'percent':
      return `${value.toFixed(decimals ?? 1)}%`;
    case 'scientific':
      return value.toExponential(decimals ?? 1);
    case 'number':
      return numberFormatter(decimals ?? 2).format(value);
    default:
      return formatAuto(value);
  }
}
