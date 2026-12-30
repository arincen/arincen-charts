---
editLink: false
---

<!-- Made by packages/arincen-charts-docs/sync-advanced.mjs from @arincen/advanced-charts' own docs: edit those, then run it. -->

# Arincen Advanced Charts

**The advanced chart arincen.com runs on, for your own site.** Candles and nine other chart types, drawing tools, nearly 90 indicators, chart patterns, compare, layouts, bar replay, English and Arabic (right to left), light and dark, in your colours and font. One call puts it on any page, whatever framework the page is made with.

It is self-hosted and it is the chart only:

- **You bring the data.** The chart asks your datafeed for prices (four methods, below). It never comes with ours.
- **Your data stays yours.** The package never asks us for prices and never sends us your data or your readers'. Its one request of its own is a check-in: each page showing the chart tells arincen.com the website's address, the version and the key's id, nothing else, no cookies. The chart works the same when it is blocked (behind your firewall) or when arincen.com is down. Every other connection is one you ask for, to the address you give: a UDF datafeed (`createUdfDatafeed`) or a broker connector for trading.
- **Free on your website, once registered.** Register the website on [arincen.com](https://en.arincen.com/arincen-charts/advanced/register) (its address and your email): its free key arrives at once and keeps the Arincen Charts mark on. On your own computer (localhost, a `.test` name) it works without a key, to try.
- **The licence is checked in the browser,** from a signed key. A key that is not valid on a page shows the free chart with our mark; your page never breaks because of its licence.

## Ways to use it

| | What you get |
|---|---|
| **[Arincen Charts](https://www.npmjs.com/package/@arincen/charts)** (free library, MIT) | The charting engine this package is built on, on its own. |
| **Widgets hosted by us** | A chart in an iframe or a script tag, with our data. Not this package. |
| **Advanced chart, free** | This package with no licence key: everything below except the paid parts, with the Arincen Charts mark and its link on the chart. The mark and link must stay. |
| **Advanced chart, paid** | The mark comes off (Developer), or your own logo goes on (Business, Unlimited). Needs a licence key for your domains. |
| **Trading platform** (paid) | The advanced chart with trading: orders and positions on the chart, through your broker connection. Needs a licence key. |
| **Studio** (paid add-on) | Pictures and videos made from the chart, ready to post, in your brand. Added to any paid plan. |

Prices, and buying by card: [Arincen Advanced Charts](https://en.arincen.com/arincen-charts/advanced).

## Quick start

```sh
npm install @arincen/charts @arincen/advanced-charts
```

Until the package is published to npm, the build is handed over as files: put `dist/` in your project and import from it in the same way.

```js
import * as engine from '@arincen/charts/full';
import { createChartWidget } from '@arincen/advanced-charts';

const widget = createChartWidget(document.getElementById('chart'), {
    engine,                 // the full build of @arincen/charts
    datafeed: myDatafeed,   // your data, see below
    symbol: 'AAPL',
    resolution: '1D',
    theme: 'dark',
    locale: 'en',
    licenceKey: '…',        // leave it out for the free chart
});
```

The box you pass needs a height; the chart fills it.

In another language, load its words. 23 languages are included, each a file of its own, so a page downloads only the one it shows ([the list](./white-label#words)):

```js
import { createChartWidget, loadWords } from '@arincen/advanced-charts';

createChartWidget(box, { engine, datafeed, symbol: 'AAPL', locale: 'es', words: await loadWords('es') });
```

## Your datafeed in four methods

```js
const myDatafeed = {
    // The search box: what matches what the reader typed.
    async searchSymbols(query) {
        return [{ symbol: 'AAPL', name: 'Apple Inc.', exchange: 'NASDAQ', type: 'stock' }];
    },
    // One instrument's facts: its name, decimals, market hours, the resolutions it has.
    async resolveSymbol(symbol) {
        return { symbol, name: 'Apple Inc.', currency: 'USD', digits: 2, resolutions: ['1', '5', '60', '1D', '1W'], session: null };
    },
    // Bars, oldest first, times in UTC seconds. `to` null: the newest; otherwise the page before it.
    async getBars(symbolInfo, resolution, { to }) {
        return { bars: [{ time: 1765756800, open: 1, high: 2, low: 0.5, close: 1.5, volume: 1000 }], noData: false };
    },
    // Live prices; returns the function that stops them.
    subscribeBars(symbolInfo, resolution, onPrice, onBar) {
        const socket = openYourStream(symbolInfo.symbol, (tick) => onPrice(tick.price, tick.time));
        return () => socket.close();
    },
};
```

Two more are optional, from your own data where you have it: `getCompanyEvents` (dividends and splits along the time axis, a fair value) and `getFundamentals` (a company's figures as indicators). See [the datafeed](./datafeed).

## Try it

The demo (in our repository, sent on request; not inside the installed package) has a page with a made-up datafeed (fictional instruments, seeded random prices, a tick a second; no request to any server). Build the package, serve the `packages/` folder (`python3 -m http.server` in it) and open `/arincen-charts-pro/demo/`.

## Documentation

On [docs.arincen.com/charts/advanced](./), and in this package's `docs` folder:

- [Getting started](./getting-started)
- [The datafeed](./datafeed)
- [Storage: drawings, layouts and settings](./storage)
- [Widget options and methods](./widget-options)
- [Features you can turn on and off](./features)
- [White label: colours, font, logo, words](./white-label)
- [Your licence key](./licence)
- [Trading](./trading)
- [The MetaTrader bridge](./trading-bridge)

## Licence

Commercial: see [LICENSE](https://en.arincen.com/arincen-charts/advanced/terms) (in this package too). The free use is for public websites with the Arincen Charts mark and link kept; white label and trading need a licence key. Third-party notices are in the package's NOTICE file.
