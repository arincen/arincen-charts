import './support/full-build.js';
import { container } from './support/headless-dom.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createChart, LineSeries } from '../src/index.js';

/**
 * A finger on the edge between the prices and an indicator's pane moves that edge, as the mouse does: on a phone (the
 * mobile app's chart) there was no way to give an indicator more or less room, and the edge caught only a pointer
 * within five pixels of it (Bahaa, 9 Dec 2026).
 */

const points = (count) => Array.from({ length: count }, (_, n) => ({ time: 1_700_000_000 + n * 86400, value: 100 + n }));
const touch = (x, y) => ({ clientX: x, clientY: y });

function twoPanes(options = {}) {
    const chart = createChart(container(), { width: 400, height: 600, ...options });
    chart.addSeries(LineSeries, {}).setData(points(60));
    chart.addSeries(LineSeries, {}, 1).setData(points(60));
    chart._internal.render();

    return chart;
}

/** A finger down at `y` and moved `by`, the chart drawn after; whether the page was kept from scrolling. */
function drag(chart, y, by) {
    const internal = chart._internal;
    const x = internal.plot.left + 100;
    let prevented = false;
    const event = (...touches) => ({ touches, changedTouches: touches, preventDefault() { prevented = true; } });

    internal.handleTouchStart(event(touch(x, y)));
    internal.handleTouchMove(event(touch(x, y + by / 2)));
    internal.handleTouchMove(event(touch(x, y + by)));
    internal.handleTouchEnd(event());
    internal.render();

    return prevented;
}

const edge = (chart) => chart._internal.panes[0].plot.bottom;
const heights = (chart) => chart._internal.panes.map((pane) => pane.plot.bottom - pane.plot.top);

test('a finger on the edge between two panes drags it down: the prices get taller, the indicator shorter', () => {
    const chart = twoPanes();
    const [prices, indicator] = heights(chart);

    assert.equal(drag(chart, edge(chart), 60), true, 'the page scrolled under the drag');

    const [pricesAfter, indicatorAfter] = heights(chart);
    assert.ok(pricesAfter > prices + 40, `prices ${prices} → ${pricesAfter}`);
    assert.ok(indicatorAfter < indicator - 40, `indicator ${indicator} → ${indicatorAfter}`);
    chart.remove();
});

test('a finger a little off the edge still catches it, as a thumb lands', () => {
    const chart = twoPanes();
    const [prices] = heights(chart);

    drag(chart, edge(chart) + 11, -60);

    assert.ok(heights(chart)[0] < prices - 40, 'a thumb 11 px below the edge missed it');
    chart.remove();
});

test('a finger well away from the edge scrolls the chart and leaves the panes as they were', () => {
    const chart = twoPanes();
    const before = heights(chart);

    drag(chart, edge(chart) - 80, 60);

    assert.deepEqual(heights(chart), before);
    chart.remove();
});

test('a chart that keeps its panes fixed (enableResize off) is not resized by a finger either', () => {
    const chart = twoPanes({ layout: { panes: { enableResize: false } } });
    const before = heights(chart);

    drag(chart, edge(chart), 60);

    assert.deepEqual(heights(chart), before);
    chart.remove();
});
