import './support/full-build.js';
import { container } from './support/headless-dom.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createChart, CandlestickSeries, PriceScaleMode } from '../src/index.js';

/**
 * Dragging the plot up or down (handleScroll.pressedMouseMoveVertical), as on TradingView: the prices move with
 * the hand, the price scale stops fitting itself, and double-clicking its axis fits it again. Off by default, so
 * every chart that has a drag only scroll time keeps it.
 */

const DAY = 86400;
const bars = Array.from({ length: 60 }, (_, index) => {
    const close = 100 + Math.sin(index / 5) * 10;

    return { time: 1_700_006_400 + index * DAY, open: close - 1, high: close + 2, low: close - 2, close };
});

function chartWith(options = {}, priceScale = {}) {
    const chart = createChart(container(), {
        width: 800,
        height: 400,
        handleScroll: { pressedMouseMoveVertical: true },
        rightPriceScale: priceScale,
        ...options,
    });
    chart.addSeries(CandlestickSeries, {}).setData(bars);
    chart.timeScale().fitContent();
    chart._internal.render();

    return chart;
}

const event = (x, y) => ({ clientX: x, clientY: y, button: 0, pointerId: 1, preventDefault() {}, stopPropagation() {} });

/** A drag on the plot from (x, y0) to (x, y1), the chart drawn after it. */
function drag(chart, x, y0, y1) {
    const internal = chart._internal;
    internal.handlePointerDown(event(x, y0));
    internal.handleDragMove(event(x, y0 + (y1 - y0) / 2));
    internal.handleDragMove(event(x, y1));
    internal.handlePointerUp?.(event(x, y1));
    internal.render();
}

const range = (chart) => {
    const scale = chart._internal.panes[0].priceScale;

    return { min: scale.min, max: scale.max, y: (price) => scale.priceToY(price) };
};

test('dragging the plot down moves the prices down with the hand, and the price under it stays under it', () => {
    const chart = chartWith();
    const before = range(chart);
    const yOf100 = before.y(100);

    drag(chart, 400, 200, 260);
    const after = range(chart);

    assert.ok(after.min > before.min && after.max > before.max, 'the range did not move');
    assert.ok(Math.abs(after.y(100) - (yOf100 + 60)) < 0.5, `100 moved ${after.y(100) - yOf100}px for a 60px drag`);
    assert.ok(Math.abs((after.max - after.min) - (before.max - before.min)) < 1e-9, 'the range was stretched, not moved');
    assert.equal(chart._internal.panes[0].autoScale, false, 'the scale went on fitting itself');
});

test('a drag of a few pixels up or down along the time axis leaves the prices fitting themselves', () => {
    const chart = chartWith();
    const before = range(chart);

    drag(chart, 400, 200, 205);

    assert.equal(chart._internal.panes[0].autoScale, true);
    assert.deepEqual([range(chart).min, range(chart).max], [before.min, before.max]);
});

test('off, as every chart has it unless asked, a drag up or down moves nothing', () => {
    const chart = chartWith({ handleScroll: { pressedMouseMoveVertical: false } });
    const before = range(chart);

    drag(chart, 400, 200, 300);

    assert.equal(chart._internal.panes[0].autoScale, true);
    assert.deepEqual([range(chart).min, range(chart).max], [before.min, before.max]);
});

test('on a logarithmic scale the drag moves the prices by a ratio, the price under the hand still under it', () => {
    const chart = chartWith({}, { mode: PriceScaleMode.Logarithmic });
    const before = range(chart);
    const yOf100 = before.y(100);

    drag(chart, 400, 200, 140);
    const after = range(chart);

    assert.ok(Math.abs(after.y(100) - (yOf100 - 60)) < 0.5, `100 moved ${after.y(100) - yOf100}px for a -60px drag`);
    assert.ok(Math.abs(after.max / after.min - before.max / before.min) < 1e-9, 'the ratio of the range changed');
});

test('setting the scale to fit again after a drag fits it again', () => {
    const chart = chartWith();
    const before = range(chart);

    drag(chart, 400, 200, 300);
    chart.priceScale('right').setAutoScale(true);
    chart._internal.render();

    assert.deepEqual([range(chart).min, range(chart).max], [before.min, before.max]);
});
