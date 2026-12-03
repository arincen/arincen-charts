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
 * @param {Object} layout the chart's layout options
 * @param {number} [offset] how far above the bottom edge to sit
 * @return {string}
 */
export function attributionStyle(layout, offset = 6) {
    return [
        'position:absolute',
        `bottom:${Math.max(6, offset)}px`,
        'left:8px',
        'z-index:2',
        'display:flex',
        'align-items:center',
        'gap:4px',
        `font:500 11px/1 ${layout.fontFamily}`,
        `color:${layout.textColor}`,
        'opacity:0.45',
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
 */
export function placeAttributionMark(mark, layout, offset) {
    if (mark) {
        mark.style.cssText = attributionStyle(layout, offset);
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
    link.addEventListener('mouseleave', () => { link.style.opacity = '0.45'; });

    container.appendChild(link);

    return link;
}
