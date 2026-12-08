/**
 * Client-side renderer for the interactive experiment figures.
 *
 * Charts are declared in MDX with plain data and serialized to a JSON spec.
 * This module draws that spec as responsive SVG with hover tooltips, linked
 * highlighting and sortable result tables. It intentionally has no external
 * charting dependency.
 */

import type { BarSpec, CartesianSpec, ChartSpec, ExperimentPoint } from '../utils/experiment';
import { formatNumber } from '../utils/format';
import { approximateTextWidth, type AxisScale, padDomain, ticksFor } from '../utils/plot';

const SVG_NS = 'http://www.w3.org/2000/svg';

type Attrs = Record<string, string | number>;

function svgNode(tag: string, attrs: Attrs = {}): SVGElement {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
  return node;
}

function addText(
  parent: SVGElement,
  x: number,
  y: number,
  content: string,
  attrs: Attrs = {},
): SVGTextElement {
  const node = svgNode('text', { x, y, ...attrs }) as SVGTextElement;
  node.textContent = content;
  parent.appendChild(node);
  return node;
}

// ─── Scales ────────────────────────────────────────────────────────────────

function scaleFn(
  type: AxisScale,
  domain: [number, number],
  range: [number, number],
): (value: number) => number {
  const [r0, r1] = range;

  if (type === 'log') {
    const d0 = Math.log10(domain[0]);
    const d1 = Math.log10(domain[1]);
    const span = d1 - d0 || 1;
    return (value: number) =>
      value > 0 ? r0 + ((Math.log10(value) - d0) / span) * (r1 - r0) : NaN;
  }

  const d0 = domain[0];
  const span = domain[1] - domain[0] || 1;
  return (value: number) => r0 + ((value - d0) / span) * (r1 - r0);
}

