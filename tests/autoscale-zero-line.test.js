import './support/full-build.js';
import { container } from './support/headless-dom.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createChart, AreaSeries, HistogramSeries, LineSeries } from '../src/index.js';

/**
 * A scale fitting itself over values none of which is below zero stops its bottom margin at zero (no -0.10 on an
 * axis of prices). A line whose lowest value is exactly 0 — the financials' dividends, buybacks or debt at 0 — still
 * keeps the few pixels it needs under it to be drawn whole, where it sat on the plot's bottom edge, half cut off.
 * Columns stand on the bottom edge, as TradingView's volume does.
 */

const values = [0, 0, 0, 2, 4, 6, 8, 10];
const data = values.map((value, n) => ({ time: 1_700_000_000 + n * 86400, value }));

function drawn(definition, options = {}) {
    const chart = createChart(container(), { width: 600, height: 300 });
    chart.addSeries(definition, options).setData(data);
    chart._internal.render();

    return { chart, scale: chart._internal.panes[0].priceScale };
}

for (const [name, definition, width] of [['a line', LineSeries, 2], ['an area', AreaSeries, 2], ['a thick line', LineSeries, 4]]) {
    test(`${name} at 0 is drawn whole above the plot's bottom edge`, () => {
        const { chart, scale } = drawn(definition, { lineWidth: width });
        const room = scale.bottom - scale.priceToY(0);

        assert.ok(room >= width / 2 + 1, `0 sits ${room}px above the bottom edge for a ${width}px line`);
        // A few pixels, not the whole margin: room for no label below zero.
        assert.ok(room <= width / 2 + 3, `0 sits ${room}px above the bottom edge`);
        chart.remove();
    });
}

test('columns from 0 stand on the bottom edge', () => {
    const { chart, scale } = drawn(HistogramSeries);

    assert.equal(scale.priceToY(0), scale.bottom);
    chart.remove();
});

test('a line whose lowest value is far from zero keeps the whole margin', () => {
    const chart = createChart(container(), { width: 600, height: 300 });
    chart.addSeries(LineSeries, {}).setData(values.map((value, n) => ({ time: 1_700_000_000 + n * 86400, value: value + 100 })));
    chart._internal.render();
    const scale = chart._internal.panes[0].priceScale;

    assert.equal(scale.bottomMargin(), scale.options.scaleMargins.bottom);
    chart.remove();
});

test('a line above a column standing at 0 asks for no room: the columns reach the bottom, not the line', () => {
    const chart = createChart(container(), { width: 600, height: 300 });
    chart.addSeries(HistogramSeries, {}).setData(data);
    chart.addSeries(LineSeries, {}).setData(values.map((value, n) => ({ time: 1_700_000_000 + n * 86400, value: value + 1 })));
    chart._internal.render();
    const scale = chart._internal.panes[0].priceScale;

    assert.equal(scale.priceToY(0), scale.bottom);
    chart.remove();
});
