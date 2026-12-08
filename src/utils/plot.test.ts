import { describe, expect, it } from 'vitest';

import { approximateTextWidth, linearTicks, logTicks, padDomain, ticksFor } from './plot';

describe('linearTicks', () => {
  it('returns evenly spaced 1/2/5 ticks inside the domain', () => {
    const ticks = linearTicks(0, 100, 5);
    expect(ticks).toEqual([0, 20, 40, 60, 80, 100]);
  });

  it('does not emit floating-point dust', () => {
    const ticks = linearTicks(0, 1, 5);
    expect(ticks.every((tick) => Number.isFinite(tick))).toBe(true);
    expect(ticks).toContain(0.2);
    expect(ticks).not.toContain(0.30000000000000004);
  });

  it('returns the domain edge for degenerate input', () => {
    expect(linearTicks(5, 5)).toEqual([5]);
  });
});

describe('logTicks', () => {
  it('includes powers of ten spanning the domain', () => {
    const ticks = logTicks(1e9, 1e11);
    expect(ticks).toContain(1e9);
    expect(ticks).toContain(1e10);
    expect(ticks).toContain(1e11);
  });

  it('returns an empty array when the domain is invalid', () => {
    expect(logTicks(-1, 10)).toEqual([]);
    expect(logTicks(10, 1)).toEqual([10]);
  });
});

describe('padDomain', () => {
  it('pads linear domains by five percent on each side', () => {
    const [min, max] = padDomain(0, 10, 'linear');
    expect(min).toBeCloseTo(-0.5);
    expect(max).toBeCloseTo(10.5);
  });

  it('pads log domains multiplicatively', () => {
    const [min, max] = padDomain(1, 1000, 'log');
    expect(min).toBeLessThan(1);
    expect(max).toBeGreaterThan(1000);
    expect(Math.log10(max / min)).toBeCloseTo(3.1);
  });

  it('creates a non-degenerate domain for a single value', () => {
    const [min, max] = padDomain(42, 42, 'linear');
    expect(min).toBeLessThan(42);
    expect(max).toBeGreaterThan(42);
  });
});

describe('ticksFor', () => {
  it('dispatches to the matching scale', () => {
    expect(ticksFor('linear', [0, 10], 5).length).toBeGreaterThan(1);
    expect(ticksFor('log', [1, 100])).toContain(10);
  });
});

describe('approximateTextWidth', () => {
  it('grows with text length and font size', () => {
    expect(approximateTextWidth('abcd')).toBeGreaterThan(approximateTextWidth('ab'));
    expect(approximateTextWidth('abcd', 20)).toBeGreaterThan(approximateTextWidth('abcd', 10));
  });
});