function extent(values: number[], scale: AxisScale): [number, number] | null {
  let min = Infinity;
  let max = -Infinity;

  for (const value of values) {
    if (!Number.isFinite(value)) continue;
    if (scale === 'log' && !(value > 0)) continue;
    min = Math.min(min, value);
    max = Math.max(max, value);
  }

  return min === Infinity ? null : [min, max];
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

// ─── Cartesian charts (line / scatter) ─────────────────────────────────────

function tooltipForPoint(spec: CartesianSpec, seriesName: string, point: ExperimentPoint): string {
  const lines = [
    seriesName,
    `${spec.xLabel ?? 'x'}: ${formatNumber(point.x, spec.format?.x, spec.format?.xDecimals)}`,
    `${spec.yLabel ?? 'y'}: ${formatNumber(point.y, spec.format?.y, spec.format?.yDecimals)}`,
  ];
  if (point.note) lines.push(point.note);
  return lines.join('\n');
}

function renderCartesian(
  svg: SVGElement,
  spec: CartesianSpec,
  width: number,
  height: number,
): void {
  const allPoints = spec.series.flatMap((series) => series.points);
  const xExtent = extent(
    allPoints.map((point) => point.x),
    spec.xScale,
  );
  const yExtent = extent(
    allPoints.map((point) => point.y),
    spec.yScale,
  );

  if (!xExtent || !yExtent) {
    addText(svg, width / 2, height / 2, 'No data', {
      class: 'exp-empty',
      'text-anchor': 'middle',
      'dominant-baseline': 'middle',
    });
    return;
  }

  const xDomain = spec.xDomain ?? padDomain(xExtent[0], xExtent[1], spec.xScale);
  const yDomain = spec.yDomain ?? padDomain(yExtent[0], yExtent[1], spec.yScale);

  const fmtX = (value: number) => formatNumber(value, spec.format?.x, spec.format?.xDecimals);
  const fmtY = (value: number) => formatNumber(value, spec.format?.y, spec.format?.yDecimals);

  const endLabelWidth = spec.endLabels
    ? Math.max(0, ...spec.series.map((series) => approximateTextWidth(series.name, 11.5) + 12))
    : 0;
  const pointLabelWidth = spec.labelPoints ? 54 : 0;

  const yTicks = ticksFor(spec.yScale, yDomain, width < 480 ? 4 : 5);
  const maxYTickWidth = Math.max(0, ...yTicks.map((tick) => approximateTextWidth(fmtY(tick), 11)));

  const margin = {
    top: 16,
    right: 18 + endLabelWidth + pointLabelWidth,
    bottom: spec.xLabel ? 48 : 36,
    left: Math.max(spec.yLabel ? 64 : 46, maxYTickWidth + 14),
  };

  const plotWidth = width - margin.left - margin.right;
  const plotHeight = height - margin.top - margin.bottom;
  if (plotWidth < 20 || plotHeight < 20) return;

  const plotLeft = margin.left;
  const plotTop = margin.top;
  const plotRight = plotLeft + plotWidth;
  const plotBottom = plotTop + plotHeight;

  const xScale = scaleFn(spec.xScale, xDomain, [plotLeft, plotRight]);
  const yScale = scaleFn(spec.yScale, yDomain, [plotBottom, plotTop]);

  const tickCount = width < 480 ? 4 : 5;
  const xTicks = ticksFor(spec.xScale, xDomain, tickCount);

  // Grid and axes -----------------------------------------------------------
  for (const tick of yTicks) {
    const y = yScale(tick);
    if (!Number.isFinite(y)) continue;
    svg.appendChild(
      svgNode('line', { x1: plotLeft, y1: y, x2: plotRight, y2: y, class: 'exp-grid' }),
    );
    addText(svg, plotLeft - 8, y, fmtY(tick), {
      class: 'exp-tick',
      'text-anchor': 'end',
      'dominant-baseline': 'middle',
    });
  }

  for (const tick of xTicks) {
    const x = xScale(tick);
    if (!Number.isFinite(x)) continue;
    addText(svg, x, plotBottom + 16, fmtX(tick), {
      class: 'exp-tick',
      'text-anchor': 'middle',
    });
  }

  svg.appendChild(
    svgNode('line', { x1: plotLeft, y1: plotTop, x2: plotLeft, y2: plotBottom, class: 'exp-axis' }),
  );
  svg.appendChild(
    svgNode('line', {
      x1: plotLeft,
      y1: plotBottom,
      x2: plotRight,
      y2: plotBottom,
      class: 'exp-axis',
    }),
  );

  if (spec.xLabel) {
    addText(svg, plotLeft + plotWidth / 2, height - 10, spec.xLabel, {
      class: 'exp-axis-title',
      'text-anchor': 'middle',
    });
  }

  if (spec.yLabel) {
    const cy = plotTop + plotHeight / 2;
    addText(svg, 15, cy, spec.yLabel, {
      class: 'exp-axis-title',
      'text-anchor': 'middle',
      transform: `rotate(-90 15 ${cy})`,
    });
  }

  // Reference line ----------------------------------------------------------
  if (spec.reference) {
    const refY = yScale(spec.reference.value);
    if (Number.isFinite(refY) && refY >= plotTop && refY <= plotBottom) {
      svg.appendChild(
        svgNode('line', {
          x1: plotLeft,
          y1: refY,
          x2: plotRight,
          y2: refY,
          class: 'exp-reference',
        }),
      );
      if (spec.reference.label) {
        addText(svg, plotRight - 2, refY - 6, spec.reference.label, {
          class: 'exp-reference-label',
          'text-anchor': 'end',
        });
      }
    }
  }

  // Series ------------------------------------------------------------------
  const labelBoxes: Array<{ left: number; top: number; width: number; height: number }> = [];

  for (const series of spec.series) {
    const seriesGroup = svgNode('g', { class: 'exp-series' });

    if (series.kind === 'line' || series.kind === 'line-points') {
      let path = '';
      let drawing = false;

      for (const point of series.points) {
        const x = xScale(point.x);
        const y = yScale(point.y);
        if (!Number.isFinite(x) || !Number.isFinite(y)) {
          drawing = false;
          continue;
        }
        path += `${drawing ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`;
        drawing = true;
      }

      if (path) {
        seriesGroup.appendChild(
          svgNode('path', {
            d: path,
            class: 'exp-line',
            stroke: series.color,
            ...(series.dashed ? { 'stroke-dasharray': '5 5' } : {}),
          }),
        );
      }
    }

    if (series.kind === 'points' || series.kind === 'line-points') {
      for (const point of series.points) {
        const x = xScale(point.x);
        const y = yScale(point.y);
        if (!Number.isFinite(x) || !Number.isFinite(y)) continue;

        const pick: Attrs = point.id ? { 'data-pick': point.id } : {};
        const tooltip = tooltipForPoint(spec, series.name, point);

        seriesGroup.appendChild(
          svgNode('circle', {
            cx: x,
            cy: y,
            r: 4,
            fill: series.color,
            class: 'exp-dot',
            ...pick,
          }),
        );

        if (spec.labelPoints && point.label) {
          const width = approximateTextWidth(point.label, 10.5);
          const height = 11;
          const fixedOffset = point.dx !== undefined || point.dy !== undefined;

          // Try right, below, left, above; keep labels inside the plot and
          // away from labels already placed. Authors can override with dx/dy.
          const candidates: Array<{ dx: number; dy: number; anchor: 'start' | 'middle' | 'end' }> =
            fixedOffset
              ? [{ dx: point.dx ?? 8, dy: point.dy ?? -9, anchor: 'start' }]
              : [
                  { dx: 8, dy: -9, anchor: 'start' },
                  { dx: 8, dy: 14, anchor: 'start' },
                  { dx: -8, dy: -9, anchor: 'end' },
                  { dx: -8, dy: 14, anchor: 'end' },
                  { dx: 0, dy: -13, anchor: 'middle' },
                  { dx: 0, dy: 18, anchor: 'middle' },
                ];

          let chosen = candidates[0];
          let chosenBox = { left: x + chosen.dx, top: y + chosen.dy - height, width, height };

          for (const candidate of candidates) {
            const left =
              candidate.anchor === 'start'
                ? x + candidate.dx
                : candidate.anchor === 'end'
                  ? x + candidate.dx - width
                  : x + candidate.dx - width / 2;
            const top = y + candidate.dy - height;
            const box = { left, top, width, height };
            const inside =
              left >= plotLeft &&
              left + width <= plotRight &&
              top >= plotTop &&
              top + height <= plotBottom;
            const overlaps = labelBoxes.some(
              (placed) =>
                !(
                  box.left + box.width + 2 < placed.left ||
                  placed.left + placed.width + 2 < box.left ||
                  box.top + box.height + 2 < placed.top ||
                  placed.top + placed.height + 2 < box.top
                ),
            );

            if (inside && !overlaps) {
              chosen = candidate;
              chosenBox = box;
              break;
            }
          }

          labelBoxes.push(chosenBox);

          addText(seriesGroup, x + chosen.dx, y + chosen.dy, point.label, {
            class: 'exp-point-label',
            'text-anchor': chosen.anchor,
            fill: series.color,
          });
        }

        seriesGroup.appendChild(
          svgNode('circle', {
            cx: x,
            cy: y,
            r: 11,
            class: 'exp-hit',
            'data-tip': tooltip,
            'data-color': series.color,
            ...pick,
          }),
        );
      }
    }

    if (spec.endLabels) {
      const last = [...series.points].reverse().find((point) => {
        const x = xScale(point.x);
        const y = yScale(point.y);
        return Number.isFinite(x) && Number.isFinite(y);
      });
      if (last) {
        const x = xScale(last.x);
        const y = yScale(last.y);
        addText(seriesGroup, x + 9, y + 3.5, series.name, {
          class: 'exp-series-label',
          fill: series.color,
        });
      }
    }

    svg.appendChild(seriesGroup);
  }
}

// ─── Bar charts ────────────────────────────────────────────────────────────

function renderBar(svg: SVGElement, spec: BarSpec, width: number, height: number): void {
  const values = spec.series.flatMap((series) => series.values).filter(Number.isFinite);

  if (values.length === 0 || spec.categories.length === 0) {
    addText(svg, width / 2, height / 2, 'No data', {
      class: 'exp-empty',
      'text-anchor': 'middle',
      'dominant-baseline': 'middle',
    });
    return;
  }

  const fmtValue = (value: number) =>
    `${formatNumber(value, spec.valueFormat, spec.valueDecimals)}${spec.suffix ?? ''}`;

  if (spec.orientation === 'horizontal') {
    renderHorizontalBar(svg, spec, width, height, values, fmtValue);
  } else {
    renderVerticalBar(svg, spec, width, height, values, fmtValue);
  }
}

function renderVerticalBar(
  svg: SVGElement,
  spec: BarSpec,
  width: number,
  height: number,
  values: number[],
  fmtValue: (value: number) => string,
): void {
  const yDomain: [number, number] =
    spec.yDomain ?? padDomain(Math.min(0, ...values), Math.max(0, ...values), 'linear');

  const yTicks = ticksFor('linear', yDomain, width < 480 ? 4 : 5);
  const maxYTickWidth = Math.max(
    0,
    ...yTicks.map((tick) => approximateTextWidth(fmtValue(tick), 11)),
  );

  const referenceLabelWidth = spec.reference?.label
    ? approximateTextWidth(spec.reference.label, 10.5) + 12
    : 0;
  const leftMargin = Math.max(spec.yLabel ? 64 : 46, maxYTickWidth + 14);
  const rightMargin = 18 + referenceLabelWidth;
  const approximateBand = (width - leftMargin - rightMargin) / Math.max(1, spec.categories.length);
  // Rotate when horizontal labels would collide on a narrow canvas.
  const maxCategoryText = Math.max(
    ...spec.categories.map((category) => approximateTextWidth(category, 11)),
  );
  const rotateLabels = spec.categories.length > 2 && maxCategoryText > approximateBand - 6;

  const margin = {
    top: 22,
    right: rightMargin,
    bottom: rotateLabels ? 68 : spec.xLabel ? 48 : 36,
    left: leftMargin,
  };

  const plotWidth = width - margin.left - margin.right;
  const plotHeight = height - margin.top - margin.bottom;
  if (plotWidth < 20 || plotHeight < 20) return;

  const plotLeft = margin.left;
  const plotTop = margin.top;
  const plotRight = plotLeft + plotWidth;
  const plotBottom = plotTop + plotHeight;

  const yScale = scaleFn('linear', yDomain, [plotBottom, plotTop]);
  const zeroY = clamp(yScale(0), plotTop, plotBottom);

  for (const tick of yTicks) {
    const y = yScale(tick);
    if (!Number.isFinite(y)) continue;
    svg.appendChild(
      svgNode('line', { x1: plotLeft, y1: y, x2: plotRight, y2: y, class: 'exp-grid' }),
    );
    addText(svg, plotLeft - 8, y, fmtValue(tick), {
      class: 'exp-tick',
      'text-anchor': 'end',
      'dominant-baseline': 'middle',
    });
  }

  svg.appendChild(
    svgNode('line', { x1: plotLeft, y1: plotTop, x2: plotLeft, y2: plotBottom, class: 'exp-axis' }),
  );
  svg.appendChild(
    svgNode('line', {
      x1: plotLeft,
      y1: plotBottom,
      x2: plotRight,
      y2: plotBottom,
      class: 'exp-axis',
    }),
  );

  if (spec.xLabel) {
    addText(svg, plotLeft + plotWidth / 2, height - 8, spec.xLabel, {
      class: 'exp-axis-title',
      'text-anchor': 'middle',
    });
  }

  if (spec.yLabel) {
    const cy = plotTop + plotHeight / 2;
    addText(svg, 15, cy, spec.yLabel, {
      class: 'exp-axis-title',
      'text-anchor': 'middle',
      transform: `rotate(-90 15 ${cy})`,
    });
  }

  if (spec.reference) {
    const refY = yScale(spec.reference.value);
    if (Number.isFinite(refY) && refY >= plotTop && refY <= plotBottom) {
      svg.appendChild(
        svgNode('line', {
          x1: plotLeft,
          y1: refY,
          x2: plotRight,
          y2: refY,
          class: 'exp-reference',
        }),
      );
      if (spec.reference.label) {
        addText(svg, plotRight + 7, refY + 3.5, spec.reference.label, {
          class: 'exp-reference-label',
          'text-anchor': 'start',
          'dominant-baseline': 'middle',
        });
      }
    }
  }

  const band = plotWidth / spec.categories.length;
  const innerPad = Math.min(band * 0.18, 18);
  const groupWidth = band - innerPad * 2;
  const seriesCount = Math.max(1, spec.series.length);
  const barGap = seriesCount > 1 ? 2 : 0;
  const barWidth = Math.max(1, (groupWidth - barGap * (seriesCount - 1)) / seriesCount);
  // On narrow screens a value label is wider than its bar, so printed values
  // collide with neighbours. Keep them for wide bars; tooltips cover the rest.
  const showValueLabels = spec.showValues && barWidth >= 28;

  spec.categories.forEach((category, categoryIndex) => {
    const center = plotLeft + band * categoryIndex + band / 2;

    spec.series.forEach((series, seriesIndex) => {
      const value = series.values[categoryIndex];
      if (typeof value !== 'number' || !Number.isFinite(value)) return;

      const valueY = yScale(value);
      if (!Number.isFinite(valueY)) return;

      const barX = plotLeft + band * categoryIndex + innerPad + seriesIndex * (barWidth + barGap);
      const barY = Math.min(zeroY, valueY);
      const barHeight = Math.max(1, Math.abs(zeroY - valueY));

      const bar = svgNode('rect', {
        x: barX,
        y: barY,
        width: barWidth,
        height: barHeight,
        rx: Math.min(3, barWidth / 2),
        fill: series.color,
        class: 'exp-bar',
        'data-tip': [series.name, category, fmtValue(value)].join('\n'),
        'data-color': series.color,
      });
      svg.appendChild(bar);

      if (showValueLabels) {
        const labelY = value >= 0 ? barY - 5 : barY + barHeight + 11;
        addText(svg, barX + barWidth / 2, labelY, fmtValue(value), {
          class: 'exp-value-label',
          'text-anchor': 'middle',
        });
      }
    });

    if (rotateLabels) {
      addText(svg, center, plotBottom + 14, category, {
        class: 'exp-tick',
        'text-anchor': 'end',
        transform: `rotate(-32 ${center} ${plotBottom + 14})`,
      });
    } else {
      addText(svg, center, plotBottom + 17, category, {
        class: 'exp-tick',
        'text-anchor': 'middle',
      });
    }
  });
}

function renderHorizontalBar(
  svg: SVGElement,
  spec: BarSpec,
  width: number,
  height: number,
  values: number[],
  fmtValue: (value: number) => string,
): void {
  const xDomain: [number, number] =
    spec.yDomain ?? padDomain(Math.min(0, ...values), Math.max(0, ...values), 'linear');

  const xTicks = ticksFor('linear', xDomain, width < 480 ? 4 : 5);
  const maxCategoryWidth = Math.max(
    0,
    ...spec.categories.map((category) => approximateTextWidth(category, 11)),
  );
  const maxValueLabelWidth = spec.showValues
    ? Math.max(0, ...values.map((value) => approximateTextWidth(fmtValue(value), 10.5)))
    : 0;

  const referenceLabelTop = spec.reference?.label ? 30 : 14;

  const margin = {
    top: referenceLabelTop,
    right: 18 + maxValueLabelWidth,
    bottom: spec.xLabel ? 48 : 36,
    left: clamp(maxCategoryWidth + 16, 56, 170),
  };

  const plotWidth = width - margin.left - margin.right;
  const plotHeight = height - margin.top - margin.bottom;
  if (plotWidth < 20 || plotHeight < 20) return;

  const plotLeft = margin.left;
  const plotTop = margin.top;
  const plotRight = plotLeft + plotWidth;
  const plotBottom = plotTop + plotHeight;

  const xScale = scaleFn('linear', xDomain, [plotLeft, plotRight]);
  const zeroX = clamp(xScale(0), plotLeft, plotRight);

  for (const tick of xTicks) {
    const x = xScale(tick);
    if (!Number.isFinite(x)) continue;
    svg.appendChild(
      svgNode('line', { x1: x, y1: plotTop, x2: x, y2: plotBottom, class: 'exp-grid' }),
    );
    addText(svg, x, plotBottom + 16, fmtValue(tick), {
      class: 'exp-tick',
      'text-anchor': 'middle',
    });
  }

  svg.appendChild(
    svgNode('line', { x1: plotLeft, y1: plotTop, x2: plotLeft, y2: plotBottom, class: 'exp-axis' }),
  );
  svg.appendChild(
    svgNode('line', {
      x1: plotLeft,
      y1: plotBottom,
      x2: plotRight,
      y2: plotBottom,
      class: 'exp-axis',
    }),
  );

  if (spec.xLabel) {
    addText(svg, plotLeft + plotWidth / 2, height - 8, spec.xLabel, {
      class: 'exp-axis-title',
      'text-anchor': 'middle',
    });
  }

  if (spec.reference) {
    const refX = xScale(spec.reference.value);
    if (Number.isFinite(refX) && refX >= plotLeft && refX <= plotRight) {
      svg.appendChild(
        svgNode('line', {
          x1: refX,
          y1: plotTop,
          x2: refX,
          y2: plotBottom,
          class: 'exp-reference',
        }),
      );
      if (spec.reference.label) {
        const nearRight = refX > plotRight - 60;
        addText(svg, refX + (nearRight ? -4 : 4), margin.top - 9, spec.reference.label, {
          class: 'exp-reference-label',
          'text-anchor': nearRight ? 'end' : 'start',
          'dominant-baseline': 'middle',
        });
      }
    }
  }

  const band = plotHeight / spec.categories.length;
  const innerPad = Math.min(band * 0.18, 9);
  const groupHeight = band - innerPad * 2;
  const seriesCount = Math.max(1, spec.series.length);
  const barGap = seriesCount > 1 ? 2 : 0;
  const barHeight = Math.max(1, (groupHeight - barGap * (seriesCount - 1)) / seriesCount);

  spec.categories.forEach((category, categoryIndex) => {
    const centerY = plotTop + band * categoryIndex + band / 2;

    addText(svg, plotLeft - 10, centerY, category, {
      class: 'exp-tick',
      'text-anchor': 'end',
      'dominant-baseline': 'middle',
    });

    spec.series.forEach((series, seriesIndex) => {
      const value = series.values[categoryIndex];
      if (typeof value !== 'number' || !Number.isFinite(value)) return;

      const valueX = xScale(value);
      if (!Number.isFinite(valueX)) return;

      const barY = plotTop + band * categoryIndex + innerPad + seriesIndex * (barHeight + barGap);
      const barX = Math.min(zeroX, valueX);
      const barWidth = Math.max(1, Math.abs(valueX - zeroX));

      svg.appendChild(
        svgNode('rect', {
          x: barX,
          y: barY,
          width: barWidth,
          height: barHeight,
          rx: Math.min(3, barHeight / 2),
          fill: series.color,
          class: 'exp-bar',
          'data-tip': [series.name, category, fmtValue(value)].join('\n'),
          'data-color': series.color,
        }),
      );

      if (spec.showValues) {
        const labelX = value >= 0 ? barX + barWidth + 5 : barX - 5;
        addText(svg, labelX, barY + barHeight / 2 + 3.5, fmtValue(value), {
          class: 'exp-value-label',
          'text-anchor': value >= 0 ? 'start' : 'end',
        });
      }
    });
  });
}

// ─── Tooltip ───────────────────────────────────────────────────────────────

function ensureTooltip(canvas: HTMLElement): HTMLDivElement {
  let tooltip = canvas.querySelector<HTMLDivElement>(':scope > .exp-tooltip');
  if (!tooltip) {
    tooltip = document.createElement('div');
    tooltip.className = 'exp-tooltip';
    tooltip.setAttribute('role', 'tooltip');
    canvas.appendChild(tooltip);
  }
  return tooltip;
}

function fillTooltip(tooltip: HTMLElement, text: string, color: string | null): void {
  tooltip.textContent = '';

  const [title, ...rest] = text.split('\n');
  const head = document.createElement('div');
  head.className = 'exp-tip-head';

  if (color) {
    const dot = document.createElement('span');
    dot.className = 'exp-tip-dot';
    dot.style.backgroundColor = color;
    head.appendChild(dot);
  }

  const label = document.createElement('span');
  label.textContent = title ?? '';
  head.appendChild(label);
  tooltip.appendChild(head);

  for (const line of rest) {
    const row = document.createElement('div');
    row.className = 'exp-tip-line';
    row.textContent = line;
    tooltip.appendChild(row);
  }
}

function positionTooltip(tooltip: HTMLElement, x: number, y: number): void {
  tooltip.style.left = '0px';
  tooltip.style.top = '0px';
  const rect = tooltip.getBoundingClientRect();
  const left = clamp(x + 14, 8, window.innerWidth - rect.width - 8);
  const top = clamp(y + 14, 8, window.innerHeight - rect.height - 8);
  tooltip.style.left = `${left}px`;
  tooltip.style.top = `${top}px`;
}

// ─── Rendering lifecycle ───────────────────────────────────────────────────

function renderCanvas(canvas: HTMLElement): void {
  const specScript = canvas.querySelector<HTMLScriptElement>(':scope > script.exp-spec');
  if (!specScript?.textContent) return;

  let spec: ChartSpec;
  try {
    spec = JSON.parse(specScript.textContent) as ChartSpec;
  } catch (error) {
    console.warn('[experiments] Could not parse chart spec', error);
    return;
  }

  const width = Math.floor(canvas.clientWidth);
  const height = Math.floor(canvas.clientHeight) || spec.height;
  if (width < 40 || height < 40) return;

  canvas.querySelector(':scope > svg.exp-svg')?.remove();

  const svg = svgNode('svg', {
    class: 'exp-svg',
    viewBox: `0 0 ${width} ${height}`,
    width,
    height,
    'aria-hidden': 'true',
    focusable: 'false',
  });

  if (spec.kind === 'bar') {
    renderBar(svg, spec, width, height);
  } else {
    renderCartesian(svg, spec, width, height);
  }

  canvas.prepend(svg);
  ensureTooltip(canvas);
}

function setupCanvas(canvas: HTMLElement): void {
  if (canvas.dataset.expBound === '1') return;
  canvas.dataset.expBound = '1';

  let frame = 0;
  const schedule = () => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      renderCanvas(canvas);
    });
  };

  const observer = new ResizeObserver(schedule);
  observer.observe(canvas);

  const tooltip = ensureTooltip(canvas);

  const findHit = (target: EventTarget | null): Element | null =>
    target instanceof Element ? target.closest('[data-tip]') : null;

  canvas.addEventListener('pointerover', (event) => {
    const hit = findHit(event.target);
    if (!hit) return;
    const text = hit.getAttribute('data-tip');
    if (!text) return;
    fillTooltip(tooltip, text, hit.getAttribute('data-color'));
    tooltip.classList.add('is-visible');
    positionTooltip(tooltip, event.clientX, event.clientY);
  });

  canvas.addEventListener('pointermove', (event) => {
    if (!tooltip.classList.contains('is-visible')) return;
    if (findHit(event.target)) positionTooltip(tooltip, event.clientX, event.clientY);
  });

  canvas.addEventListener('pointerout', (event) => {
    const hit = findHit(event.target);
    if (!hit) return;
    const next = event.relatedTarget;
    if (next instanceof Node && hit.contains(next)) return;
    tooltip.classList.remove('is-visible');
  });

  canvas.addEventListener('pointerleave', () => {
    tooltip.classList.remove('is-visible');
  });

  schedule();
}

