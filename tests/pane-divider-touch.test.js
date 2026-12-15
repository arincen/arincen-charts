import './support/full-build.js';
import { container } from './support/headless-dom.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createChart, LineSeries } from '../src/index.js';

/**
 * A divider between panes lit by the mouse a phone makes up after a finger stayed lit for good: no mouse ever leaves a
 * touch screen (Bahaa, 10 Dec 2026, the mobile app: the line between the prices and the Stochastic stayed bold).
 */
const day = 24 * 60 * 60;
const start = Math.floor(Date.UTC(2024, 0, 1) / 1000);
const points = (count) => Array.from({ length: count }, (_, index) => ({ time: start + index * day, value: 100 + index }));

function twoPanes() {
    const chart = createChart(container(), { width: 600, height: 400, layout: { panes: { enableResize: true } } });
    chart.addSeries(LineSeries, {}).setData(points(60));
    chart.addSeries(LineSeries, {}, 1).setData(points(60));
    chart._internal.render();

    return chart;
}

test('a finger puts a lit divider out, and the mouse the phone makes up after it lights none', () => {
    const chart = twoPanes();
    const internal = chart._internal;
    const onDivider = { x: 300, y: internal.panes[0].plot.bottom + 1 };

    // A real mouse over it: lit.
    internal.trackSeparatorHover(onDivider);
    assert.equal(internal.hoveredSeparator, 0);

    // A finger: put out.
    internal.handleTouchStart({ touches: [{ clientX: 300, clientY: 10 }], preventDefault() {} });
    internal.handleTouchEnd({ touches: [], changedTouches: [] });
    assert.equal(internal.hoveredSeparator, -1);

    // The mouse the phone makes up right after (a tap on the divider): not lit.
    internal.trackSeparatorHover(onDivider);
    assert.equal(internal.hoveredSeparator, -1);

    // A real mouse a while later: lit again.
    internal.pointer.fingerAt = Date.now() - 5000;
    internal.trackSeparatorHover(onDivider);
    assert.equal(internal.hoveredSeparator, 0);
    chart.remove();
});
