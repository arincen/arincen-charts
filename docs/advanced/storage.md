---
editLink: false
---

<!-- Made by packages/arincen-charts-docs/sync-advanced.mjs from @arincen/advanced-charts' own docs: edit those, then run it. -->

# Storage: drawings, layouts and settings

What a reader does on the chart is kept: their drawings on each instrument, their settings, their indicators' defaults, their saved layouts. Where it is kept is yours to choose.

## The default: the browser

With no `storage` option the widget keeps everything in the page's `localStorage`, under the prefix `arincen-charts-pro:`. Where the browser refuses (a private window, blocked site data) it keeps it in memory instead: the chart works, and forgets on reload.

```js
import { browserStorage } from '@arincen/advanced-charts';

createChartWidget(box, { engine, datafeed, symbol: 'AAPL', storage: browserStorage('my-site-charts:') });
```

`browserStorage(prefix = 'arincen-charts-pro:', backing = localStorage)` takes another prefix (two charts on one site that should not share), or another `Storage`-like object (`sessionStorage`).

## Your own: three methods

To keep a reader's charts on your server (so they follow them from one device to another), pass an object with three methods. Each **must return a Promise** (write them `async`): the chart calls `.catch()` on what `set` returns.

```js
const storage = {
    // The value kept under `key`, or undefined when there is none.
    async get(key) {
        const response = await fetch(`/api/chart-store/${encodeURIComponent(key)}`);
        return response.status === 404 ? undefined : response.json();
    },
    // Keep `value` (plain JSON) under `key`, replacing what was there.
    async set(key, value) {
        await fetch(`/api/chart-store/${encodeURIComponent(key)}`, { method: 'PUT', body: JSON.stringify(value) });
    },
    async remove(key) {
        await fetch(`/api/chart-store/${encodeURIComponent(key)}`, { method: 'DELETE' });
    },
};

createChartWidget(box, { engine, datafeed, symbol: 'AAPL', storage });
```

These requests are yours, to your own server: the package makes none of its own.

Values are plain JSON. A `get` that fails (rejects) is read as nothing kept; a `set` that fails is ignored, and the chart carries on.

`set` is sometimes given a third argument, `{ removed: boolean }`, with an instrument's drawings: `true` when the reader took a drawing away, so a store that merges changes from several devices knows the shorter list is meant. You may ignore it and store the list as given.

## The keys

| Key | What is kept |
|---|---|
| `chartSettings` | the settings window's choices (colours, scales, events, extended hours…) |
| `drawingSettings` | the magnet and the cursor |
| `drawingDefaults` | each drawing tool's own style, as the reader last set it |
| `drawingUsage` | which drawing tools the reader uses most |
| `indicatorDefaults` | each indicator's inputs and style, as the reader saved them |
| `drawings:<symbol>` | the reader's drawings on one instrument (`drawings:AAPL`) |
| `state` | the chart's own snapshot, written as the reader works (the widget itself puts the chart back from `lastChart`) |
| `layouts` | the reader's saved layouts |
| `layoutOpen` | which layout is open |
| `lastChart` | the chart as the reader left it (its indicators, chart type, scale, compares and settings; the instrument and timeframe stay yours), put back next time |

The list is for a store that wants to know what it holds; a store that keeps any key it is given needs no change when a later version adds one.

## Turning it off

With the `autosave` feature off (`features: { disabled: ['autosave'] }`) the chart as the reader left it (`lastChart`) is neither kept nor put back; their drawings, settings and saved layouts still are. See [Features on and off](./features).
