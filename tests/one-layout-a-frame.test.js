import './support/full-build.js';
import { container, renderCounting } from './support/headless-dom.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createChart, LineSeries } from '../src/index.js';

/**
 * A frame is laid out once. A render booked from inside a frame (a zoom's animation asks for the next one from
 * within this one) marked the layout stale, and every price a primitive turned into pixels for the rest of the frame
 * laid the whole chart out again: two alert lines on /chart1 made a zoom run at 14 frames a second.
 */

const day = 24 * 60 * 60;
const start = Math.floor(Date.UTC(2024, 0, 1) / 1000);

test('prices turned into pixels while a frame is painted use the layout the frame began with', () => {
    const chart = createChart(container(), { width: 1500, height: 400 });
    const series = chart.addSeries(LineSeries, {});
    series.setData(Array.from({ length: 2000 }, (_, index) => ({ time: start + index * day, value: 100 + Math.sin(index / 30) * 10 })));

    let layouts = 0;
    const internal = chart._internal;
    const layout = internal.layout.bind(internal);
    internal.layout = () => {
        layouts++;
        layout();
    };

    // A primitive that books the next frame while this one is painted, then asks for pixels, as a drawing does.
    let booked = false;
    series.attachPrimitive({
        paneViews: () => [{
            renderer: () => ({
                draw: () => {
                    // Once: booked every frame, the headless chart would never stop.
                    if (! booked) {
                        booked = true;
                        internal.scheduleRender();
                    }

                    for (let price = 90; price <= 110; price++) {
                        series.priceToCoordinate(price);
                    }
                },
            }),
        }],
    });

    renderCounting(chart);

    // Laid out at the frame's start (and once more if the axis had to widen): not once a price asked.
    assert.ok(layouts <= 2, `laid out ${layouts} times in one frame`);

    // Outside a frame, a stale layout is still brought up to date when asked.
    layouts = 0;
    internal.layoutDirty = true;
    series.priceToCoordinate(100);
    assert.ok(layouts >= 1);
    chart.remove();
});

test('a primitive that turns a price into pixels while the axis asks for its labels does not lay the chart out again within its layout', () => {
    const chart = createChart(container(), { width: 1500, height: 400 });
    const series = chart.addSeries(LineSeries, {});
    series.setData(Array.from({ length: 500 }, (_, index) => ({ time: start + index * day, value: 100 + index / 10 })));

    let layouts = 0;
    const internal = chart._internal;
    const layout = internal.layout.bind(internal);
    internal.layout = () => {
        layouts++;
        layout();
    };

    // Its label's position worked out as the list is given (the axis sizes itself from that list).
    series.attachPrimitive({
        priceAxisViews: () => {
            const y = series.priceToCoordinate(120);

            return [{ coordinate: () => y, text: () => '120.00', textColor: () => '#fff', backColor: () => '#999' }];
        },
    });

    internal.layoutDirty = true;
    series.priceToCoordinate(110);

    assert.ok(layouts <= 2, `laid out ${layouts} times for one question`);
    chart.remove();
});