// ─── Linked selection across charts and tables ─────────────────────────────

const pinned = new Map<string, string>();

function applyPick(group: string, pick: string | null): void {
  document.querySelectorAll<HTMLElement>('[data-exp-link]').forEach((root) => {
    if (root.dataset.expLink !== group) return;

    const active = pick !== null;
    root.classList.toggle('is-picking', active);

    root.querySelectorAll<HTMLElement>('[data-pick]').forEach((node) => {
      node.classList.toggle('is-picked', active && node.dataset.pick === pick);
    });
  });
}

function pickContext(target: EventTarget | null): { group: string; pick: string } | null {
  if (!(target instanceof Element)) return null;

  const pickNode = target.closest<HTMLElement>('[data-pick]');
  if (!pickNode) return null;

  const root = pickNode.closest<HTMLElement>('[data-exp-link]');
  const group = root?.dataset.expLink;
  const pick = pickNode.dataset.pick;
  if (!group || !pick) return null;

  return { group, pick };
}

function initLinkedSelection(): void {
  if (document.documentElement.dataset.expPicksBound === '1') return;
  document.documentElement.dataset.expPicksBound = '1';

  document.addEventListener('pointerover', (event) => {
    const context = pickContext(event.target);
    if (context) applyPick(context.group, context.pick);
  });

  document.addEventListener('pointerout', (event) => {
    const context = pickContext(event.target);
    if (!context) return;

    const next = pickContext(event.relatedTarget);
    if (next?.group === context.group) return;

    applyPick(context.group, pinned.get(context.group) ?? null);
  });

  document.addEventListener('click', (event) => {
    const context = pickContext(event.target);
    if (!context) return;

    if (pinned.get(context.group) === context.pick) pinned.delete(context.group);
    else pinned.set(context.group, context.pick);

    applyPick(context.group, pinned.get(context.group) ?? null);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    pinned.clear();
    document.querySelectorAll<HTMLElement>('[data-exp-link]').forEach((root) => {
      root.classList.remove('is-picking');
      root.querySelectorAll<HTMLElement>('[data-pick]').forEach((node) => {
        node.classList.remove('is-picked');
      });
    });
  });
}

