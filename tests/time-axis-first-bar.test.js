import './support/full-build.js';
import { container } from './support/headless-dom.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createChart, CandlestickSeries } from '../src/index.js';

/**
 * The oldest bar of the data on the time axis.
 *
 * It was weighed as the start of a year whatever its date, so a chart of hours from 13 Nov 2026 labelled its first
 * bar "2026", and the advanced chart, which loads older bars as the reader pans back, carried a year label that
 * moved to whichever bar was oldest. It is now weighed against where the bar before it would have been: a year
 * label goes where a year begins, as on TradingView.
 */

const hour = 3600;

/** Every label the time axis painted. */
function timeLabels(chart) {
    const written = [];
    const recording = new Proxy({
        measureText: (text) => ({ width: String(text).length * 6 }),
        createLinearGradient: () => ({ addColorStop() {} }),
        fillText: (text, x, y) => written.push({ text: String(text), x, y }),
    }, {
        get: (target, key) => (key in target ? target[key] : () => {}),
        set: () => true,
    });

    chart._internal.mainCtx = recording;
    chart._internal.overlayCtx = recording;
    chart._internal.render();

    return written.filter((entry) => entry.y >= chart._internal.plot.bottom).map((entry) => entry.text);
}

function hoursFrom(startUtc, count) {
    return Array.from({ length: count }, (_, index) => {
        const time = startUtc + index * hour;

        return { time, open: 100, high: 101, low: 99, close: 100.5 };
    });
}

function chartOf(bars) {
    const chart = createChart(container(), {
        width: 900,
        height: 300,
        layout: { fontSize: 10 },
        timeScale: { timeVisible: true },
    });

    chart.addSeries(CandlestickSeries, {}).setData(bars);
    // Room left of the oldest bar, as when a chart opens on fewer bars than fill it: its label is then drawn.
    chart.timeScale().setVisibleLogicalRange({ from: -60, to: bars.length + 5 });

    return chart;
}

test('hours from the middle of November carry no year label', () => {
    const labels = timeLabels(chartOf(hoursFrom(Date.UTC(2026, 10, 13, 14) / 1000, 200)));

    assert.ok(labels.length > 0, 'the axis painted nothing');
    assert.ok(! labels.includes('2026'), `a year label on bars that begin no year: ${labels.join(', ')}`);
});

test('a year that does begin in the data is still labelled', () => {
    const labels = timeLabels(chartOf(hoursFrom(Date.UTC(2025, 11, 30, 0) / 1000, 120)));

    assert.ok(labels.includes('2026'), `1 Jan 2026 went unlabelled: ${labels.join(', ')}`);
});

test('data that begins on the first of a year is labelled with it', () => {
    const labels = timeLabels(chartOf(hoursFrom(Date.UTC(2026, 0, 1, 0) / 1000, 120)));

    assert.ok(labels.includes('2026'), `the year the data opens with went unlabelled: ${labels.join(', ')}`);
});

/*
 * A class of labels too close to show every one keeps an even few. A 4-hour chart of four months read only its
 * months, 260px apart; TradingView reads "Aug 8 15 22 Sep".
 */
test('days too close to show each are shown every so many, on even steps, between the months', () => {
    const bars = [];
    // Two bars a weekday (a US stock's 4-hour bars), 1 Aug to 30 Nov 2026.
    for (let time = Date.UTC(2026, 7, 1) / 1000; time < Date.UTC(2026, 10, 30) / 1000; time += 86400) {
        if (! [0, 6].includes(new Date(time * 1000).getUTCDay())) {
            bars.push({ time: time + 14.5 * 3600, open: 1, high: 1, low: 1, close: 1 }, { time: time + 18.5 * 3600, open: 1, high: 1, low: 1, close: 1 });
        }
    }

    const chart = createChart(container(), { width: 1400, height: 300, layout: { fontSize: 10 }, timeScale: { timeVisible: true } });
    chart.addSeries(CandlestickSeries, {}).setData(bars);
    chart.timeScale().fitContent();
    const labels = timeLabels(chart);
    const days = labels.filter((label) => /^\d+$/.test(label)).map(Number);

    assert.ok(labels.includes('Sep') && labels.includes('Oct'), labels.join(' '));
    assert.ok(days.length >= 6, `too few days between the months: ${labels.join(' ')}`);
    // One even step, as TradingView's "Sep 8 15 22 Oct", no hours among them; where the 8th, the 15th and the 22nd
    // fall on weekends (August's and November's in 2026), the first trading day after them.
    assert.deepEqual(labels, ['10', '17', '24', 'Sep', '8', '15', '22', 'Oct', '8', '15', '22', 'Nov', '9', '16', '23']);
});
