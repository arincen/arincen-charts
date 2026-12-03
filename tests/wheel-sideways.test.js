import './support/full-build.js';
import { container } from './support/headless-dom.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createChart, LineSeries } from '../src/index.js';

/** A trackpad's sideways swipe moves the chart through time, as TradingView's; up and down still zooms. */

const day = 24 * 60 * 60;
const start = Math.floor(Date.UTC(2024, 0, 1) / 1000);

function chartWithBars() {
    const chart = createChart(container(), { width: 1000, height: 400 });
    const series = chart.addSeries(LineSeries, {});
    series.setData(Array.from({ length: 500 }, (_, index) => ({ time: start + index * day, value: 100 + index })));
    chart.timeScale().getVisibleLogicalRange();

    return chart;
}

const wheel = (deltaX, deltaY) => ({ deltaX, deltaY, deltaMode: 0, clientX: 500, clientY: 200, preventDefault() { this.prevented = true; } });

test('a sideways swipe moves through time, the zoom as it was', () => {
    const chart = chartWithBars();
    const before = chart.timeScale().getVisibleLogicalRange();

    const event = wheel(60, 3);
    chart._internal.handleWheel(event);
    const after = chart.timeScale().getVisibleLogicalRange();

    assert.equal(event.prevented, true);
    assert.notEqual(after.from, before.from);
    // Moved, not zoomed: as many bars on screen as before.
    assert.ok(Math.abs((after.to - after.from) - (before.to - before.from)) < 1e-6);
    chart.remove();
});

test('up and down still zooms', () => {
    const chart = chartWithBars();
    const before = chart.timeScale().getVisibleLogicalRange();

    chart._internal.handleWheel(wheel(2, -60));
    const after = chart.timeScale().getVisibleLogicalRange();

    assert.ok(after.to - after.from < before.to - before.from);
    chart.remove();
});

test('on a chart that is not panned by a drag, a sideways swipe is the page\'s, as it always was', () => {
    const chart = createChart(container(), { width: 1000, height: 400, handleScroll: { pressedMouseMove: false } });
    chart.addSeries(LineSeries, {}).setData(Array.from({ length: 500 }, (_, index) => ({ time: start + index * day, value: 100 + index })));
    const before = chart.timeScale().getVisibleLogicalRange();

    const event = wheel(60, 0);
    chart._internal.handleWheel(event);

    assert.equal(event.prevented, undefined, 'the browser\'s back-swipe was blocked');
    assert.deepEqual(chart.timeScale().getVisibleLogicalRange(), before);
    chart.remove();
});

test('at an edge the chart is held to, a sideways swipe past it is left to the page', () => {
    const chart = createChart(container(), { width: 1000, height: 400, timeScale: { fixRightEdge: true } });
    chart.addSeries(LineSeries, {}).setData(Array.from({ length: 500 }, (_, index) => ({ time: start + index * day, value: 100 + index })));
    chart.timeScale().scrollToRealTime?.();
    chart._internal.handleWheel(wheel(600, 0));

    const event = wheel(60, 0);
    chart._internal.handleWheel(event);

    assert.equal(event.prevented, undefined, 'a swipe that moved nothing blocked the browser\'s back-swipe');
    chart.remove();
});

/** A wheel event in the unit a browser chose: Firefox reports a Shift+wheel notch as 3 lines (deltaMode 1). */
const wheelIn = (deltaMode, deltaX, deltaY) => ({ ...wheel(deltaX, deltaY), deltaMode });

/** How many bars the chart moved through for this wheel event. */
function barsMoved(chart, event) {
    const before = chart.timeScale().getVisibleLogicalRange();
    chart._internal.handleWheel(event);

    return Math.abs(chart.timeScale().getVisibleLogicalRange().from - before.from);
}

test('a sideways notch reported in lines moves the chart as far as the same notch in pixels', () => {
    const inLines = barsMoved(chartWithBars(), wheelIn(1, 3, 0));
    const inPixels = barsMoved(chartWithBars(), wheelIn(0, 48, 0));

    assert.ok(inPixels > 1, 'the notch in pixels moved nothing');
    assert.ok(Math.abs(inLines - inPixels) < 1e-6, `${inLines} bars for 3 lines, ${inPixels} for 48 pixels`);
});

test('a sideways notch reported in pages moves the chart by its width', () => {
    const chart = chartWithBars();
    const { plot } = chart._internal;

    const inPages = barsMoved(chart, wheelIn(2, 0.25, 0));
    const inPixels = barsMoved(chartWithBars(), wheelIn(0, (plot.right - plot.left) / 4, 0));

    assert.ok(Math.abs(inPages - inPixels) < 1e-6, `${inPages} bars for a quarter page, ${inPixels} for its pixels`);
});

test('a chart only scrolled by the wheel takes lines as pixels too', () => {
    const scrolled = () => {
        const chart = createChart(container(), { width: 1000, height: 400, handleScale: { mouseWheel: false }, handleScroll: { pressedMouseMove: false } });
        chart.addSeries(LineSeries, {}).setData(Array.from({ length: 500 }, (_, index) => ({ time: start + index * day, value: 100 + index })));
        chart.timeScale().getVisibleLogicalRange();

        return chart;
    };

    const inLines = barsMoved(scrolled(), wheelIn(1, 0, 3));
    const inPixels = barsMoved(scrolled(), wheelIn(0, 0, 48));

    assert.ok(inPixels > 1);
    assert.ok(Math.abs(inLines - inPixels) < 1e-6, `${inLines} bars for 3 lines, ${inPixels} for 48 pixels`);
});
