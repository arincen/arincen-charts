---
editLink: false
---

<!-- Made by packages/arincen-charts-docs/sync-advanced.mjs from @arincen/advanced-charts' own docs: edit those, then run it. -->

# The datafeed

The chart never fetches prices itself. Every price comes through the datafeed you pass, written against your own servers, your own data and your own data licences. The package contains no market data; its only request of its own is the check-in ([Your licence key](./licence#the-check-in)), which carries no data.

If your data server already speaks TradingView's UDF protocol, `createUdfDatafeed('https://data.your-site.example/udf')` (exported) is a datafeed over it, asking the address you give and no other.

A datafeed is a plain object with four methods, and two more where you have the figures. The widget checks the four at once (`checkDatafeed`) and throws `The datafeed has no getBars, …` when one is missing, rather than failing later.

```js
import { checkDatafeed } from '@arincen/advanced-charts';

checkDatafeed(myDatafeed);   // throws at once if a method is missing; returns the feed
```

Times are UTC seconds everywhere. Bars are oldest first, and each bar's `time` is the start of its period.

## searchSymbols(query)

What matches what the reader typed in the symbol search (and the compare window).

```js
async searchSymbols(query) {
    return [
        { symbol: 'AAPL', name: 'Apple Inc.', description: 'Apple Inc.', exchange: 'NASDAQ', type: 'stock' },
    ];
}
```

| Field | |
|---|---|
| `symbol` | what `resolveSymbol` is called with when the reader picks it |
| `name` | shown in the list |
| `description` | optional, shown under it |
| `exchange` | optional |
| `type` | optional ('stock', 'forex', 'crypto'…), shown in the list |
| `logo` | optional, an image's URL: shown round at the row's start (else its first letter in a circle) |
| `price`, `change`, `changePercent` | optional numbers: the last price and the day's change, shown at the row's end (green up, red down) in place of the type and exchange |
| `digits` | optional, the decimals `price` and `change` are written with |

Nothing typed, the answers are listed under "Popular": answer `''` with the instruments you would offer first.

## resolveSymbol(symbol)

One instrument's facts. Rejects (throws) for one you do not know.

```js
async resolveSymbol(symbol) {
    return {
        symbol: 'AAPL',
        name: 'Apple Inc.',
        exchange: 'NASDAQ',
        currency: 'USD',
        digits: 2,
        resolutions: ['1', '5', '15', '60', '240', '1D', '1W', '1M'],
        hasVolume: true,
        session: { timeZone: 'America/New_York', open: '09:30', close: '16:00' },
    };
}
```

| Field | |
|---|---|
| `symbol` | what the other methods are asked about again |
| `name` | the instrument's name, in the legend |
| `description` | optional; when given, the legend shows it in the symbol's place |
| `exchange` | optional, in the legend |
| `currency` | optional ('USD') |
| `digits` | optional: the decimals a price is shown to |
| `resolutions` | the resolutions it can be drawn in (below) |
| `hasVolume` | optional; `false` hides the volume and the indicators that need it |
| `session` | optional; `null` (or none) for a market that never closes, such as crypto |
| `type` | optional ('stock', 'forex', 'crypto'…) |
| `images` | optional: picture addresses drawn before the name in the legend (two for a pair) |
| `currencies` | optional: other currencies it may be shown in; when the reader picks one, `getBars` is asked with `range.currency` |
| `arabCurrencies` | optional: which of `currencies` the currency menu lists apart, under "Arab currencies" (its own and the dollar first, the rest under "World currencies") |
| `logo` | optional, an image's URL: the top bar shows it round beside the symbol |
| `fundamentals` | optional: the `FUNDAMENTALS` keys you have figures for; the indicator picker offers those alone (below) |

### Resolutions

`'1'`, `'5'`, `'15'`, `'30'`, `'60'`, `'240'` are minutes; `'1D'`, `'1W'`, `'1M'` a day, a week and a month (`RESOLUTIONS` in the package).

### Session

| Field | |
|---|---|
| `timeZone` | the market's IANA zone, `'America/New_York'` |
| `open`, `close` | its regular hours on its own clock, `'09:30'`, `'16:00'` |
| `weekStart` | optional: the day its week begins, 0 Sunday … 6 Saturday |
| `tradingDays` | optional: the days it trades, the same numbers (a Saudi stock's `[0, 1, 2, 3, 4]`) |
| `holidays` | optional: the dates it is closed, `'YYYY-MM-DD'` on its own calendar |
| `earlyCloses` | optional: the dates it closes early, `{ 'YYYY-MM-DD': 'HH:MM' }` |

With a session, minute bars outside the regular hours are hidden unless the reader turns extended hours on, and day, week and month bars start on the market's own days.

## getBars(symbolInfo, resolution, range)

A page of bars. `range.to` is `null` for the newest bars; otherwise give the bars **before** `to`, the chart asking page after page as the reader scrolls back. Return `noData: true` when there is nothing older, and the chart stops asking.

```js
async getBars(symbolInfo, resolution, { to }) {
    const bars = await myServer.bars(symbolInfo.symbol, resolution, { before: to, limit: 300 });
    return {
        bars: bars.map((bar) => ({ time: bar.t, open: bar.o, high: bar.h, low: bar.l, close: bar.c, volume: bar.v })),
        noData: bars.length === 0,
    };
}
```

A bar is `{ time, open, high, low, close, volume? }`. A page that fails (rejects) is asked for again a few seconds later; it is not taken for the end of history.

`range` may carry more than `to`, from the reader's settings: `adjust: 'dividends'` when they asked for prices adjusted for dividends, and `currency` when they asked to see it in one of its `currencies` (the price scale's currency button, shown only where `currencies` lists one). For a currency, answer with the bars converted, each at its own day's rate, and `{ bars, noData, currency, rate }`, `rate` today's (the live prices are converted with it). The rates are yours; the widget converts nothing itself. Ignore what you do not support.

## subscribeBars(symbolInfo, resolution, onPrice, onBar)

Live prices while the instrument is on screen. Return the function that stops them; the chart calls it when the instrument or resolution changes, and when the widget is destroyed.

```js
subscribeBars(symbolInfo, resolution, onPrice, onBar) {
    const socket = myStream.subscribe(symbolInfo.symbol, (tick) => onPrice(tick.price, tick.time));
    return () => socket.close();
}
```

- `onPrice(price, time)`: a trade or quote. The chart builds the forming bar itself, and starts a new bar when `time` passes into the next period.
- `onBar(bar)`: a whole bar, when your server sends bars rather than prices (a closed bar with its final volume, for example).

Call either, or both.

## Optional: getCompanyEvents(symbolInfo)

A company's dividends and splits along the time axis, and its fair value on the price scale, from your own data. Leave the method out and the chart shows none.

```js
async getCompanyEvents(symbolInfo) {
    return {
        events: [
            { kind: 'dividend', time: 1765756800, amount: 0.26 },
            { kind: 'split', time: 1598832000, ratio: '4:1' },
        ],
        valuation: null,
    };
}
```

- A dividend: `{ kind: 'dividend', time, amount }`, the amount a share in the instrument's currency.
- A split: `{ kind: 'split', time, ratio: 'after:before' }` (`'4:1'` reads "4-for-1").
- `valuation`: `null`, or `{ fair_value: { value, low, high, gap_percent }, score }` to draw a fair value band.

Each kind shows as the reader's settings have it. A failure (reject) shows none.

## Optional: getFundamentals(symbolInfo, key, period)

A company's figures, drawn as indicators in a pane of their own (revenue, margins, P/E…), from your own data. `key` is one of `FUNDAMENTALS` (exported by the package: `FUNDAMENTALS.map((one) => one.fundamental)`), `period` the period the reader chose for it, when it has one.

The indicator picker offers a company's figures only where its `resolveSymbol` answer lists them in `fundamentals` (`['revenue', 'pe-ratio']`), so an instrument you have no figures for shows none.

```js
async getFundamentals(symbolInfo, key, period) {
    return {
        lines: [
            { key: 'value', points: [[1735603200, 94930000000], [1743379200, 95360000000]] },
        ],
    };
}
```

- `lines`: each `{ key, points }`, `points` as `[time, value]` pairs, oldest first. The figure is the line keyed `'value'`; a few have a second line (the forward P/E is `'forward'`).
- A ratio with a long-run average may add `range: { average, years }`, drawn dashed across those years.
- A failure, or `{ lines: [] }`, draws nothing.

## Other methods

The chart also looks for a few methods arincen.com's own feed has (`getEconomicEvents`, `getNews`, `getSmartMoney`, `getCommunity`). They are not part of this version's contract and their shapes may change; leave them out.

## A sample

The demo's `sample-datafeed.js` (sent with the demo) is a whole datafeed made of made-up prices: fictional instruments, a seeded random walk, a new price each second, no request anywhere. Start from it.
