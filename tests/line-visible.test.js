import './support/full-build.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { LineSeries } from '../src/series.js';

/**
 * A line series with `lineVisible: false` draws its point markers and no line, as lightweight-charts' does: the
 * readings of a parabolic SAR, which jumps to the other side of the price when the trend turns, are dots, never a
 * path from one to the next.
 */

/** A canvas context that counts what was drawn. */
function recordingContext() {
    const drawn = { strokes: 0, arcs: 0 };

    return {
        drawn,
        context: new Proxy({}, {
            get: (_, key) => {
                if (key === 'stroke') {
                    return () => { drawn.strokes++; };
                }
                if (key === 'arc') {
                    return () => { drawn.arcs++; };
                }

                return () => {};
            },
            set: () => true,
        }),
    };
}

function draw(options) {
    const { drawn, context } = recordingContext();
    const byIndex = [{ value: 1 }, { value: 2 }, null, { value: 3 }, { value: 4 }];

    LineSeries.draw(context, {
        options: { ...LineSeries.defaults(), ...options },
        series: { byIndex },
        priceScale: { priceToY: (price) => 100 - price },
        timeScale: { indexToX: (index) => index * 10 },
        from: 0,
        to: byIndex.length - 1,
    });

    return drawn;
}

test('a line series draws its line by default', () => {
    assert.equal(LineSeries.defaults().lineVisible, true);
    assert.ok(draw({}).strokes > 0);
});

test('without its line, the dots alone: one a reading, none for the gap', () => {
    const drawn = draw({ lineVisible: false, pointMarkersVisible: true });

    assert.equal(drawn.arcs, 4);
    assert.equal(drawn.strokes, 0, 'a line was drawn between the dots');
});
