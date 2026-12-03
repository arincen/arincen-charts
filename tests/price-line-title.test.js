import './support/full-build.js';
import { container } from './support/headless-dom.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createChart, LineSeries } from '../src/index.js';

/**
 * A price line's title is written once: beside its badge on the axis when the axis labels it, at the left of the
 * plot when not. Drawn in both places, a pre-market line read "Pre Market" twice.
 */

const points = (count) => Array.from({ length: count }, (_, n) => ({ time: 1_700_000_000 + n * 86400, value: 100 + n }));

/** How many times the chart paints this text. */
function timesWritten(chart, text) {
    let count = 0;
    const recording = new Proxy({
        measureText: (written) => ({ width: String(written).length * 7 }),
        createLinearGradient: () => ({ addColorStop() {} }),
        fillText: (written) => { count += String(written) === text ? 1 : 0; },
    }, {
        get: (target, key) => (key in target ? target[key] : () => {}),
        set: () => true,
    });

    chart._internal.mainCtx = recording;
    chart._internal.overlayCtx = recording;
    chart._internal.render();

    return count;
}

function lineOn(seriesOptions, lineOptions) {
    const chart = createChart(container(), { width: 600, height: 300 });
    const series = chart.addSeries(LineSeries, seriesOptions);
    series.setData(points(60));
    series.createPriceLine({ price: 130, title: 'Pre Market', ...lineOptions });

    return chart;
}

test('a titled line labelled on the axis carries its title there only', () => {
    const chart = lineOn({}, { axisLabelVisible: true });

    assert.equal(timesWritten(chart, 'Pre Market'), 1);
    chart.remove();
});

test('a titled line with no axis label keeps its title at the left of the plot', () => {
    const chart = lineOn({}, { axisLabelVisible: false });

    assert.equal(timesWritten(chart, 'Pre Market'), 1);
    chart.remove();
});

test('on a scale with no axis drawn, the title stays at the left, axis label or not', () => {
    const chart = lineOn({ priceScaleId: 'overlay' }, { axisLabelVisible: true });

    assert.equal(timesWritten(chart, 'Pre Market'), 1);
    chart.remove();
});

/** Where the chart writes this text, as x positions. */
function whereWritten(chart, text) {
    const at = [];
    const recording = new Proxy({
        measureText: (written) => ({ width: String(written).length * 7 }),
        createLinearGradient: () => ({ addColorStop() {} }),
        fillText: (written, x) => { if (String(written) === text) { at.push(x); } },
    }, {
        get: (target, key) => (key in target ? target[key] : () => {}),
        set: () => true,
    });

    chart._internal.mainCtx = recording;
    chart._internal.overlayCtx = recording;
    chart._internal.render();

    return at;
}

test('on the left scale, the title\'s tag sits beside the left badge, not across the chart at the right', () => {
    const chart = createChart(container(), { width: 600, height: 300, leftPriceScale: { visible: true }, rightPriceScale: { visible: false } });
    const series = chart.addSeries(LineSeries, { priceScaleId: 'left' });
    series.setData(points(60));
    series.createPriceLine({ price: 130, title: 'Pre Market', axisLabelVisible: true });
    const [x] = whereWritten(chart, 'Pre Market');
    const { plot } = chart._internal;

    assert.ok(plot.left > 0, 'no left scale drawn');
    assert.ok(x >= plot.left && x < plot.left + 20, `the title was written at ${x}, the plot from ${plot.left} to ${plot.right}`);
    chart.remove();
});

test('on the right scale it sits beside the right badge, as before', () => {
    const chart = lineOn({}, { axisLabelVisible: true });
    const [x] = whereWritten(chart, 'Pre Market');
    const { plot } = chart._internal;

    assert.ok(x > plot.right - 120 && x < plot.right, `the title was written at ${x}, the plot ending at ${plot.right}`);
    chart.remove();
});