// ─── View switching and table sorting ──────────────────────────────────────

function initViewControls(root: ParentNode): void {
  root.querySelectorAll<HTMLElement>('.exp-seg').forEach((segmented) => {
    if (segmented.dataset.expBound === '1') return;
    segmented.dataset.expBound = '1';

    const figure = segmented.closest<HTMLElement>('.exp-figure');
    if (!figure) return;

    const buttons = [...segmented.querySelectorAll<HTMLButtonElement>('[data-exp-view-button]')];

    buttons.forEach((button) => {
      button.addEventListener('click', () => {
        const active = Number(button.dataset.expViewButton);

        buttons.forEach((candidate) => {
          candidate.setAttribute(
            'aria-pressed',
            String(Number(candidate.dataset.expViewButton) === active),
          );
        });

        figure.querySelectorAll<HTMLElement>('.exp-view').forEach((view) => {
          view.hidden = Number(view.dataset.expViewIndex) !== active;
        });
      });
    });
  });
}

function initSorting(root: ParentNode): void {
  root.querySelectorAll<HTMLTableElement>('table[data-exp-sortable]').forEach((table) => {
    if (table.dataset.expBound === '1') return;
    table.dataset.expBound = '1';

    const tbody = table.tBodies[0];
    if (!tbody) return;

    const buttons = [...table.querySelectorAll<HTMLButtonElement>('.exp-sort')];

    buttons.forEach((button, columnIndex) => {
      button.addEventListener('click', () => {
        const current = button.dataset.expDirection;
        const direction =
          current === 'desc'
            ? 'asc'
            : current === 'asc'
              ? 'desc'
              : button.dataset.expType === 'number'
                ? 'desc'
                : 'asc';

        buttons.forEach((candidate) => {
          const header = candidate.closest('th');
          if (candidate !== button) {
            candidate.dataset.expDirection = '';
            header?.setAttribute('aria-sort', 'none');
          }
        });

        button.dataset.expDirection = direction;
        button
          .closest('th')
          ?.setAttribute('aria-sort', direction === 'asc' ? 'ascending' : 'descending');

        const rows = [...tbody.rows];

        rows.sort((left, right) => {
          const a =
            left.cells[columnIndex]?.dataset.value ?? left.cells[columnIndex]?.textContent ?? '';
          const b =
            right.cells[columnIndex]?.dataset.value ?? right.cells[columnIndex]?.textContent ?? '';
          const aNumber = Number(a);
          const bNumber = Number(b);

          if (Number.isFinite(aNumber) && Number.isFinite(bNumber)) {
            return direction === 'asc' ? aNumber - bNumber : bNumber - aNumber;
          }

          return direction === 'asc' ? a.localeCompare(b) : b.localeCompare(a);
        });

        rows.forEach((row) => tbody.appendChild(row));
      });
    });
  });
}

// ─── Entry point ───────────────────────────────────────────────────────────

function init(root: ParentNode = document): void {
  root.querySelectorAll<HTMLElement>('.exp-canvas[data-exp-chart]').forEach(setupCanvas);
  initViewControls(root);
  initSorting(root);
  initLinkedSelection();
}

init();
document.addEventListener('astro:page-load', () => init());

// Re-render once webfonts settle so label margins use final text metrics.
document.fonts?.ready.then(() => {
  document.querySelectorAll<HTMLElement>('.exp-canvas[data-exp-chart]').forEach((canvas) => {
    if (canvas.dataset.expBound === '1') renderCanvas(canvas);
  });
});
