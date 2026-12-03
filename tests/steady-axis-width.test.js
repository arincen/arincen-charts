import './support/full-build.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { steadyWidth } from '../src/chart.js';

/**
 * The price axis is sized by its labels' widths as their digits could be, not as they are: a countdown ticking
 * under the last price, or a price whose digits change, must not make the axis, and the whole chart with it, step
 * sideways a pixel at a time.
 */

/** A font whose 1 is narrower than its 0, as most proportional fonts' are. */
function context(font = '12px test') {
    const widths = { 1: 4, 7: 6 };

    return { font, measureText: (text) => ({ width: [...text].reduce((sum, char) => sum + (widths[char] ?? 7), 0) }) };
}

test('two labels of the same form are the same width whatever their digits', () => {
    const ctx = context();

    assert.equal(steadyWidth(ctx, '02:16:23'), steadyWidth(ctx, '02:16:11'));
    assert.equal(steadyWidth(ctx, '277.51'), steadyWidth(ctx, '111.11'));
});

test('measured at its widest: never narrower than as written', () => {
    const ctx = context('13px other');

    for (const label of ['02:16:23', '111.11', '1,234.56', '-0.71', '1.14B']) {
        assert.ok(steadyWidth(ctx, label) >= ctx.measureText(label).width, label);
    }
});
