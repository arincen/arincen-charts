import test from 'node:test';
import assert from 'node:assert/strict';
import { attributionStyle, placeAttributionMark, ATTRIBUTION_URL } from '../src/mark.js';
import { chartDefaults } from '../src/options.js';

const layout = { fontFamily: 'Helvetica', textColor: '#191919' };

/**
 * Default on, and removable in one option. The licence asks for credit rather
 * than demanding it, and a mark that cannot be turned off is a mark that gets
 * the library rejected in review.
 */
test('the mark is on by default', () => {
    assert.equal(chartDefaults().layout.attributionLogo, true);
});

// Bottom left in every language, as TradingView's: on the right in Arabic it sat under the price scale's buttons. So
// the page's language is not an input at all.
test('it sits bottom left, and never sets both sides, which would stretch it across the chart', () => {
    const style = attributionStyle(layout);

    assert.match(style, /(^|;)left:8px/);
    assert.doesNotMatch(style, /(^|;)right:/);
});

test('it sits the given distance above the bottom, never closer than six pixels', () => {
    assert.match(attributionStyle(layout, 30), /bottom:30px/);
    assert.match(attributionStyle(layout, 2), /bottom:6px/);
    assert.match(attributionStyle(layout), /bottom:6px/);
});

test('placing the mark does not read the document\'s language', () => {
    let langRead = false;
    const previous = globalThis.document;
    globalThis.document = { documentElement: { get lang() { langRead = true; return 'ar'; } } };

    try {
        const mark = { style: { cssText: '' } };

        placeAttributionMark(mark, layout, 20);

        assert.match(mark.style.cssText, /bottom:20px/);
        assert.equal(langRead, false, 'the language was read for a placement that does not depend on it');
    } finally {
        globalThis.document = previous;
    }
});

