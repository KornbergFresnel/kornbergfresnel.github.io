/**
 * Types and build-time helpers for the interactive experiment figures.
 *
 * Astro components turn their props into a small JSON "spec" that the
 * client-side engine in `src/scripts/experiments.ts` renders as SVG. Keeping
 * the builders here makes the components thin and the spec testable.
 */

import { formatNumber, type NumberFormat } from './format';
import type { AxisScale } from './plot';

// ─── Public authoring types ────────────────────────────────────────────────

export interface ExperimentPoint {
  x: number;
  y: number;
  /** Stable identifier used for linked highlighting across figures and tables. */
  id?: string;
  /** Inline label drawn next to a scatter point. */
  label?: string;
  /** Extra line appended to the tooltip. */
  note?: string;
  /** Label offset in px (scatter charts). */
  dx?: number;
  dy?: number;
}

export interface ExperimentSeries {
  name: string;
  /** Any CSS color. Defaults to the figure's seven-color palette. */
  color?: string;
  dashed?: boolean;
  /** Drawing style. Defaults to `line-points` for line charts, `points` for scatter. */
  kind?: 'line' | 'points' | 'line-points';
  points: ExperimentPoint[];
}

export interface ChartView {
  /** Label shown in the segmented control. */
  label: string;
  series: ExperimentSeries[];
}

export interface BarSeries {
  name: string;
  /** One value per category, in the same order as the `categories` prop. */
  values: number[];
  color?: string;
}

export interface BarView {
  label: string;
  series: BarSeries[];
}

export interface ReferenceLine {
  value: number;
  label?: string;
}

export interface ChartFormat {
  x?: NumberFormat;
  y?: NumberFormat;
  xDecimals?: number;
  yDecimals?: number;
}

export type LegendKind = 'line' | 'dot' | 'bar';

export interface LegendItem {
  label: string;
  color: string;
  kind: LegendKind;
}

// ─── Serialized chart specs (consumed by the client engine) ────────────────

export interface CartesianSeriesSpec {
  name: string;
  color: string;
  dashed: boolean;
  kind: 'line' | 'points' | 'line-points';
  points: ExperimentPoint[];
}

export interface CartesianSpec {
  kind: 'line' | 'scatter';
  height: number;
  xLabel?: string;
  yLabel?: string;
  xScale: AxisScale;
  yScale: AxisScale;
  xDomain?: [number, number];
  yDomain?: [number, number];
  format?: ChartFormat;
  series: CartesianSeriesSpec[];
  endLabels: boolean;
  labelPoints: boolean;
  reference?: ReferenceLine;
}

export interface BarSeriesSpec {
  name: string;
  color: string;
  values: number[];
}

export interface BarSpec {
  kind: 'bar';
  height: number;
  categories: string[];
  series: BarSeriesSpec[];
  orientation: 'vertical' | 'horizontal';
  showValues: boolean;
  valueFormat: NumberFormat;
  valueDecimals?: number;
  /** Appended to every value, tick and tooltip (e.g. `×`). */
  suffix?: string;
  xLabel?: string;
  yLabel?: string;
  yDomain?: [number, number];
  reference?: ReferenceLine;
}

export type ChartSpec = CartesianSpec | BarSpec;

// ─── Palette ───────────────────────────────────────────────────────────────

/**
 * Seven categorical colors defined in `src/styles/experiments.css`. Dark mode
 * overrides the variables, so the same spec renders correctly in both themes.
 */
export const SERIES_COLORS = [
  'var(--exp-s1)',
  'var(--exp-s2)',
  'var(--exp-s3)',
  'var(--exp-s4)',
  'var(--exp-s5)',
  'var(--exp-s6)',
  'var(--exp-s7)',
] as const;

export function seriesColor(index: number, explicit?: string): string {
  return explicit ?? SERIES_COLORS[index % SERIES_COLORS.length];
}

export function seriesLegend(
  series: Array<{ name: string; color?: string }>,
  kind: LegendKind,
): LegendItem[] {
  const seen = new Set<string>();
  const items: LegendItem[] = [];

  series.forEach((entry, index) => {
    if (seen.has(entry.name)) return;
    seen.add(entry.name);
    items.push({ label: entry.name, color: seriesColor(index, entry.color), kind });
  });

  return items;
}

// ─── Spec builders ─────────────────────────────────────────────────────────

export interface CartesianChartOptions {
  kind: 'line' | 'scatter';
  series: ExperimentSeries[];
  xScale?: AxisScale;
  yScale?: AxisScale;
  xDomain?: [number, number];
  yDomain?: [number, number];
  xLabel?: string;
  yLabel?: string;
  height?: number;
  format?: ChartFormat;
  endLabels?: boolean;
  labelPoints?: boolean;
  reference?: ReferenceLine;
}

