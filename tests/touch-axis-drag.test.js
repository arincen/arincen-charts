import './support/full-build.js';
import { container } from './support/headless-dom.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createChart, LineSeries } from '../src/index.js';

/**
 * A finger on the price axis stretches it only on a chart that asks for it (handleScale.axisTouchDrag). The
 * financials' charts let the mouse stretch their prices (axisPressedMouseMove.price) and leave every touch drag
 * off so the page scrolls: a thumb scrolling that page over the axis distorted the chart and stopped it fitting.
 */

const points = (count) => Array.from({ length: count }, (_, n) => ({ time: 1_700_000_000 + n * 86400, value: 100 + n }));
const touch = (x, y) => ({ clientX: x, clientY: y });

function chartWith(handleScale) {
    const chart = createChart(container(), {
        width: 600,
        height: 300,
        handleScale,
        handleScroll: { mouseWheel: false, pressedMouseMove: false, horzTouchDrag: false, vertTouchDrag: false },
    });
    chart.addSeries(LineSeries, {}).setData(points(60));
    chart._internal.render();

    return chart;
}

/** A thumb down on the price axis and up it, the chart drawn after; whether the page was kept from scrolling. */
function thumbOnAxis(chart) {
    const internal = chart._internal;
    const x = (internal.plot.right + internal.width) / 2;
    let prevented = false;
    const event = (...touches) => ({ touches, changedTouches: touches, preventDefault() { prevented = true; } });

    internal.handleTouchStart(event(touch(x, 150)));
    internal.handleTouchMove(event(touch(x, 110)));
    internal.handleTouchMove(event(touch(x, 60)));
    internal.handleTouchEnd(event());
    internal.render();

    return prevented;
}

const range = (chart) => [chart._internal.panes[0].priceScale.min, chart._internal.panes[0].priceScale.max];

test('the financials\' setting: a thumb on the price axis scrolls the page and leaves the chart as it was', () => {
    const chart = chartWith({ mouseWheel: false, pinch: false, axisPressedMouseMove: { time: false, price: true } });
    const before = range(chart);

    assert.equal(thumbOnAxis(chart), false, 'the page was kept from scrolling');
    assert.deepEqual(range(chart), before);
    assert.equal(chart.priceScale('right').isAutoScale(), true);
    chart.remove();
});

test('asked for (axisTouchDrag), a finger on the price axis stretches it, as the mouse does', () => {
    const chart = chartWith({ axisPressedMouseMove: true, axisTouchDrag: true });
    const before = range(chart);

    assert.equal(thumbOnAxis(chart), true);
    assert.notDeepEqual(range(chart), before, 'the axis did not stretch');
    chart.remove();
});

test('axisTouchDrag still needs the axis to be stretchable at all', () => {
    const chart = chartWith({ axisPressedMouseMove: { time: true, price: false }, axisTouchDrag: true });
    const before = range(chart);

    assert.equal(thumbOnAxis(chart), false);
    assert.deepEqual(range(chart), before);
    chart.remove();
});
