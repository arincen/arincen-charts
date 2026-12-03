import './support/full-build.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { CandlestickSeries, HistogramSeries } from '../src/index.js';

/**
 * A bar given its own colour labels the axis in it. A hollow candle (up on its open, down on the day before) was
 * drawn red and labelled green, the label read from its open and close alone.
 */

const candle = { upColor: 'green', downColor: 'red' };

test('a candle\'s own colour labels the axis; a hollow one\'s border, its body being clear', () => {
    assert.equal(CandlestickSeries.lastValueColor(candle, { open: 10, close: 11, borderColor: 'red', color: 'rgba(0, 0, 0, 0)' }), 'red');
    assert.equal(CandlestickSeries.lastValueColor(candle, { open: 11, close: 10, color: 'orange' }), 'orange');
});

test('a candle with no colour of its own is labelled by its direction, as before', () => {
    assert.equal(CandlestickSeries.lastValueColor(candle, { open: 10, close: 11 }), 'green');
    assert.equal(CandlestickSeries.lastValueColor(candle, { open: 11, close: 10 }), 'red');
});

test('a column\'s own colour labels the axis, the series\' otherwise', () => {
    assert.equal(HistogramSeries.lastValueColor({ color: 'green' }, { value: 1, color: 'red' }), 'red');
    assert.equal(HistogramSeries.lastValueColor({ color: 'green' }, { value: 1 }), 'green');
});
