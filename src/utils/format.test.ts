import { describe, expect, it } from 'vitest';

import { formatNumber } from './format';

describe('formatNumber', () => {
  it('formats auto values with grouping and at most three decimals', () => {
    expect(formatNumber(1234.5678)).toBe('1,234.568');
    expect(formatNumber(0)).toBe('0');
  });

  it('uses compact notation for large auto values', () => {
    expect(formatNumber(89_000_000)).toBe('89M');
  });

  it('uses scientific notation for very small auto values', () => {
    expect(formatNumber(0.00012)).toBe('1.2e-4');
  });

  it('appends a percent sign without scaling the value', () => {
    expect(formatNumber(73.08, 'percent', 1)).toBe('73.1%');
  });

  it('honours explicit formats and decimals', () => {
    expect(formatNumber(12345.678, 'number', 1)).toBe('12,345.7');
    expect(formatNumber(12_345, 'compact', 2)).toBe('12.35K');
    expect(formatNumber(0.0012, 'scientific', 2)).toBe('1.20e-3');
  });

  it('returns an em dash for non-finite input', () => {
    expect(formatNumber(Number.NaN, 'number')).toBe('—');
    expect(formatNumber(Infinity, 'auto')).toBe('—');
  });
});
