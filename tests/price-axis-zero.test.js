import './support/full-build.js';
import { container } from './support/headless-dom.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createChart, CandlestickSeries, HistogramSeries } from '../src/index.js';

/**
 * A price axis never labels prices below zero that none of the prices reach. A stock's whole history (MSFT's
 * months, AAPL's from $0.12 in 1980) was labelled down to -50.00 and -0.10: the 12% margin under the lowest price
 * reached past zero. Over prices none of which is below zero, the margin now stops at zero; prices far from zero
 * keep all of it; and a range the reader has dragged to is theirs.
 */

const DAY = 86400;

function chartOf(closes) {
    const chart = createChart(container(), { width: 800, height: 400 });
    chart.addSeries(CandlestickSeries, {}).setData(closes.map((close, index) => ({
        time: 1_000_000_000 + index * DAY,
        open: close,
        high: close * 1.02,
        low: close * 0.98,
        close,
    })));
    chart.timeScale().fitContent();
    chart._internal.render();

    return chart;
}

const scaleOf = (chart) => chart._internal.panes[0].priceScale;
const bottomPrice = (chart) => scaleOf(chart).yToPrice(scaleOf(chart).bottom);

test('a history from $0.12 to $350 is not labelled below zero', () => {
    const chart = chartOf(Array.from({ length: 200 }, (_, index) => 0.12 * (350 / 0.12) ** (index / 199)));

    assert.ok(bottomPrice(chart) >= -1e-9, `the axis reaches ${bottomPrice(chart)}`);
    assert.ok(scaleOf(chart).ticks().every((tick) => tick.price >= 0), 'a tick below zero');
});

test('prices far from zero keep the whole margin under them', () => {
    const chart = chartOf(Array.from({ length: 60 }, (_, index) => 100 + index * 40 / 59));
    const scale = scaleOf(chart);

    assert.equal(scale.bottomMargin(), scale.options.scaleMargins.bottom);
});

test('a range the reader dragged to goes below zero if they take it there', () => {
    const chart = chartOf(Array.from({ length: 60 }, (_, index) => 1 + index));
    const pane = chart._internal.panes[0];

    pane.autoScale = false;
    pane.manualRange = { min: -20, max: 40 };
    chart._internal.render();

    assert.ok(bottomPrice(chart) < -20, 'a dragged range was held above zero');
});

test('a series with prices below zero is ranged as it always was', () => {
    const chart = createChart(container(), { width: 800, height: 400 });
    chart.addSeries(HistogramSeries, {}).setData(Array.from({ length: 40 }, (_, index) => ({
        time: 1_000_000_000 + index * DAY,
        value: index % 2 ? 5 : -5,
    })));
    chart.timeScale().fitContent();
    chart._internal.render();

    assert.equal(scaleOf(chart).bottomMargin(), scaleOf(chart).options.scaleMargins.bottom);
});

test('a label a primitive puts on the price axis widens the axis to fit it, also when it grows later', () => {
    const chart = createChart(container(), { width: 800, height: 400 });
    const series = chart.addSeries(CandlestickSeries, {});
    series.setData(Array.from({ length: 40 }, (_, index) => ({ time: 1_000_000_000 + index * DAY, open: 351, high: 352, low: 350, close: 351.5 })));
    chart._internal.render();
    const before = chart._internal.priceAxisWidth;

    let text = '';
    let update = () => {};
    series.attachPrimitive({
        attached: ({ requestUpdate }) => { update = requestUpdate; },
        priceAxisViews: () => [{ coordinate: () => 100, text: () => text, textColor: () => '#fff', backColor: () => '#f00', visible: () => text !== '' }],
    });
    chart._internal.render();
    assert.equal(chart._internal.priceAxisWidth, before, 'an empty label widened the axis');

    // The headless page measures 7px a character: "04:32:51" is wider than the axis's "352.00".
    text = '04:32:51 left';
    update();
    chart._internal.ensureLayout();
    assert.ok(chart._internal.priceAxisWidth >= text.length * 7, `the axis (${chart._internal.priceAxisWidth}px) cuts off the label`);
});
