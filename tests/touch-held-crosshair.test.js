import './support/full-build.js';
import { container } from './support/headless-dom.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createChart, LineSeries } from '../src/index.js';

/**
 * A crosshair a long press left up (trackingMode onNextTap) is held only while it shows. However it is put away —
 * the mouse a phone makes up leaving the chart on a tap elsewhere, clearCrosshairPosition, the finger tracking off
 * the plot — the next swipe scrolls the chart again. And a finger resting on an axis is not a long press: it
 * stretches the axis where the chart allows that, and is otherwise the page's.
 */

const points = (count) => Array.from({ length: count }, (_, n) => ({ time: 1_700_000_000 + n * 86400, value: 100 + n }));
const touch = (x, y) => ({ clientX: x, clientY: y });
const event = (...touches) => ({ touches, changedTouches: touches, preventDefault() {} });

function heldChart(options = {}) {
    const chart = createChart(container(), { width: 600, height: 300, trackingMode: { exitMode: 'onNextTap' }, ...options });
    chart.addSeries(LineSeries, {}).setData(points(200));
    chart._internal.render();

    return chart;
}

/** A long press on the plot, the finger lifted: the crosshair left up. */
function longPress(internal, x = 300, y = 150) {
    internal.handleTouchStart(event(touch(x, y)));
    internal.beginTracking();
    internal.handleTouchEnd(event());
}

/** A one-finger swipe across the plot: whether it scrolled the chart, and whether a crosshair came up. */
function swipe(internal) {
    const before = internal.timeScale.rightOffset;

    internal.handleTouchStart(event(touch(300, 150)));
    internal.handleTouchMove(event(touch(240, 150)));
    internal.handleTouchMove(event(touch(180, 150)));
    internal.handleTouchEnd(event());

    return { scrolled: internal.timeScale.rightOffset !== before, crosshair: internal.crosshair !== null };
}

test('the mouse a phone makes up leaving the chart puts the held crosshair away, and the next swipe scrolls', () => {
    const chart = heldChart();
    const internal = chart._internal;

    longPress(internal);
    assert.equal(internal.pointer.held, true);
    assert.notEqual(internal.crosshair, null);

    internal.handlePointerLeave();

    assert.equal(internal.pointer.held, false, 'held with nothing on screen');
    assert.deepEqual(swipe(internal), { scrolled: true, crosshair: false });
    chart.remove();
});

test('clearing the crosshair by the API puts the held one away too', () => {
    const chart = heldChart();
    const internal = chart._internal;

    longPress(internal);
    chart.clearCrosshairPosition();

    assert.equal(internal.pointer.held, false);
    assert.deepEqual(swipe(internal), { scrolled: true, crosshair: false });
    chart.remove();
});

test('a held crosshair dragged past the plot stops at its edge and stays held (TradingView\'s phone app)', () => {
    const chart = heldChart();
    const internal = chart._internal;

    longPress(internal);
    internal.handleTouchStart(event(touch(300, 150)));
    internal.handleTouchMove(event(touch(320, 160)));
    // Far below the time axis: the crosshair stops at the plot's bottom instead of going away.
    internal.handleTouchMove(event(touch(320, 900)));
    internal.handleTouchEnd(event());

    assert.notEqual(internal.crosshair, null);
    assert.equal(internal.pointer.held, true);
    assert.ok(internal.pointer.trackedPoint.y <= internal.plot.bottom - 1, 'held inside the plot');
    chart.remove();
});

test('a finger landing anywhere moves the held crosshair by its travel, never to the finger (Bahaa, 15 Dec 2026)', () => {
    const chart = heldChart();
    const internal = chart._internal;

    // The long press leaves it 44 px above the finger, at (300, 106).
    longPress(internal, 300, 150);
    const left = { ...internal.pointer.trackedPoint };
    assert.deepEqual(left, { x: 300, y: 106 });

    // The next finger lands lower down and to the left: nothing moves yet.
    internal.handleTouchStart(event(touch(200, 260)));
    assert.equal(internal.crosshair.x, 300);

    // 30 px up and 20 px right: the crosshair goes 30 px up and 20 px right from where it was, not to the finger.
    internal.handleTouchMove(event(touch(220, 230)));
    assert.deepEqual(internal.pointer.trackedPoint, { x: 320, y: 76 });
    internal.handleTouchEnd(event());

    // Lifted and put down again somewhere else: it carries on from (320, 76).
    internal.handleTouchStart(event(touch(500, 50)));
    internal.handleTouchMove(event(touch(490, 60)));
    assert.deepEqual(internal.pointer.trackedPoint, { x: 310, y: 86 });
    internal.handleTouchEnd(event());
    assert.equal(internal.pointer.held, true);
    chart.remove();
});

test('a quick tap still puts the held crosshair away, and the next swipe scrolls', () => {
    const chart = heldChart();
    const internal = chart._internal;

    longPress(internal);
    internal.handleTouchStart(event(touch(100, 200)));
    internal.handleTouchEnd(event());

    assert.equal(internal.pointer.held, false);
    assert.deepEqual(swipe(internal), { scrolled: true, crosshair: false });
    chart.remove();
});

test('a held crosshair dragged and let go on the plot is still held', () => {
    const chart = heldChart();
    const internal = chart._internal;

    longPress(internal);
    internal.handleTouchStart(event(touch(300, 150)));
    internal.handleTouchMove(event(touch(340, 160)));
    internal.handleTouchEnd(event());

    assert.equal(internal.pointer.held, true);
    assert.notEqual(internal.crosshair, null);
    chart.remove();
});

test('a finger resting on the price axis starts no long press; dragged, it stretches the axis', () => {
    const chart = heldChart({ handleScale: { axisTouchDrag: true } });
    const internal = chart._internal;
    const axis = internal.plot.right + 10;

    internal.handleTouchStart(event(touch(axis, 100)));
    assert.equal(internal.longPress.pending(), false, 'a hold on the axis would start a reading');

    const before = internal.panes[0].priceScale.max;
    internal.handleTouchMove(event(touch(axis, 160)));
    internal.render();
    internal.handleTouchEnd(event());

    assert.notEqual(internal.panes[0].priceScale.max, before, 'the axis was not stretched');
    assert.ok(! internal.pointer.held);
    chart.remove();
});

test('a finger resting on the time axis starts no long press either, where axes are not stretched by a finger', () => {
    const chart = heldChart();
    const internal = chart._internal;

    internal.handleTouchStart(event(touch(300, internal.plot.bottom + 8)));
    assert.equal(internal.longPress.pending(), false);
    internal.handleTouchEnd(event());

    assert.ok(! internal.pointer.held);
    chart.remove();
});

test('a finger resting on the plot still starts one', () => {
    const chart = heldChart();
    const internal = chart._internal;

    internal.handleTouchStart(event(touch(300, 150)));
    assert.equal(internal.longPress.pending(), true);
    internal.handleTouchEnd(event());
    chart.remove();
});


// The phone's made-up mouse is ignored for a moment only: a real mouse moving later shows the crosshair.
test('a mouse that is a mouse still shows the crosshair as it moves, once the phone\'s made-up one is past', () => {
    const chart = heldChart();
    const internal = chart._internal;

    internal.pointer.touchedAt = Date.now() - 5_000;
    internal.handlePointerMove({ clientX: 300, clientY: 150 });

    assert.notEqual(internal.crosshair, null);
    chart.remove();
});
