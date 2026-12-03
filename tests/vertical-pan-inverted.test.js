import './support/full-build.js';
import { container } from './support/headless-dom.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createChart, LineSeries } from '../src/index.js';

/**
 * On an inverted price scale (invertScale) the lowest price is at the top. Dragging the plot up or down
 * (pressedMouseMoveVertical) moves the prices with the hand there too, the price under it staying under it: the
 * span was taken as positive pixels only, and an inverted chart did not move at all.
 */

const points = Array.from({ length: 60 }, (_, n) => ({ time: 1_700_006_400 + n * 86400, value: 100 + Math.sin(n / 5) * 10 }));

function invertedChart() {
    const chart = createChart(container(), {
        width: 800,
        height: 400,
        handleScroll: { pressedMouseMoveVertical: true },
        rightPriceScale: { invertScale: true },
    });
    chart.addSeries(LineSeries, {}).setData(points);
    chart.timeScale().fitContent();
    chart._internal.render();

    return chart;
}

const pointer = (x, y) => ({ clientX: x, clientY: y, button: 0, pointerId: 1, preventDefault() {}, stopPropagation() {} });

test('a drag down on an inverted scale moves the prices down with the hand', () => {
    const chart = invertedChart();
    const internal = chart._internal;
    const scale = internal.panes[0].priceScale;
    const yOf100 = scale.priceToY(100);

    internal.handlePointerDown(pointer(400, 200));
    internal.handleDragMove(pointer(400, 230));
    internal.handleDragMove(pointer(400, 260));
    internal.handlePointerUp(pointer(400, 260));
    internal.render();

    assert.equal(internal.panes[0].autoScale, false, 'the drag moved nothing');
    assert.ok(Math.abs(scale.priceToY(100) - (yOf100 + 60)) < 0.5, `100 moved ${scale.priceToY(100) - yOf100}px for a 60px drag`);
    chart.remove();
});

test('a finger does the same, where the chart lets it', () => {
    const chart = invertedChart();
    const internal = chart._internal;
    const scale = internal.panes[0].priceScale;
    const yOf100 = scale.priceToY(100);
    const finger = (y) => ({ touches: [{ clientX: 400, clientY: y }], changedTouches: [], preventDefault() {} });

    internal.handleTouchStart(finger(200));
    internal.handleTouchMove(finger(170));
    internal.handleTouchMove(finger(140));
    internal.handleTouchEnd(finger(140));
    internal.render();

    assert.ok(Math.abs(scale.priceToY(100) - (yOf100 - 60)) < 0.5, `100 moved ${scale.priceToY(100) - yOf100}px for a -60px drag`);
    chart.remove();
});
