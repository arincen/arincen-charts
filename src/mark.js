/**
 * The attribution mark.
 *
 * A real anchor element laid over the canvas, because a canvas cannot hold a
 * link: everything drawn on it is pixels, so a logo painted there would be an
 * image of a link rather than one you can follow, and a screen reader would
 * find nothing at all.
 *
 * The logo and the name. Not the brand SVG, which is fifteen kilobytes —
 * larger than this entire library — but the mark alone as three paths
 * (mark-paths.js), about a kilobyte gzipped, beside a wordmark of a few dozen
 * bytes.
 *
 * It is default-on and removable in a single option, which is a deliberate
 * position rather than a weak one: the licence asks for credit and does not
 * demand it, and a mark that cannot be turned off is a mark that gets the
 * library rejected in review.
 */

import { ICON_PATHS } from './mark-paths.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

/** How strongly the mark shows: seen, not shouting (0.45 was missed, Bahaa, 5 Dec 2026); 0.9 under the pointer. */
const MARK_OPACITY = 0.6;

/**
 * Where the mark sends a reader who follows it.
 *
 * Exported so the page it names can be asserted to exist. A wordmark on every
 * chart we draw, pointing at a 404, would be worse than no mark at all.
 *
 * The campaign parameter is the point of the exercise: without it the badge's
 * traffic is indistinguishable from every other visit to that page, and any
 * argument about whether the badge earns its place is instinct against
 * instinct. One plain `utm_source` rather than the usual three — every
 * analytics tool attributes on that alone, and this string is carried in a
 * bundle measured to the byte.
 *
 * Twenty-one bytes gzipped, as it happens. The full triple put the light
 * build over its ceiling.
 */
export const ATTRIBUTION_URL = 'https://en.arincen.com?utm_source=chart-badge';

/**
 * The mark's inline style, split out from the DOM work so the placement rule
 * can be tested without a browser.
 *
 * Every value is inline because a published library cannot assume the page it
 * lands on has any particular stylesheet, and must not add one.
 *
 * Bottom left in every language, as TradingView's (Bahaa, 3 Dec 2026): moved
 * to the right in Arabic it sat under the price scale's buttons (% / log /
 * auto), and the time axis, the prices and the scale do not turn round in
 * Arabic either.
 *
 * A chart that draws its own marks along the foot of the prices (the advanced chart's event badges) lifts it clear of
 * them with `layout.attributionOffset`, pixels more above the time axis (5 Dec 2026): hidden behind a row of badges, the
 * mark was not seen at all.
 *
 * @param {Object} layout the chart's layout options
 * @param {number} [offset] how far above the bottom edge to sit
 * @return {string}
 */
/**
 * Whether a colour is light (a dark chart's text): '#rrggbb', '#rgb' or 'rgb(a)(…)'; unknown is not light.
 *
 * @param {string} color
 * @return {boolean}
 */
export function isLightColor(color) {
    const text = String(color ?? '').trim();
    let rgb = null;
    const hex = text.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
    if (hex) {
        const full = hex[1].length === 3 ? [...hex[1]].map((digit) => digit + digit).join('') : hex[1];
        rgb = [0, 2, 4].map((at) => parseInt(full.slice(at, at + 2), 16));
    } else {
        const parts = text.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i);
        rgb = parts ? parts.slice(1, 4).map(Number) : null;
    }

    return rgb !== null && (0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]) / 255 > 0.5;
}

/**
 * The mark's colour: the chart's text colour, but white on a dark chart (Bahaa, 6 Dec 2026: "in dark, Arincen Charts
 * should be white"), where the text's grey read as faded.
 *
 * @param {Object} layout
 * @return {string}
 */
export function attributionColor(layout) {
    return isLightColor(layout?.textColor) ? '#ffffff' : layout?.textColor;
}

/** How strongly the mark shows on a dark chart: white, read as white (60% of white read as grey). */
const DARK_MARK_OPACITY = 0.85;

/** The mark's resting opacity for the chart's colours. */
export function attributionOpacity(layout) {
    return isLightColor(layout?.textColor) ? DARK_MARK_OPACITY : MARK_OPACITY;
}

export function attributionStyle(layout, offset = 6, left = 8) {
    const lifted = Number.isFinite(layout.attributionOffset) ? Math.max(0, layout.attributionOffset) : 0;

    return [
        'position:absolute',
        `bottom:${Math.max(6, offset) + lifted}px`,
        `left:${left}px`,
        'z-index:2',
        'display:flex',
        'align-items:center',
        'gap:4px',
        // 13 px, a little bigger than the chart's own text so it is read, not lost (Bahaa, 5 Dec 2026).
        `font:500 13px/1 ${layout.fontFamily}`,
        `color:${attributionColor(layout)}`,
        `opacity:${attributionOpacity(layout)}`,
        'text-decoration:none',
        'letter-spacing:0.01em',
        'pointer-events:auto',
        'transition:opacity .2s',
    ].join(';');
}

/**
 * Moves an existing mark clear of the time axis.
 *
 * The mark used to sit six pixels off the bottom, which is inside the strip
 * the time labels are drawn in — so on any chart with a visible time axis the
 * first date was painted straight through it. It sits above the axis now, and
 * follows it: the axis appears, disappears and changes height as options and
 * fonts change.
 *
 * @param {HTMLAnchorElement|null} mark
 * @param {Object} layout
 * @param {number} offset
 * @param {number} [left] from the chart's left edge: past a price scale on the left, never under its labels
 */
export function placeAttributionMark(mark, layout, offset, left = 8) {
    if (mark) {
        mark.style.cssText = attributionStyle(layout, offset, left);
        mark.layoutNow = layout;
    }
}

/**
 * @param {HTMLElement} container the chart's own element, which is positioned
 * @param {Object} layout the chart's layout options
 * @return {HTMLAnchorElement}
 */
export function createAttributionMark(container, layout) {
    const link = document.createElement('a');

    link.href = ATTRIBUTION_URL;
    link.target = '_blank';
    link.rel = 'noopener';
    link.dir = 'ltr';

    // The mark itself, rather than its name alone. Inline because a published
    // library must not make a page fetch anything from us in order to draw a
    // chart, and built with `createElementNS` rather than assigned as
    // `innerHTML`: an application running under Trusted Types refuses an HTML
    // string outright, and a charting library is not worth a CSP exception.
    const svg = document.createElementNS(SVG_NS, 'svg');

    svg.setAttribute('viewBox', '0 0 195 150');
    svg.setAttribute('fill', 'currentColor');
    svg.setAttribute('aria-hidden', 'true');
    svg.style.cssText = 'height:1.05em;width:auto;display:block';

    for (const data of ICON_PATHS) {
        const path = document.createElementNS(SVG_NS, 'path');

        path.setAttribute('d', data);
        svg.appendChild(path);
    }

    link.appendChild(svg);
    link.appendChild(document.createTextNode('Arincen Charts'));

    link.style.cssText = attributionStyle(layout);

    link.addEventListener('mouseenter', () => { link.style.opacity = '0.9'; });
    link.addEventListener('mouseleave', () => { link.style.opacity = String(attributionOpacity(link.layoutNow ?? layout)); });

    container.appendChild(link);

    return link;
}
