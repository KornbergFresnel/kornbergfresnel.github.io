# Experiment figures

Reusable MDX components for publishing experiment results with the interactive patterns
from the FAR-1 blog: hover tooltips, segmented data views, linked highlighting across
charts and tables, and a "Show the numbers" disclosure.

All figures are dependency-free. Data is declared as plain props at build time, serialized
into a JSON spec, and drawn as responsive SVG by a small shared client script
(`src/scripts/experiments.ts`).

---

## Quick start

1. Add `experiments: true` to the post frontmatter. This widens the post container to
   1120px while keeping body text at a 65ch measure, so figures get room without long lines.
2. Import the components you need in MDX.
3. Pass data as props. Markdown children become the figure caption.

Keep figures at the top level of the MDX body — the wide breakout applies to direct
children of `#post-content`. Wrapping a figure in an extra `<div>` constrains it to the
reading column.

```mdx
---
title: 'My experiment post'
date: 2026-12-08
experiments: true
---

import LineChart from '@components/experiments/LineChart.astro';

<LineChart
  title="Validation loss"
  xLabel="Training tokens"
  yLabel="Loss"
  xScale="log"
  series={[
    {
      name: 'Ours',
      points: [
        { x: 1e9, y: 2.81 },
        { x: 1e10, y: 2.54 },
      ],
    },
    {
      name: 'Baseline',
      points: [
        { x: 1e9, y: 2.94 },
        { x: 1e10, y: 2.71 },
      ],
    },
  ]}
>
  **Validation loss.** Hover a point for exact values.
</LineChart>
```

A complete copyable example lives in
`src/content/posts/interactive-experiment-template.mdx` (draft).

---

## Components

| Component      | Use for                                                    |
| -------------- | ---------------------------------------------------------- |
| `LineChart`    | scaling laws, loss curves, continuous ablations            |
| `ScatterChart` | Pareto / cost-vs-performance plots, labeled model families |
| `BarChart`     | benchmark comparisons, grouped or horizontal bars          |
| `ResultsTable` | sortable result tables with optional linked highlighting   |
| `MetricGrid`   | a few headline numbers (speedups, win rates, coverage)     |

### Shared props

| Prop          | Type                       | Notes                                            |
| ------------- | -------------------------- | ------------------------------------------------ |
| `title`       | `string`                   | Figure title (sans, small)                       |
| `kicker`      | `string`                   | Uppercase label above the title                  |
| `caption`     | `string`                   | Plain-text caption; Markdown children are better |
| `link`        | `string`                   | Shared id for linked highlighting across figures |
| `showNumbers` | `boolean` (default `true`) | Adds the "Show the numbers" table                |
| `legend`      | `boolean` (default `true`) | Show the series legend                           |
| `height`      | `number`                   | Plot height in px (line/scatter default 340)     |
| `class`       | `string`                   | Extra class on the figure                        |

Charts accept either `series` (one view) or `views` (an array of datasets behind a
segmented control). Each view has a `label` and its own `series`. The legend is built from
the first view, so keep series names, order and colors consistent across views.

### LineChart / ScatterChart

```ts
interface ExperimentSeries {
  name: string;
  color?: string; // defaults to the seven-color palette
  dashed?: boolean;
  kind?: 'line' | 'points' | 'line-points';
  points: ExperimentPoint[];
}

interface ExperimentPoint {
  x: number;
  y: number;
  id?: string; // enables linked highlighting
  label?: string; // inline label when `labelPoints` is set
  note?: string; // extra tooltip line
  dx?: number; // label offset in px
  dy?: number;
}
```

Extra props: `xLabel`, `yLabel`, `xScale` / `yScale` (`'linear' | 'log'`), `xDomain`,
`yDomain`, `format` (`{ x, y, xDecimals, yDecimals }`), `endLabels` (series name at the
last point), `labelPoints` (scatter), `reference` (`{ value, label }`).

Figures are tuned for tens to a few hundred points per series — every point is an SVG node
and has an 11px hit target for its tooltip.

### BarChart

```ts
interface BarSeries {
  name: string;
  values: number[]; // one value per category
  color?: string;
}
```

Extra props: `categories`, `orientation` (`'vertical' | 'horizontal'`), `showValues`,
`valueFormat`, `valueDecimals`, `suffix` (e.g. `'×'`, appended to values and ticks),
`yDomain`, `reference`. For horizontal bars the value axis is still `yDomain`/`xLabel`;
category labels are drawn on the left.

### ResultsTable

```ts
interface Column {
  key: string;
  label: string;
  align?: 'left' | 'center' | 'right';
  format?: 'auto' | 'number' | 'compact' | 'percent' | 'scientific';
  decimals?: number;
  signed?: boolean; // prefix positive values with '+'
  suffix?: string; // appended to the value (e.g. ' pp')
  better?: 'higher' | 'lower'; // highlights the best numeric cell
}

interface Row {
  id?: string; // enables linked highlighting
  [key: string]: string | number | undefined;
}
```

Click a header to sort. Rows with an `id` participate in linked highlighting when they
share a `link` with a chart.

### MetricGrid

```ts
interface Metric {
  label: string;
  value: string; // pre-formatted, e.g. '16.8×', '>10%'
  sub?: string;
  tone?: 'up' | 'down' | 'neutral';
}
```

---

## Linked highlighting

Give a chart and a table the same `link` and matching point/row `id`s. Hovering a point
dims the other points and highlights the matching row; hovering a row does the reverse.
Click to pin the selection, click again (or press `Escape`) to release it.

```mdx
<ScatterChart
  link="pareto"
  series={[{ name: 'Ours', points: [{ id: 'ours-b', x: 3.2, y: 52.4 }] }]}
/>

<ResultsTable
  link="pareto"
  columns={[{ key: 'model', label: 'Model' }]}
  rows={[{ id: 'ours-b', model: 'Ours-B' }]}
/>
```

Link ids are scoped per post page; two posts can reuse the same name.

---

## Number formats

`format` presets are shared by axes, tooltips and the numbers table:

- `auto` — compact for big values (`12.3k`), scientific for tiny ones, 3 decimals otherwise
- `number` — grouped decimal
- `compact` — SI suffix
- `percent` — appends `%` to the value (percentage points, not fractions)
- `scientific` — exponential

Set `format: { x: 'compact', y: 'number' }` to format axes independently.

---

## Theming

The palette and surfaces are CSS custom properties defined in
`src/styles/experiments.css`:

- `--exp-s1` … `--exp-s7` — categorical series colors (light/dark variants)
- `--exp-surface`, `--exp-surface-2`, `--exp-rule`, `--exp-grid`, `--exp-axis`
- `--exp-ink`, `--exp-ink-2`, `--exp-muted`
- `--exp-up`, `--exp-down` — metric tones

Override them on `.exp-figure` in a post (or globally in the stylesheet) to re-theme every
figure. Charts respond to the site's `[data-theme='dark']` toggle automatically.

---

## Adding a new figure type

1. Add the serialized spec type and a builder in `src/utils/experiment.ts`.
2. Render the spec in `src/scripts/experiments.ts` (both the browser and build-time
   helpers share the same formatting utilities).
3. Create a `.astro` component that wraps `ChartFrame.astro`, passes a `legend`, and
   includes a `NumbersTable` for the disclosure.
4. Reference it from MDX via `@components/experiments/YourChart.astro`.
