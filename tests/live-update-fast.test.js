import './support/full-build.js';
import { container } from './support/headless-dom.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createChart, CandlestickSeries, HistogramSeries } from '../src/index.js';

/**
 * A live price changes the last bar or opens one after it, and only that end of the chart is worked out again: a
 * price on 200,000 minute bars rebuilt the whole index and every merged level, 31 ms where a frame has 16. What it
 * leaves must be what a whole rebuild leaves.
 */

const bars = (count, from = 0) => Array.from({ length: count }, (_, index) => {
    const close = 100 + Math.sin((from + index) / 7) * 5;

    return { time: 1_700_000_000 + (from + index) * 60, open: close - 0.2, high: close + 0.5, low: close - 0.5, close };
});

function chartWith(data) {
    const chart = createChart(container(), { width: 800, height: 400, timeScale: { enableConflation: true } });
    const candles = chart.addSeries(CandlestickSeries, {});
    const volume = chart.addSeries(HistogramSeries, { priceScaleId: 'v' });
    candles.setData(data);
    volume.setData(data.map(({ time }) => ({ time, value: 1 })));

    return { chart, candles, volume };
}

/** The index, each series' points by index and their merged levels, as plain values. */
function state(chart) {
    const internal = chart._internal;

    return {
        timeIndex: [...internal.timeIndex],
        series: internal.allSeries.map((series) => ({
            // Array.from: a slot left empty and one set to undefined are the same gap.
            byIndex: Array.from(series.byIndex, (point) => point && [point.ts, point.open, point.high, point.low, point.close, point.value]),
            levels: (series.conflation ?? []).map((level) => [level.step, Array.from(level.points, (point) => point && [point.ts, point.open, point.high, point.low, point.close, point.value])]),
        })),
    };
}

test('a price that moves the last bar leaves what a whole rebuild leaves', () => {
    const data = bars(1000);
    const { chart, candles } = chartWith(data);
    const moved = { ...data.at(-1), high: 200, close: 199 };

    candles.update(moved);

    const fresh = chartWith([...data.slice(0, -1), moved]);
    assert.deepEqual(state(chart), state(fresh.chart));
});

test('a bar opened after the last leaves what a whole rebuild leaves, other series given a gap there', () => {
    const data = bars(1000);
    const { chart, candles } = chartWith(data);
    const [next] = bars(1, 1000);

    candles.update(next);

    const fresh = chartWith(data);
    fresh.candles.setData([...data, next]);
    assert.deepEqual(state(chart), state(fresh.chart));
});

test('a bar before the last is put in its place by a whole rebuild, as before', () => {
    const data = bars(200);
    const { chart, candles } = chartWith(data);

    candles.update({ ...data[100], close: 50, low: 49 });

    assert.equal(chart._internal.allSeries[0].byIndex[100].close, 50);
});

test('a live price on 200,000 bars costs a small part of a frame', () => {
    const data = bars(200_000);
    const { chart, candles } = chartWith(data);
    const last = data.at(-1);

    const started = performance.now();
    for (let tick = 0; tick < 50; tick++) {
        candles.update({ ...last, close: last.close + tick / 100 });
    }
    const each = (performance.now() - started) / 50;

    assert.ok(each < 2, `${each.toFixed(2)} ms a price`);
    chart.remove();
});

test('a bar opened while the reader is scrolled back leaves the bars they are reading where they were', () => {
    const data = bars(1000);
    const { chart, candles } = chartWith(data);
    const timeScale = chart.timeScale();

    timeScale.scrollToPosition(-100);
    const before = timeScale.getVisibleRange().from;

    candles.update(bars(1, 1000)[0]);

    assert.equal(timeScale.getVisibleRange().from, before, 'the first bar on screen moved when a bar opened');
    chart.remove();
});
