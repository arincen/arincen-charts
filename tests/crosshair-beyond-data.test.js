import './support/full-build.js';
import { container } from './support/headless-dom.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createChart, CandlestickSeries, CrosshairMode } from '../src/index.js';

/**
 * The crosshair over the empty space past the newest bar (crosshair.beyondData): it follows the pointer and its
 * label reads the time that bar would have, as TradingView's does. It stuck to the newest bar.
 */

const DAY = 86400;
// Weekdays only, Monday 30 Nov to Friday 4 Dec 2026, then the next three weeks' weekdays.
const days = [];
for (let time = Date.UTC(2026, 10, 2) / 1000; days.length < 25; time += DAY) {
    if (! [0, 6].includes(new Date(time * 1000).getUTCDay())) {
        days.push(time);
    }
}

function chartWith(crosshair) {
    const chart = createChart(container(), { width: 800, height: 300, crosshair, timeScale: { rightOffset: 15 } });
    chart.addSeries(CandlestickSeries, {}).setData(days.map((time) => ({ time, open: 10, high: 11, low: 9, close: 10.5 })));
    chart._internal.render();

    return chart;
}

/** The time label the crosshair draws, with the pointer at x. */
function crosshairTimeAt(chart, x) {
    const internal = chart._internal;
    let badge = null;
    internal.drawTimeBadge = (ctx, at, time) => { badge = { at, time }; };
    internal.handlePointerMove({ clientX: x, clientY: 100 });
    internal.drawCrosshair();

    return badge;
}

test('past the newest bar the crosshair follows the pointer and reads the next weekdays', () => {
    const chart = chartWith({ mode: CrosshairMode.Normal, beyondData: true });
    const scale = chart._internal.timeScale;
    const last = days.length - 1;

    // Three bars past the newest (Friday 4 Dec 2026): Wednesday 9 Dec, the weekend skipped.
    const badge = crosshairTimeAt(chart, scale.indexToX(last + 3));

    assert.equal(new Date(badge.time * 1000).toISOString().slice(0, 10), '2026-12-09');
    assert.ok(Math.abs(badge.at - scale.indexToX(last + 3)) < 0.5, 'the line did not follow the pointer');
});

test('off, as every chart has it unless asked, the crosshair stays on the newest bar', () => {
    const chart = chartWith({ mode: CrosshairMode.Normal });
    const scale = chart._internal.timeScale;
    const last = days.length - 1;

    const badge = crosshairTimeAt(chart, scale.indexToX(last + 3));

    assert.equal(badge.time, days[last]);
});

test('in normal mode the horizontal line is where the pointer is, not on a candle\'s close', () => {
    const chart = chartWith({ mode: CrosshairMode.Normal, beyondData: true });
    const scale = chart._internal.timeScale;

    chart._internal.handlePointerMove({ clientX: scale.indexToX(10), clientY: 123 });

    assert.equal(chart._internal.crosshair.y, 123);
});

test('the crosshair\'s price is in the format of a series on its scale, not of a volume on another', async () => {
    const { HistogramSeries } = await import('../src/index.js');
    const chart = createChart(container(), { width: 800, height: 300 });
    // The volume first, on its own overlay scale, as the advanced chart draws it beneath the candles.
    chart.addSeries(HistogramSeries, { priceScaleId: 'volume', priceFormat: { type: 'volume' } });
    chart.addSeries(CandlestickSeries, { priceFormat: { type: 'price', precision: 2, minMove: 0.01 } })
        .setData(days.map((time) => ({ time, open: 326, high: 327, low: 325, close: 326.48 })));
    chart._internal.render();

    assert.equal(chart._internal.formatPrice(326.48, chart._internal.panes[0]), '326.48');
});

/** A chart of the given bar times with the crosshair beyond the data, and the date its label reads n bars past. */
function labelPast(times, bars, mode = CrosshairMode.Normal) {
    const chart = createChart(container(), { width: 800, height: 300, crosshair: { mode, beyondData: true }, timeScale: { rightOffset: 15 } });
    chart.addSeries(CandlestickSeries, {}).setData(times.map((time) => ({ time, open: 10, high: 11, low: 9, close: 10.5 })));
    chart._internal.render();
    const scale = chart._internal.timeScale;
    const badge = crosshairTimeAt(chart, scale.indexToX(times.length - 1 + bars));

    return new Date(badge.time * 1000).toISOString().slice(0, 10);
}

test('past monthly bars the label steps a calendar month, not February\'s 28 days', () => {
    // The 1st of each month, January 2025 to November 2026. A 28-day step read 29 November, 27 December, 24 January.
    const months = Array.from({ length: 23 }, (unused, month) => Date.UTC(2025, month, 1) / 1000);

    assert.deepEqual([1, 2, 3].map((bars) => labelPast(months, bars)), ['2026-12-01', '2027-01-01', '2027-02-01']);
});

test('past month-end bars the label keeps to each month\'s last day', () => {
    // 31 January 2025 to 30 November 2026, each month's last day.
    const ends = Array.from({ length: 23 }, (unused, month) => Date.UTC(2025, month + 1, 0) / 1000);

    assert.deepEqual([1, 2, 3].map((bars) => labelPast(ends, bars)), ['2026-12-31', '2027-01-31', '2027-02-28']);
});

test('past yearly bars the label steps a calendar year, over a leap year too', () => {
    // 1 January 2010 to 2026. A 365-day step read 31 December 2028 for the third, 2028 having 366 days.
    const years = Array.from({ length: 17 }, (unused, year) => Date.UTC(2010 + year, 0, 1) / 1000);

    assert.deepEqual([1, 2, 3].map((bars) => labelPast(years, bars)), ['2027-01-01', '2028-01-01', '2029-01-01']);
});

test('past quarterly bars the label steps three months', () => {
    const quarters = Array.from({ length: 12 }, (unused, quarter) => Date.UTC(2024, quarter * 3, 1) / 1000);

    assert.deepEqual([1, 2].map((bars) => labelPast(quarters, bars)), ['2027-01-01', '2027-04-01']);
});

test('with a magnet, past the data the horizontal line stays at the pointer; over a bar it still snaps', () => {
    const chart = chartWith({ mode: CrosshairMode.Magnet, beyondData: true });
    const scale = chart._internal.timeScale;
    const last = days.length - 1;

    chart._internal.handlePointerMove({ clientX: scale.indexToX(last + 3), clientY: 123 });
    assert.equal(chart._internal.crosshair.y, 123, 'snapped to the newest bar past the data');

    chart._internal.handlePointerMove({ clientX: scale.indexToX(last), clientY: 123 });
    assert.notEqual(chart._internal.crosshair.y, 123, 'no longer snaps over a bar');
});

test('past quarter-end bars the label reads the next quarters\' last days', () => {
    // 31 March 2024 to 30 September 2026, each quarter's last day: 30 June is followed by 30 September, then 31 December.
    const ends = Array.from({ length: 11 }, (unused, quarter) => Date.UTC(2024, quarter * 3 + 3, 0) / 1000);

    assert.deepEqual([1, 2].map((bars) => labelPast(ends, bars)), ['2026-12-31', '2027-03-31']);
});
