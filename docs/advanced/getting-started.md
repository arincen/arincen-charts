---
editLink: false
---

<!-- Made by packages/arincen-charts-docs/sync-advanced.mjs from @arincen/advanced-charts' own docs: edit those, then run it. -->

# Getting started

Arincen Advanced Charts is the advanced chart, self-hosted: you serve it from your own site and feed it your own data. It needs three things from you: the engine, a box to draw in, and a datafeed.

## 1. Install

```sh
npm install @arincen/charts @arincen/advanced-charts
```

Until the package is published to npm, the build is handed over as files: put `dist/` in your project and import from it in the same way.

`@arincen/charts` is the engine the chart draws with (free, MIT). It is a peer dependency: you install it once, and the same copy serves any other chart on your site.

No bundler? Both packages are plain ES modules: copy `@arincen/charts/dist/full.mjs` and `@arincen/advanced-charts/dist/` to your server and import them by address.

## 2. A box with a height

```html
<div id="chart" style="height: 600px"></div>
```

The widget fills the box it is given and follows its size.

## 3. The widget

```js
import * as engine from '@arincen/charts/full';
import { createChartWidget } from '@arincen/advanced-charts';
import { myDatafeed } from './my-datafeed.js';

const widget = createChartWidget(document.getElementById('chart'), {
    engine,
    datafeed: myDatafeed,
    symbol: 'AAPL',
    resolution: '1D',
    theme: 'light',
});
```

`engine` must be the **full** build (`@arincen/charts/full`): it has the panes, scales and custom drawing the advanced chart needs.

The datafeed is four methods against your own servers: [Your data (datafeed)](./datafeed). To try the widget before yours is written, start from the demo's `sample-datafeed.js` (made-up prices, no server; sent with the demo, not inside the installed package).

## 4. What next

- Turn parts on and off: [Features on and off](./features)
- Your colours, font, logo and words: [Your colours and brand](./white-label)
- Keep drawings and layouts on your server: [Where layouts are kept](./storage)
- Every option and method: [Widget options](./widget-options)
- Your licence key: [Your licence key](./licence)
- In your mobile app, with your app's own bars and sheets: [In your mobile app](./mobile)

## In a framework

The widget is plain DOM: make it when the box is on the page, destroy it when the box goes.

```js
// React
useEffect(() => {
    const widget = createChartWidget(ref.current, { engine, datafeed, symbol });
    return () => widget.destroy();
}, []);
```

```js
// Vue
onMounted(() => { widget = createChartWidget(box.value, { engine, datafeed, symbol: props.symbol }); });
onBeforeUnmount(() => widget?.destroy());
```

Change the instrument or theme with the widget's methods (`widget.setSymbol('MSFT')`, `widget.setTheme('dark')`) rather than making it again. Language is chosen when it is made: make it again for another.

## The free chart and the mark

On your own computer (`localhost`, a `.test` name) the chart works as soon as it is installed. Before it goes on a public website, register that website at [en.arincen.com/arincen-charts/advanced/register](https://en.arincen.com/arincen-charts/advanced/register): its free key arrives at once; pass it as `licenceKey`. Without one, the chart shows how to get it. The free chart keeps the Arincen Charts mark and its link, which must stay ([Your licence key](./licence)).

## Browsers

Current Chrome, Edge, Firefox and Safari (the code is ES2022). Licence keys are checked with the browser's WebCrypto, which browsers give to https pages and localhost only.
