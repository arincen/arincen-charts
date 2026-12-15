/**
 * The Advanced Charts section of docs.arincen.com/charts, made from the package's own documentation (Bahaa, 15 Dec
 * 2026): packages/arincen-charts-pro/README.md and docs/*.md, the same pages npm ships with @arincen/advanced-charts,
 * so the site and the package never say two things.
 *
 * Written into advanced/ and committed: the public mirror carries this folder without the package beside it, and
 * Cloudflare Pages builds the site from the mirror. Run it after changing the package's docs; tests/js/docs-advanced.test.js
 * fails while the pages here are not what it makes.
 *
 *     node packages/arincen-charts-docs/sync-advanced.mjs
 */
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const PACKAGE = join(HERE, '../arincen-charts-pro');
const OUT = join(HERE, 'advanced');

/** The terms on arincen.com (the package's LICENSE, shown there). */
const TERMS_URL = 'https://en.arincen.com/arincen-charts/advanced/terms';

/** The sidebar's order and names: the package's pages, the README first as the overview. */
export const ADVANCED_PAGES = [
    { file: 'README.md', page: 'index', text: 'Overview' },
    { file: 'docs/getting-started.md', page: 'getting-started', text: 'Getting started' },
    { file: 'docs/datafeed.md', page: 'datafeed', text: 'Your data (datafeed)' },
    { file: 'docs/widget-options.md', page: 'widget-options', text: 'Widget options' },
    { file: 'docs/features.md', page: 'features', text: 'Features on and off' },
    { file: 'docs/storage.md', page: 'storage', text: 'Where layouts are kept' },
    { file: 'docs/white-label.md', page: 'white-label', text: 'Your colours and brand' },
    { file: 'docs/licence.md', page: 'licence', text: 'Your licence key' },
    { file: 'docs/mobile.md', page: 'mobile', text: 'In your mobile app' },
    { file: 'docs/trading.md', page: 'trading', text: 'Trading' },
    { file: 'docs/trading-bridge.md', page: 'trading-bridge', text: 'The MetaTrader bridge' },
];

const PAGE_OF = Object.fromEntries(ADVANCED_PAGES.map((one) => [one.file.replace(/^docs\//, ''), one.page]));

/**
 * One page as the site shows it: its links to the other pages made the site's, the licence pointed at the terms on
 * arincen.com, and no "suggest a change" link (the page is made from the package, not edited here).
 *
 * @param {string} text  the package's markdown
 */
export function sitePage(text) {
    const titleOf = Object.fromEntries(ADVANCED_PAGES.map((one) => [one.page, one.text]));
    const linked = text.replace(/\[([^\]]*)\]\(([^)\s]+)\)/g, (whole, label, target) => {
        // The README's links to these very pages on the docs site (absolute, so they work on npm too): kept in the site.
        const own = target.match(/^https:\/\/docs\.arincen\.com\/charts\/advanced\/([a-z-]*)(#[^)]*)?$/);
        if (own) {
            return `[${label}](./${own[1]}${own[2] ?? ''})`;
        }
        if (/^(https?:|mailto:|#)/.test(target)) {
            return whole;
        }
        const [path, anchor] = target.split('#');
        const name = path.replace(/^(\.\/)?(docs\/)?/, '');
        if (name === 'LICENSE' || name === '../LICENSE') {
            return `[${label}](${TERMS_URL})`;
        }
        if (name === 'NOTICE' || name === '../NOTICE') {
            return `[${label}](https://www.npmjs.com/package/@arincen/advanced-charts?activeTab=code)`;
        }
        const page = PAGE_OF[name];
        if (! page) {
            return whole;
        }

        // A link whose words are the file's own name ("docs/datafeed.md") reads as the page's title on the site.
        const words = /\.md$/.test(label) ? titleOf[page] : label;

        return `[${words}](./${page === 'index' ? '' : page}${anchor ? `#${anchor}` : ''})`;
    });
    // Text that Vue would read as its own (a {{ }} outside code) is left as the package wrote it: VitePress compiles each
    // page, and such text has none today; the build fails loudly if one appears.
    const head = '---\neditLink: false\n---\n\n<!-- Made by packages/arincen-charts-docs/sync-advanced.mjs from @arincen/advanced-charts\' own docs: edit those, then run it. -->\n\n';

    return head + linked.trimStart();
}

/** Every page, by its file name in advanced/. */
export function advancedPages() {
    return Object.fromEntries(ADVANCED_PAGES.map((one) => [
        `${one.page}.md`,
        sitePage(readFileSync(join(PACKAGE, one.file), 'utf8')),
    ]));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
    rmSync(OUT, { recursive: true, force: true });
    mkdirSync(OUT, { recursive: true });
    for (const [name, text] of Object.entries(advancedPages())) {
        writeFileSync(join(OUT, name), text);
    }
    console.log(`advanced/: ${readdirSync(OUT).length} pages`);
}