export function buildCartesianSpec(options: CartesianChartOptions): CartesianSpec {
  const defaultKind = options.kind === 'line' ? 'line-points' : 'points';

  return {
    kind: options.kind,
    height: options.height ?? 340,
    xLabel: options.xLabel,
    yLabel: options.yLabel,
    xScale: options.xScale ?? 'linear',
    yScale: options.yScale ?? 'linear',
    xDomain: options.xDomain,
    yDomain: options.yDomain,
    format: options.format,
    endLabels: options.endLabels ?? false,
    labelPoints: options.labelPoints ?? false,
    reference: options.reference,
    series: options.series.map((entry, index) => ({
      name: entry.name,
      color: seriesColor(index, entry.color),
      dashed: entry.dashed ?? false,
      kind: entry.kind ?? defaultKind,
      points: entry.points,
    })),
  };
}

export interface BarChartSpecOptions {
  categories: string[];
  series: BarSeries[];
  orientation?: 'vertical' | 'horizontal';
  height?: number;
  showValues?: boolean;
  valueFormat?: NumberFormat;
  valueDecimals?: number;
  /** Appended to every value, tick and tooltip (e.g. `×`). */
  suffix?: string;
  xLabel?: string;
  yLabel?: string;
  yDomain?: [number, number];
  reference?: ReferenceLine;
}

export function buildBarSpec(options: BarChartSpecOptions): BarSpec {
  return {
    kind: 'bar',
    height: options.height ?? 320,
    categories: options.categories,
    series: options.series.map((entry, index) => ({
      name: entry.name,
      color: seriesColor(index, entry.color),
      values: entry.values,
    })),
    orientation: options.orientation ?? 'vertical',
    showValues: options.showValues ?? false,
    valueFormat: options.valueFormat ?? 'auto',
    valueDecimals: options.valueDecimals,
    suffix: options.suffix,
    xLabel: options.xLabel,
    yLabel: options.yLabel,
    yDomain: options.yDomain,
    reference: options.reference,
  };
}

// ─── "Show the numbers" tables ─────────────────────────────────────────────

export interface NumbersTable {
  columns: string[];
  rows: string[][];
}

export function cartesianNumbers(
  views: ChartView[],
  xLabel: string | undefined,
  yLabel: string | undefined,
  format: ChartFormat | undefined,
): NumbersTable {
  const multipleViews = views.length > 1;
  const hasNotes = views.some((view) =>
    view.series.some((series) => series.points.some((p) => p.note)),
  );
  const hasLabels = views.some((view) =>
    view.series.some((series) => series.points.some((p) => p.label)),
  );

  const columns = [
    ...(multipleViews ? ['View'] : []),
    'Series',
    ...(hasLabels ? ['Point'] : []),
    xLabel ?? 'x',
    yLabel ?? 'y',
    ...(hasNotes ? ['Note'] : []),
  ];

  const rows = views.flatMap((view) =>
    view.series.flatMap((series) =>
      series.points.map((point) => [
        ...(multipleViews ? [view.label] : []),
        series.name,
        ...(hasLabels ? [point.label ?? ''] : []),
        formatNumber(point.x, format?.x, format?.xDecimals),
        formatNumber(point.y, format?.y, format?.yDecimals),
        ...(hasNotes ? [point.note ?? ''] : []),
      ]),
    ),
  );

  return { columns, rows };
}

export function barNumbers(
  views: BarView[],
  categories: string[],
  valueFormat: NumberFormat,
  valueDecimals: number | undefined,
  suffix?: string,
): NumbersTable {
  const multipleViews = views.length > 1;
  const seriesNames = [
    ...new Set(views.flatMap((view) => view.series.map((series) => series.name))),
  ];

  const columns = [...(multipleViews ? ['View'] : []), 'Category', ...seriesNames];

  const rows = views.flatMap((view) =>
    categories.map((category, categoryIndex) => [
      ...(multipleViews ? [view.label] : []),
      category,
      ...seriesNames.map((name) => {
        const series = view.series.find((entry) => entry.name === name);
        const value = series?.values[categoryIndex];
        return typeof value === 'number'
          ? `${formatNumber(value, valueFormat, valueDecimals)}${suffix ?? ''}`
          : '—';
      }),
    ]),
  );

  return { columns, rows };
}

// ─── Serialization ─────────────────────────────────────────────────────────

/**
 * Serialize a chart spec for embedding in `<script type="application/json">`.
 * Escaping `<` (plus the JS line separators) makes `</script>` injections
 * impossible even when a label contains HTML-like text.
 */
export function toJsonScript(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(new RegExp(String.fromCharCode(0x2028), 'g'), '\\u2028')
    .replace(new RegExp(String.fromCharCode(0x2029), 'g'), '\\u2029');
}
