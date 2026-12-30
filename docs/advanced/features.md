---
editLink: false
---

<!-- Made by packages/arincen-charts-docs/sync-advanced.mjs from @arincen/advanced-charts' own docs: edit those, then run it. -->

# Features you can turn on and off

The widget's parts are named, and you choose which are on when you make it (TradingView calls these featuresets):

```js
createChartWidget(box, {
    engine, datafeed, symbol: 'AAPL',
    features: { disabled: ['header_compare', 'replay'], enabled: [] },
});
```

Every part is on unless you turn it off, except the licensed ones, which are on only with their licence. The list of names, with whether each is on by default, is `FEATURES` (exported); `widget.features()` gives the ones on now.

```js
import { FEATURES } from '@arincen/advanced-charts';
Object.keys(FEATURES);   // every name
```

## The top bar

| Name | What it controls |
|---|---|
| `header` | the whole top bar; off, every `header_*` part goes with it |
| `header_symbol_search` | the instrument button and its search |
| `header_resolutions` | the resolution menu |
| `header_chart_type` | the chart type menu (candles, bars, line…) |
| `header_indicators` | the Indicators button |
| `header_alert` | the price alert bell; shown only when you also pass `onAlert` |
| `header_layouts` | the layouts menu (save, open, rename layouts) |
| `header_settings` | the chart settings button |
| `header_screenshot` | the picture button (download, copy, open) |
| `header_fullscreen` | the full screen button |
| `header_compare` | the Compare button and the compared instruments' chips |
| `header_undo_redo` | undo and redo |

## Around the chart

| Name | What it controls |
|---|---|
| `replay` | bar replay: its button in the top bar and its bar under the chart |
| `left_toolbar` | the drawing tools down the side |
| `drawing_bar` | the floating bar over a picked drawing (colour, width, style…) |
| `object_tree` | the object tree (the list of drawings and indicators), and its entries in the menus |
| `price_plus` | the **+** on the price scale: an alert (with `onAlert`), an order (with trading) or a line at that price |
| `context_menu` | the chart's menu on a long press or right click |
| `keyboard_shortcuts` | every key of the chart: undo and redo (Ctrl+Z, Ctrl+Shift+Z, Ctrl+Y), Delete, the Alt+letter tools, and the replay's keys (Space, Shift+→, Escape). Off: none of them; Escape still puts a drawing tool down |
| `autosave` | the chart kept as the reader leaves it and put back next time (see [Where layouts are kept](./storage)) |
| `grid` | several charts on one screen (one, two side by side, two one above the other, four), each its own instrument; the top bar and tools are the chart pressed last; instrument, timeframe and crosshair can be synced. Kept in your storage under `grid` |
| `tabs` | tabs under the chart, each a screen of its own (its layout of charts, each chart's instrument and timeframe), named by its first chart. Kept under `tabs` |
| `currency_menu` | the currency button over the price scale, where your feed lists other `currencies` for the instrument ([Your data (datafeed)](./datafeed)) |
| `bottom_ranges` | the range buttons under the chart (1D, 5D, 1M…) |
| `go_to_date` | the go-to-date button under the chart |
| `time_zone_menu` | the clock and time zone menu under the chart |
| `legend` | the legend at the top left (instrument, prices, indicators) |
| `scale_controls` | the % · log · auto switches at the bottom right |
| `nav_buttons` | the scroll and zoom buttons over the chart |
| `fundamentals` | a company's figures in the indicator picker (needs your `getFundamentals`, see [Your data (datafeed)](./datafeed)). Off: the chart never calls `getFundamentals` |
| `patterns` | candlestick and chart patterns in the indicator picker |
| `company_events` | a company's dividends, splits and fair value along the bottom, from your feed's `getCompanyEvents`. Off: the chart never calls `getCompanyEvents` |
| `ai` | the AI button and its panel, shown only when you give `ai.ask` (your own model: [Widget options](./widget-options#your-own-ai-button-ai)) |

## Licensed

These follow the licence key, whatever you ask (see [Your licence key](./licence)).

| Name | Default | |
|---|---|---|
| `trading` | off | on with a licence that grants trading (and then on unless you turn it off); the trading panel also needs your `broker` |
| `studio` | off | on with a licence that has Studio (and then on unless you turn it off) |
| `branding` | on | the Arincen Charts mark and link. With no licence, or a free one, it is always on, whatever you ask. With a paid licence you may turn it off (`disabled: ['branding']`), and with Business, Unlimited or the Trading Platform show your own `brand` |

Asking for `trading` or `studio` in `enabled` without the licence does nothing; turning `branding` off without a paid licence does nothing.

## In code

`resolveFeatures(choices, licence)` is the rule the widget uses, exported for your own controls around it:

```js
import { resolveFeatures } from '@arincen/advanced-charts';

resolveFeatures({ disabled: ['replay'] }, licence).has('replay');   // false
```
