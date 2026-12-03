import { container } from './support/headless-dom.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createChart, LineSeries } from '../src/index.js';

/**
 * A tap on a page's chart (a stock page's, the terminal's, a financials timeline) shows the crosshair where the
 * finger was: on these charts the mouse a phone makes up after the tap is the only thing that puts it up. Ignoring
 * that mouse after every touch, meant for the crosshair /chart leaves up after a long press, showed nothing at all.
 *
 * Separate file because the build flag is per-process: this is the light build, which those pages load.
 */

const points = (count) => Array.from({ length: count }, (_, n) => ({ time: 1_700_000_000 + n * 86400, value: 100 + n }));
const touch = (x, y) => ({ clientX: x, clientY: y });
const event = (...touches) => ({ touches, changedTouches: touches, preventDefault() {} });

test('a tap on a light chart shows the crosshair at the tap', () => {
    const chart = createChart(container(), { width: 600, height: 300 });
    chart.addSeries(LineSeries, {}).setData(points(60));
    const internal = chart._internal;
    internal.render();

    internal.handleTouchStart(event(touch(300, 150)));
    internal.handleTouchEnd(event());
    internal.handlePointerMove(touch(300, 150));

    assert.notEqual(internal.crosshair, null, 'the tap showed no crosshair');
    chart.remove();
});

test('the light build leaves out the crosshair a long press holds (onNextTap): a swipe after it scrolls', () => {
    // The held crosshair is the advanced chart's, on the full build; no light chart asks for it, so the light build
    // does not carry it. There onNextTap leaves the crosshair up as the finger lifts, and the next finger is a
    // swipe like any other rather than one moving the crosshair.
    const chart = createChart(container(), { width: 600, height: 300, trackingMode: { exitMode: 'onNextTap' } });
    chart.addSeries(LineSeries, {}).setData(points(200));
    const internal = chart._internal;
    internal.render();

    internal.handleTouchStart(event(touch(300, 150)));
    internal.beginTracking();
    internal.handleTouchEnd(event());

    assert.notEqual(internal.crosshair, null, 'the crosshair went away as the finger lifted');
    assert.notEqual(internal.pointer.held, true, 'the light build held the crosshair');

    const before = internal.timeScale.rightOffset;
    internal.handleTouchStart(event(touch(300, 150)));
    internal.handleTouchMove(event(touch(240, 150)));
    internal.handleTouchMove(event(touch(180, 150)));
    internal.handleTouchEnd(event());

    assert.notEqual(internal.timeScale.rightOffset, before, 'the swipe did not scroll');
    chart.remove();
});