test('it takes the chart s own type and colour rather than imposing its own', () => {
    // A light chart's text colour (a dark chart's light text makes it white: the test below).
    const style = attributionStyle({ fontFamily: 'Georgia', textColor: '#345678' });

    assert.match(style, /Georgia/);
    assert.match(style, /color:#345678/);
});

test('it is positioned absolutely, so it cannot push the chart around', () => {
    assert.match(attributionStyle(layout), /position:absolute/);
});

/* ------------------------------------------------------------ where it goes */

/**
 * The badge is the only marketing this library does, and until it was tagged
 * its traffic was indistinguishable from every other visit to that page — so
 * the question "is the badge worth keeping on by default" had no evidence
 * behind it either way.
 */
test('the mark links to a page on our own site, over https', () => {
    const url = new URL(ATTRIBUTION_URL);

    assert.equal(url.protocol, 'https:');
    assert.match(url.hostname, /arincen\.com$/);
    // The home page rather than the library's own: a click from somebody
    // else's chart is a stranger meeting the company, and the charts page is
    // one link away from there.
    assert.equal(url.pathname, '/');
});

test('and carries a campaign parameter, so the traffic can be counted', () => {
    assert.equal(new URL(ATTRIBUTION_URL).searchParams.get('utm_source'), 'chart-badge');
});

test('one parameter, not three — this string ships in a bundle measured to the byte', () => {
    // The full utm_source/medium/campaign triple put the light build over its
    // ceiling by twenty-one bytes. Every tool attributes on the source alone.
    assert.equal([...new URL(ATTRIBUTION_URL).searchParams].length, 1);
});

test('the parameters are plain utm keys, which every analytics tool reads', () => {
    // Not a scheme of our own: a reader can see what is being tracked and
    // strip it, and no tool needs configuring to receive it.
    for (const [key] of new URL(ATTRIBUTION_URL).searchParams) {
        assert.match(key, /^utm_/, `${key} is not a utm parameter`);
    }
});

/* --------------------------------------------------------- clear of the axis */

/**
 * The mark used to sit six pixels off the bottom edge, which is inside the
 * strip the time labels are drawn in — so on any chart with a visible time
 * axis, the first date was painted straight through it. Found by looking at a
 * demo of somebody else's page, which is the only place the default
 * configuration gets looked at.
 */
test('it sits above the time axis, not in it', async () => {
    const { container } = await import('./support/headless-dom.js');
    const { createChart, LineSeries } = await import('../src/index.js');

    const chart = createChart(container(), { width: 600, height: 300 });

    chart.addSeries(LineSeries, {}).setData([
        { time: '2024-01-01', value: 100 },
        { time: '2024-01-02', value: 101 },
    ]);

    chart._internal.render();

    const bottom = Number(/bottom:(\d+)px/.exec(chart._internal.attributionMark.style.cssText)[1]);
    const axisHeight = chart._internal.height - chart._internal.plot.bottom;

    assert.ok(axisHeight > 6, 'this chart has no time axis to clear');
    assert.ok(bottom >= axisHeight, `the mark sits at ${bottom}px, inside a ${axisHeight}px axis`);
});

test('and returns to the edge when there is no axis to clear', async () => {
    const { container } = await import('./support/headless-dom.js');
    const { createChart, LineSeries } = await import('../src/index.js');

    const chart = createChart(container(), {
        width: 600,
        height: 300,
        timeScale: { visible: false },
    });

    chart.addSeries(LineSeries, {}).setData([{ time: '2024-01-01', value: 100 }]);
    chart._internal.render();

    // A sparkline has no axis, and a mark floating twenty pixels up in an
    // empty corner would look like a mistake.
    assert.match(chart._internal.attributionMark.style.cssText, /bottom:6px/);
});

// A chart with its own row along the prices' foot (the advanced chart's event badges, 5 Dec 2026) lifts the mark clear
// of it with one layout option; seen at 0.6, not the 0.45 that was missed.
test('layout.attributionOffset lifts the mark that much more, none or a negative leaves it; it shows at 0.6', () => {
    assert.match(attributionStyle({ ...layout, attributionOffset: 26 }, 30), /bottom:56px/);
    assert.match(attributionStyle({ ...layout, attributionOffset: 26 }), /bottom:32px/);
    assert.match(attributionStyle({ ...layout, attributionOffset: -10 }, 30), /bottom:30px/);
    assert.match(attributionStyle(layout, 30), /bottom:30px/);
    assert.match(attributionStyle(layout), /opacity:0.6/);
    assert.equal(chartDefaults().layout.attributionOffset, 0);
});

test('the advanced chart lifts it over its badges, past a price scale on the left as before', async () => {
    const { container } = await import('./support/headless-dom.js');
    const { createChart, LineSeries } = await import('../src/index.js');

    const chart = createChart(container(), { width: 600, height: 300, layout: { attributionOffset: 26 } });
    chart.addSeries(LineSeries, {}).setData([{ time: '2024-01-01', value: 100 }, { time: '2024-01-02', value: 101 }]);
    chart._internal.render();

    const bottom = Number(/bottom:(\d+)px/.exec(chart._internal.attributionMark.style.cssText)[1]);
    const axisHeight = chart._internal.height - chart._internal.plot.bottom;
    assert.equal(bottom, Math.max(6, axisHeight + 4) + 26);
});

test('the mark is white on a dark chart and keeps the text colour on a light one (Bahaa, 6 Dec 2026)', async () => {
    const { attributionColor, attributionStyle, isLightColor } = await import('../src/mark.js');
    assert.equal(isLightColor('#d4d4d4'), true);
    assert.equal(isLightColor('#fff'), true);
    assert.equal(isLightColor('rgb(163, 163, 163)'), true);
    assert.equal(isLightColor('#171717'), false);
    assert.equal(isLightColor('not a colour'), false);
    assert.equal(attributionColor({ textColor: '#a3a3a3' }), '#ffffff');
    assert.equal(attributionColor({ textColor: '#404040' }), '#404040');
    assert.match(attributionStyle({ textColor: '#a3a3a3', fontFamily: 'x' }), /color:#ffffff;[\s\S]*opacity:0\.85/);
    assert.match(attributionStyle({ textColor: '#404040', fontFamily: 'x' }), /opacity:0\.6/);
});
