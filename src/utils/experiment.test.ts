import { describe, expect, it } from 'vitest';

import {
  barNumbers,
  buildBarSpec,
  buildCartesianSpec,
  cartesianNumbers,
  seriesColor,
  seriesLegend,
  toJsonScript,
} from './experiment';

describe('seriesColor', () => {
  it('cycles through the palette and honours explicit colors', () => {
    expect(seriesColor(0)).toBe('var(--exp-s1)');
    expect(seriesColor(7)).toBe('var(--exp-s1)');
    expect(seriesColor(1, '#ff0000')).toBe('#ff0000');
  });
});

describe('seriesLegend', () => {
  it('deduplicates series by name', () => {
    const legend = seriesLegend([{ name: 'Ours' }, { name: 'Ours' }, { name: 'Baseline' }], 'line');
    expect(legend).toHaveLength(2);
    expect(legend[1].label).toBe('Baseline');
  });
});

describe('buildCartesianSpec', () => {
  it('applies kind-specific defaults', () => {
    const line = buildCartesianSpec({
      kind: 'line',
      series: [{ name: 'Ours', points: [{ x: 1, y: 2 }] }],
    });
    expect(line.series[0].kind).toBe('line-points');

    const scatter = buildCartesianSpec({
      kind: 'scatter',
      series: [{ name: 'Ours', points: [{ x: 1, y: 2 }] }],
    });
    expect(scatter.series[0].kind).toBe('points');
  });

  it('preserves axes and domains', () => {
    const spec = buildCartesianSpec({
      kind: 'line',
      series: [{ name: 'Ours', dashed: true, points: [{ x: 1, y: 2 }] }],
      xScale: 'log',
      xDomain: [1, 100],
      yDomain: [0, 1],
      endLabels: true,
    });
    expect(spec.xScale).toBe('log');
    expect(spec.xDomain).toEqual([1, 100]);
    expect(spec.yDomain).toEqual([0, 1]);
    expect(spec.endLabels).toBe(true);
    expect(spec.series[0].dashed).toBe(true);
  });
});

describe('buildBarSpec', () => {
  it('defaults to vertical bars with automatic formatting', () => {
    const spec = buildBarSpec({
      categories: ['A', 'B'],
      series: [{ name: 'Ours', values: [1, 2] }],
    });
    expect(spec.orientation).toBe('vertical');
    expect(spec.valueFormat).toBe('auto');
    expect(spec.series[0].values).toEqual([1, 2]);
  });
});

describe('numbers tables', () => {
  it('adds a view column only when there are multiple views', () => {
    const single = cartesianNumbers(
      [{ label: '', series: [{ name: 'Ours', points: [{ x: 1, y: 2 }] }] }],
      'x',
      'y',
      undefined,
    );
    expect(single.columns).toEqual(['Series', 'x', 'y']);

    const multiple = cartesianNumbers(
      [
        { label: '1B', series: [{ name: 'Ours', points: [{ x: 1, y: 2 }] }] },
        { label: '7B', series: [{ name: 'Ours', points: [{ x: 1, y: 3 }] }] },
      ],
      'x',
      'y',
      undefined,
    );
    expect(multiple.columns[0]).toBe('View');
    expect(multiple.rows).toHaveLength(2);
  });

  it('aligns bar values with their series names', () => {
    const numbers = barNumbers(
      [
        {
          label: '',
          series: [
            { name: 'Clean', values: [70.5] },
            { name: 'Randomized', values: [4.2] },
          ],
        },
      ],
      ['Baseline'],
      'percent',
      1,
    );
    expect(numbers.columns).toEqual(['Category', 'Clean', 'Randomized']);
    expect(numbers.rows[0]).toEqual(['Baseline', '70.5%', '4.2%']);
  });

  it('includes point labels when a scatter series has them', () => {
    const numbers = cartesianNumbers(
      [
        {
          label: '',
          series: [
            {
              name: 'Dense targets',
              points: [{ x: 5.32, y: 73.08, label: 'Flow' }],
            },
          ],
        },
      ],
      'C2R',
      'C2C',
      undefined,
    );
    expect(numbers.columns).toEqual(['Series', 'Point', 'C2R', 'C2C']);
    expect(numbers.rows[0]).toEqual(['Dense targets', 'Flow', '5.32', '73.08']);
  });

  it('appends an optional suffix to bar values', () => {
    const numbers = barNumbers(
      [{ label: '', series: [{ name: 'Speedup', values: [3.43] }] }],
      ['CLIP'],
      'number',
      2,
      '×',
    );
    expect(numbers.rows[0]).toEqual(['CLIP', '3.43×']);
  });
});

describe('toJsonScript', () => {
  it('escapes closing script tags', () => {
    const json = toJsonScript({ label: '</script><script>alert(1)</script>' });
    expect(json).not.toContain('</script>');
    expect(JSON.parse(json)).toEqual({ label: '</script><script>alert(1)</script>' });
  });

  it('escapes line separators', () => {
    const json = toJsonScript({ label: '  ' });
    expect(json).not.toContain(' ');
    expect(json).not.toContain(' ');
  });
});
