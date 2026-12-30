---
editLink: false
---

<!-- Made by packages/arincen-charts-docs/sync-advanced.mjs from @arincen/advanced-charts' own docs: edit those, then run it. -->

# Widget options and methods

```js
const widget = createChartWidget(container, options);
```

`container` is the element to draw in (give it a height). `createChartWidget` throws at once when the element, the engine or a datafeed method is missing.

## Options

| Option | | |
|---|---|---|
| `engine` | required | the full build of the engine: `import * as engine from '@arincen/charts/full'` |
| `datafeed` | required | your data: [Your data (datafeed)](./datafeed) |
| `symbol` | required | the instrument to open with, as your `resolveSymbol` knows it |
| `resolution` | `'1D'` | `'1'`, `'5'`, `'15'`, `'30'`, `'60'`, `'240'`, `'1D'`, `'1W'`, `'1M'` |
| `theme` | `'light'` | `'light'` or `'dark'` |
| `locale` | `'en'` | the reader's language; a right-to-left one (`'ar'`) lays the widget out right to left |
| `words` | | the reader's language's dictionary: `await loadWords(locale)`, 23 languages ([Your colours and brand](./white-label#words)) |
| `translations` | | your own words over ours, by path: `{ indicators: 'Studies' }` ([Your colours and brand](./white-label)) |
| `style` | | `{ light, dark, font, shape }`: colour and shape tokens ([Your colours and brand](./white-label)) |
| `features` | | `{ enabled: [], disabled: [] }`: parts on and off ([Features on and off](./features)) |
| `storage` | the browser's | where drawings, layouts and settings are kept: `{ get, set, remove }` ([Where layouts are kept](./storage)) |
| `id` | the box's `id` | this widget's own name in the browser's storage. With several widgets on one page, give each an `id` (or its box an `id`): each then keeps its own indicators, layouts and drawings |
| `licenceKey` | | your licence key; `licenseKey` is read too ([Your licence key](./licence)) |
| `brand` | | `{ name, logo, url }`: your own mark, with `branding` off, on Business, Unlimited or the Trading Platform |
| `broker` | | your broker connection, for trading (needs a trading licence): `createPaperBroker`, `createTradingViewBroker`, `createCTraderBroker`, `createMtBridgeBroker`, or your own (`checkBroker` says what it lacks) |
| `trading` | | trading's own settings: `{ symbolOf, chartSymbolOf, buttons, brand, oneClick, riskPercent, shortcuts, sound, settings, defaultQty, instruments, feedPrices, notifications, fills, dragSwitchesType, dictionaries }` (see the trading docs) |
| `currencyFlag` | | `(code) => url`: a currency's flag (an image URL) for the price scale's currency button and its menu, as arincen.com's; with none, codes and names only |
| `onAlert` | | `({ symbol, price }) => void`: called by the bell in the top bar; with none there is no bell |
| `app` | | `{}` in the page a mobile app's WebView opens: the chart's state, lists and settings forms go to the app, its calls come in ([In your mobile app](./mobile)) |
| `studio` | | with a licence that has Studio: the picture's brand and look, `{ brand?, colors?, font?, designs? }` ([below](#studio-pictures-to-post-studio)) |
| `ai` | | `{ name?, ask(request) }`: your own model behind an AI button ([below](#your-own-ai-button-ai)); with none there is no button |
| `colors` | | `{ up, down, upVolume, downVolume, line }`: the candles' and volume's colours; the reader's own choices in the settings window go over them. `line` is the line of closes drawn where your feed has no opens |
| `chartType` | candles | how the bars are drawn on a first visit (`CHART_TYPES`) |
| `indicators` | | what a first visit opens with: `[{ id: 'rsi', inputs: { length: 14 } }]` (ids from `INDICATORS`) |
| `chartSettings` | | the settings window's defaults for a first visit: `{ background: '#0b1220', crosshairStyle: 'solid', gridVertical: false }` (every name, with its default, in [examples/settings.js](https://www.npmjs.com/package/@arincen/advanced-charts?activeTab=code)); the reader's own choices go over them |
| `timeZone` | UTC | the clock for an instrument whose `session` is null (crypto, forex); one with a session is drawn on its exchange's clock |
| `chartOptions` | | the engine's own options, passed to its `createChart` as they are (`layout`, `grid`, `crosshair`…). With a free licence the mark stays: `layout.attributionLogo` is set on, `layout.attributionOffset` is left out, and a `layout.fontFamily` or `textColor` carrying more CSS (`;`, `{`, `!important`, `url(`) is left out |

**Every option in one file:** the package ships `examples/settings.js`, every option, part and setting written out with its default and a note, to copy into your project and edit.

`chartType`, `indicators` and `chartSettings` are a first visit's: once the reader has changed the chart, what they left is put back (the `autosave` feature).

## Methods and properties

| | |
|---|---|
| `widget.setSymbol(symbol)` | open another instrument |
| `widget.setResolution(resolution)` | change the resolution |
| `widget.setTheme('light' \| 'dark')` | switch theme, with your colours for it |
| `widget.theme()` | the theme now |
| `widget.on(event, handler)` | listen to an event (below); returns the function that stops listening |
| `widget.run(name, ...args)` | run one of the widget's commands (below) |
| `widget.commands()` | the names of the commands this widget has (a command's control may be off) |
| `widget.ready` | a Promise that settles with the licence once the key is read |
| `widget.licence()` | the licence now: `{ valid, plan, grants, reason?, expires?, … }` |
| `widget.features()` | the names of the features on now |
| `widget.agent` | the chart for your own AI (below) |
| `widget.chart` | the active chart itself (with several on the screen, the one pressed last), for anything the widget has no button for |
| `widget.charts()` | every chart on the screen, the first first |
| `widget.setLayout(name)` | charts on the screen: `'1'`, `'2v'` (two side by side), `'2h'` (one above the other), `'4'` |
| `widget.layout()` | the layout of charts now |
| `widget.destroy()` | take the widget away: its controls, the chart, its live prices, its menus |

Language is chosen when the widget is made: for another, destroy it and make it again with the new `locale` and `words`.

## Commands

`widget.run(name, ...args)` does what the widget's own buttons do, so your own buttons can do it too. A command whose control is turned off (its feature) is not there; `widget.commands()` lists what is.

| Command | |
|---|---|
| `openSymbolSearch()` | the symbol search window |
| `openCompare()` | the compare window |
| `openIndicators()` | the indicator picker |
| `openSettings()` | the chart settings window |
| `openIndicatorSettings(indicator)` | one indicator's settings (an indicator from `widget.chart.indicators()`) |
| `openDrawingSettings(drawing)` | one drawing's settings (a drawing from `widget.chart.drawings()`) |
| `openLayouts(anchor?)` | the layouts menu, opened by an element of yours (else by the top bar's layouts button, or the widget's corner) |
| `toggleObjectTree()` | the object tree panel, open or closed |
| `toggleReplay()` | bar replay, on or off |
| `toggleFullscreen()` | full screen, on or off |
| `screenshot(how)` | a picture of the chart: `'download'` (the default), `'copy'` (to the clipboard), `'open'` (in a new tab), `'canvas'` (returns the canvas, for you to use) |
| `showRange(range)` | `'1D'`, `'5D'`, `'1M'`, `'3M'`, `'6M'`, `'YTD'`, `'1Y'`, `'5Y'`, `'All'` |
| `goToDate(day)` | a day, `'2024-03-15'`: centred on the chart, its history loaded back to it |
| `openChartMenu(at)` | the chart's menu at `{ x, y }`, pixels inside the chart |
| `openScaleMenu(at)` | the price scale's menu (reset, auto, invert, the scale's modes, the lines it shows) at `{ x, y }` on the page |

## Events

`widget.on(event, handler)`:

| Event | Handler gets |
|---|---|
| `licence` | the licence, once the key is read |
| `symbol` | the chart opened another instrument |
| `loading` | bars are loading, or have loaded |
| `indicators` | the indicators changed |
| `drawings` | the drawings changed |
| `chartType` | the chart type changed |
| `currency` | the prices are shown in another currency |
| `activeChart` | another chart of the screen became the active one (its index) |
| `crosshair` | the crosshair moved |
| `compares` | the compared instruments changed |
| `replay` | bar replay's state changed |
| `error` | the chart could not do something (a page of bars that failed, …) |
| `chartSettings` | the reader applied the settings window |
| `layout` | a layout was saved or opened: `{ id, name }` |
| `screenshot` | a picture was taken: `{ how, name }` |
| `notice` | a short message the widget would show the reader ("Layout saved", "Image copied") |
| `agent` | `widget.agent.run` ran actions: `{ actions }` |

## Your own AI button: `ai`

Give the widget your own model and it gets an AI button: a panel beside the chart where the reader asks about the chart or asks for a change ("add RSI", "draw the trend", "show the weekly"), and can mark a stretch of bars to ask about it alone. We run no model and see no question: each one goes to your `ai.ask`, which asks your model (on your server, with your key) and answers.

```js
createChartWidget(box, {
    // …
    ai: {
        name: 'Broker AI',                       // the button's and the panel's name (default "AI")
        ask: (request) => fetch('/chart-ai', {   // your server: examples/ai-server-claude.mjs
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(request),
        }).then((response) => response.json()),
    },
});
```

`ask(request)` is given:

| | |
|---|---|
| `question` | what the reader typed |
| `chart` | what is on the chart now (`agent.read()`) |
| `catalog` | what the model may use (`agent.catalog()`) |
| `tool`, `guide` | the tool and the lines for the system prompt (on your server take them from the package, `AGENT_TOOL` and `AGENT_GUIDE`, not from the page) |
| `range` | the stretch the reader marked, or null: `from`, `to`, `count`, `change_pct`, `high`, `low` and its bars (the last 500) |
| `history` | the questions and answers before it in the panel (the last six) |
| `locale` | the widget's language |

It answers `{ text, actions }`: the words shown to the reader, and the model's actions (its `chart_actions` call's input), which run on the chart as `agent.run()` does them. A plain string is words alone. When it throws, the panel says the AI did not answer.

`examples/ai-server-claude.mjs` is a whole server for Claude (Node, no framework). For OpenAI or Azure OpenAI pass the same tool as a function: `{ type: 'function', function: { name: AGENT_TOOL.name, description: AGENT_TOOL.description, parameters: AGENT_TOOL.input_schema } }`, and answer with the call's parsed arguments as `actions`.

Turn the button off with `features: { disabled: ['ai'] }`; `widget.run('openAi')`, `widget.run('askAi', question)` and `widget.run('closeAi')` work from your own buttons. Each answer is told as `widget.on('ai', ({ question, text, actions }) => …)`.

## Studio, pictures to post: `studio`

With a licence that includes Studio, the top bar has a Studio button. The reader makes a picture of their chart to post, in arincen.com's designs: they choose its format (post, story, YouTube, X / Facebook), its design, the words on it and what it shows. Its Video tab makes a short film of the same chart (the bars coming in one by one, the price drawn by a pen, a zoom out, a focus on the reader's drawing, or still; 5 to 30 seconds), recorded in the browser as MP4 or WebM, which ends on a card with your name, logo and site; it can go through up to five instruments the reader prepared, one after another. Or the reader records themselves: their microphone and camera over their live chart, switching scenes (their camera, the chart with them in a corner, the chart alone, split screen), up to five minutes. Then they can edit it: each part's scene, speed and way in, a part split or taken out, words on the video, stickers, trading badges (BUY, SELL, TARGET HIT…), effects with their sounds (confetti, fireworks…) and a price counter, moved by a drag on the preview, an intro card (the title and your name) and an end card (your logo and site), or the reader's own short video in their place, a clearer voice, the pauses removed, undo and redo. Nothing is uploaded: the camera, the voice and the video stay in the reader's browser until they download or share it. The look is yours, set once here; the reader does not change it.

```js
createChartWidget(box, {
    // …
    brand: { name: 'Your Broker', logo: '/images/logo.png', url: 'https://your-site.com' },
    studio: {
        colors: { background: '#0b1220', text: '#f8fafc', accent: '#0a7cff' },   // or { light: {…}, dark: {…} }
        font: 'modern',                                                          // 'clean', 'modern' or 'elegant'
        designs: ['classic', 'minimal', 'news'],                                 // the designs offered (all eight when left out)
    },
});
```

| `studio` | |
|---|---|
| `brand` | `{ name, logo, logoDark?, url }` on the picture, over the widget's own `brand` |
| `colors` | the picture's background, text and accent; Arincen's in the reader's theme when left out |
| `font` | the picture's face. `modern` draws in Inter and IBM Plex Sans Arabic when your page has loaded them, in the system's face otherwise |
| `designs` | of `classic`, `minimal`, `bold`, `luxury`, `neon`, `news`, `signal`, `split` |

With the widget's own mark on (`branding` left on) the picture's footer says "Powered by Arincen"; with it off it carries your logo and name instead. Your logo must be on your own site: a picture made with an image from another site cannot be saved. The reader downloads, copies or shares the picture; each is told as `widget.on('studio', ({ how, format, design, symbol, name, blob }) => …)` (`how: 'video'` with the video's `blob` once one is made, `how: 'recording'` once the reader has recorded themselves, `how: 'edited'` once they have edited it), so you can post it from your own app too. Recording needs a browser that records a canvas (Chrome, Edge, Safari, Firefox). `widget.run('openStudio')` opens it from your own button.

Studio's code is loaded only when a reader first opens it, and its Video tab's only when that tab is first shown.

## The chart for your own AI: `widget.agent`

Your own model (any provider) can read what the reader sees and change the chart, through one tool. We run no model and call no server: you send what `read()` gives and the tool to your model with the reader's question, and hand its answer to `run()`.

```js
const { agent } = widget;

const reply = await yourModel({
    system: `${yourInstructions}\n\n${agent.guide}`,
    tools: [agent.tool],                       // JSON schema: Anthropic's input_schema; for OpenAI pass it as `parameters`
    messages: [{ role: 'user', content: `${question}\n\nChart: ${JSON.stringify(agent.read())}\n\nCatalog: ${JSON.stringify(agent.catalog())}` }],
});

const result = await agent.run(reply.toolInput);   // { ok, problems, done }
```

| | |
|---|---|
| `agent.read()` | what is on the chart now, as JSON: the instrument, timeframe, the bars on screen, the last price, the indicators (with their `uid`) and drawings |
| `agent.tool` | the tool definition, `chart_actions` (also exported as `AGENT_TOOL`) |
| `agent.guide` | a few lines for the model's system prompt (`AGENT_GUIDE`) |
| `agent.catalog()` | what the model may use: indicator ids, chart types, resolutions, ranges, drawing tools (fundamentals only when your feed has `getFundamentals` and the feature is on) |
| `agent.run(actions)` | the model's actions (the tool call's input, or its `actions`), at most six. All are checked first: if any is wrong none runs, and `problems` says why. Then they run in order |

The action types are `ACTION_TYPES` (exported): add, remove or change an indicator; levels, a channel or Fibonacci drawn from the bars on screen; resolution, range, chart type, scale; compare; clear; draw with a drawing tool (placed on the chart's own swings); go to a date; lock, hide or undo drawings; the magnet; replay from a day.

`createChartAgent` is exported for those who build the agent around their own controls.

## The chart itself

`widget.chart` is the advanced chart's own handle (`createAdvancedChart`), for what the widget has no button for: `widget.chart.symbol()`, `widget.chart.bars()`, `widget.chart.indicators()`, `widget.chart.addIndicator(id, inputs)`, `widget.chart.drawings()`, `widget.chart.layout()`. Its methods are in `dist/types/chart.d.ts`; they may change between minor versions more than the widget's.
