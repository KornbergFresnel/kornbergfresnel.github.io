/**
 * Geometry helpers for the interactive experiment figures.
 *
 * These run both at build time (choosing nice axis domains) and in the
 * browser (drawing ticks), so they must stay dependency-free and free of
 * DOM access.
 */

export type AxisScale = 'linear' | 'log';

/** Round a raw axis interval up to the next 1/2/5 × 10ⁿ step. */
function niceStep(rawStep: number): number {
  if (!(rawStep > 0) || !Number.isFinite(rawStep)) return 1;
  const magnitude = 10 ** Math.floor(Math.log10(rawStep));
  const normalized = rawStep / magnitude;
  const multiplier = normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 5 ? 5 : 10;
  return multiplier * magnitude;
}

/**
 * Linear ticks aligned to 1/2/5 × 10ⁿ, clipped to the domain.
 * Values are rounded to 12 decimals to avoid floating-point dust in labels.
 */
export function linearTicks(min: number, max: number, count = 5): number[] {
  if (!Number.isFinite(min) || !Number.isFinite(max) || max <= min) return [min];

  const step = niceStep((max - min) / Math.max(1, count));
  const start = Math.ceil(min / step - 1e-9) * step;
  const ticks: number[] = [];

  for (let value = start; value <= max + step * 1e-9; value += step) {
    ticks.push(Number(value.toFixed(12)));
    if (ticks.length > 100) break;
  }

  return ticks;
}

/**
 * Log ticks: powers of ten plus 2× and 5× intermediate multiples while the
 * count stays readable. Falls back to the domain edges for degenerate spans.
 */
export function logTicks(min: number, max: number): number[] {
  if (!(min > 0) || !(max > 0) || max <= min) {
    return [min].filter((value) => Number.isFinite(value) && value > 0);
  }

  const lowExponent = Math.floor(Math.log10(min));
  const highExponent = Math.ceil(Math.log10(max));
  const ticks: number[] = [];

  for (let exponent = lowExponent; exponent <= highExponent; exponent += 1) {
    for (const multiplier of [1, 2, 5]) {
      const value = multiplier * 10 ** exponent;
      if (value >= min * (1 - 1e-9) && value <= max * (1 + 1e-9)) {
        ticks.push(value);
      }
    }
  }

  // Too many intermediate ticks make a cramped axis. Keep powers of ten and
  // the outermost intermediate ticks instead.
  if (ticks.length > 8) {
    return ticks.filter((value, index) => {
      const exponent = Math.log10(value);
      return (
        index === 0 ||
        index === ticks.length - 1 ||
        Math.abs(exponent - Math.round(exponent)) < 1e-9
      );
    });
  }

  return ticks;
}

/** Ticks for a scale type, clipped to the given domain. */
export function ticksFor(scale: AxisScale, domain: [number, number], count = 5): number[] {
  return scale === 'log'
    ? logTicks(domain[0], domain[1])
    : linearTicks(domain[0], domain[1], count);
}

/**
 * Pad a data domain so series do not touch the plot frame.
 * Log domains are padded multiplicatively in log space.
 */
export function padDomain(min: number, max: number, scale: AxisScale): [number, number] {
  if (!Number.isFinite(min) || !Number.isFinite(max)) return [0, 1];

  if (min === max) {
    if (scale === 'log') {
      if (min > 0) return [min / 10 ** 0.1, min * 10 ** 0.1];
      return [1, 10];
    }
    const pad = Math.abs(min) * 0.1 || 1;
    return [min - pad, max + pad];
  }

  if (scale === 'log') {
    const safeMin = min > 0 ? min : max > 0 ? max / 100 : 1;
    const safeMax = max > safeMin ? max : safeMin * 10;
    return [safeMin / 10 ** 0.05, safeMax * 10 ** 0.05];
  }

  const padding = (max - min) * 0.05;
  return [min - padding, max + padding];
}

/** Rough width of a label in px, used to reserve axis margins before render. */
export function approximateTextWidth(text: string, fontSize = 11): number {
  return text.length * fontSize * 0.58;
}
