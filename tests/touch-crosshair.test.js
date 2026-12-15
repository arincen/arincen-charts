import './support/full-build.js';
import { container } from './support/headless-dom.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createChart, LineSeries } from '../src/index.js';

const points = (count) => Array.from({ length: count }, (_, n) => ({ time: 1_700_000_000 + n * 86400, value: 100 + n }));
const touch = (x, y) => ({ clientX: x, clientY: y });
const event = (...touches) => ({ touches, changedTouches: touches, preventDefault() {} });

/** A chart on its line, with what its finger did counted: the crosshair moved, the chart scrolled, put away. */
function charted(trackingMode) {
    const chart = createChart(container(), { width: 600, height: 300, trackingMode });
    chart.addSeries(LineSeries, {}).setData(points(60));
    chart._internal.render();
    const internal = chart._internal;
    const seen = { tracked: 0, scrolled: 0, left: 0 };
    const { trackTouch, scrollBy, handlePointerLeave } = internal;
    internal.trackTouch = (...args) => { seen.tracked++; return trackTouch.apply(internal, args); };
    internal.scrollBy = (...args) => { seen.scrolled++; return scrollBy.apply(internal, args); };
    internal.handlePointerLeave = (...args) => { seen.left++; return handlePointerLeave.apply(internal, args); };

    return { chart, internal, seen };
}

test('a long press\'s crosshair stays when the finger lifts; the next drag moves it, not the chart; a tap puts it away', () => {
    const { chart, internal, seen } = charted({ exitMode: 'onNextTap' });

    // A long press: the crosshair, then the finger lifts.
    internal.handleTouchStart(event(touch(300, 150)));
    internal.beginTracking();
    internal.handleTouchEnd(event());
    assert.equal(internal.pointer.held, true);
    assert.equal(seen.left, 0, 'the crosshair went with the finger');

    // A new finger dragging: the crosshair follows it, the chart does not move.
    seen.tracked = 0;
    internal.handleTouchStart(event(touch(300, 150)));
    internal.handleTouchMove(event(touch(340, 160)));
    internal.handleTouchMove(event(touch(380, 170)));
    internal.handleTouchEnd(event());
    assert.equal(seen.tracked, 2);
    assert.equal(seen.scrolled, 0, 'the chart scrolled under the crosshair');
    assert.equal(internal.pointer.held, true);

    // A tap: put away; the next drag scrolls the chart again.
    internal.handleTouchStart(event(touch(200, 100)));
    internal.handleTouchMove(event(touch(202, 101)));
    internal.handleTouchEnd(event());
    assert.equal(internal.pointer.held, false);
    assert.equal(seen.left, 1);

    // The mouse the phone makes up for that tap, at the tap, does not bring it back.
    let crosshair = 0;
    const { updateCrosshair } = internal;
    internal.updateCrosshair = (...args) => { crosshair++; return updateCrosshair.apply(internal, args); };
    internal.handlePointerMove(touch(200, 100));
    assert.equal(crosshair, 0, 'a made-up mouse after a tap showed the crosshair again');
    internal.updateCrosshair = updateCrosshair;

    internal.handleTouchStart(event(touch(300, 150)));
    internal.handleTouchMove(event(touch(340, 150)));
    assert.ok(seen.scrolled > 0, 'a drag after the crosshair was put away did not scroll');
    internal.handleTouchEnd(event());
    chart.remove();
});

test('on the engine\'s own setting (onTouchEnd) the crosshair goes with the finger, as before', () => {
    const { chart, internal, seen } = charted({ exitMode: 'onTouchEnd' });

    internal.handleTouchStart(event(touch(300, 150)));
    internal.beginTracking();
    internal.handleTouchEnd(event());

    assert.equal(seen.left, 1);
    assert.ok(! internal.pointer.held);
    chart.remove();
});

// A tap is no long press: on a chart whose crosshair a long press brings, the mouse the phone makes up at the tap
// brought one up where no finger had held (an earnings mark tapped, a drawing; Bahaa, 9 Dec 2026). It was read as a
// hover before.
test('a tap with no crosshair left up shows none, the made-up mouse after it ignored', () => {
    const { chart, internal } = charted({ exitMode: 'onNextTap' });

    internal.handleTouchStart(event(touch(300, 150)));
    internal.handleTouchEnd(event());
    internal.handlePointerMove(touch(300, 150));

    assert.equal(internal.crosshair, null, 'a crosshair came up from a tap');
    chart.remove();
});
