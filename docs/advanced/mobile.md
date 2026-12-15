---
editLink: false
---

<!-- Made by packages/arincen-charts-docs/sync-advanced.mjs from @arincen/advanced-charts' own docs: edit those, then run it. -->

# In your mobile app

Your app shows the chart in a WebView and draws its own bars and sheets around it, native and in your app's design: the timeframes, the chart types, the indicators, the drawing tools, and every settings window (the chart's, an indicator's, a drawing's). The chart in the WebView tells your app what it shows and what it can do, and your app calls it. This is how arincen.com's own app shows its chart.

It works the same in React Native, iOS (Swift, WKWebView) and Android (Kotlin, WebView).

## 1. The page

Serve a page from your own website that makes the widget with `app`, for example `https://your-site.com/app/chart`. Your licence key covers it, as the page is on your site. `examples/mobile/chart-page.html` is a whole one:

```js
createChartWidget(box, {
    engine,
    datafeed: myDatafeed,
    licenceKey: 'eyJ2…',
    symbol: asked.get('symbol') ?? 'AAPL',
    features: { disabled: ['header', 'left_toolbar'] },   // your app's bars take their place
    app: {},
});
```

| `app` | |
|---|---|
| `forms` | `false` keeps the widget's own settings windows in the page (default: each is sent to your app as a form) |
| `post` | `(message) => void`: your own way to send a message out (default: React Native's, then iOS's, then Android's, below) |

## 2. React Native

`examples/mobile/ChartScreen.tsx` is a whole screen to start from: a bar (timeframe, chart type, indicators, drawing tools, settings), the sheets, and `FormSheet`, which draws any settings form. It needs `react-native-webview` and `react-native-svg`.

```tsx
<ChartScreen page="https://your-site.com/app/chart" symbol="AAPL" theme="dark" />
```

Messages come in through the WebView's `onMessage` (as JSON text); calls go out through `injectJavaScript`:

```ts
const message = JSON.stringify({ target: 'arincen-charts', id: 'c1', call: 'setResolution', args: ['60'] });
webView.current?.injectJavaScript(`window.arincenCharts && window.arincenCharts.receive(${JSON.stringify(message)}); true;`);
```

## 3. iOS (Swift)

The chart posts to a message handler named `arincenCharts`:

```swift
let contents = WKUserContentController()
contents.add(self, name: "arincenCharts")          // self: a WKScriptMessageHandler
let configuration = WKWebViewConfiguration()
configuration.userContentController = contents
let webView = WKWebView(frame: .zero, configuration: configuration)
webView.load(URLRequest(url: URL(string: "https://your-site.com/app/chart?symbol=AAPL")!))

func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
    guard let body = message.body as? [String: Any], let type = body["type"] as? String else { return }
    // "state", "catalog", "form", "result"… (below)
}

func call(_ name: String, _ args: [Any] = []) {
    let message: [String: Any] = ["target": "arincen-charts", "id": UUID().uuidString, "call": name, "args": args]
    guard let data = try? JSONSerialization.data(withJSONObject: message), let json = String(data: data, encoding: .utf8) else { return }
    webView.evaluateJavaScript("window.arincenCharts && window.arincenCharts.receive(\(json))")
}
```

## 4. Android (Kotlin)

The chart posts to a JavaScript interface named `ArincenChartsAndroid`, as JSON text:

```kotlin
class ChartMessages(private val onMessage: (JSONObject) -> Unit) {
    @JavascriptInterface
    fun postMessage(json: String) = onMessage(JSONObject(json))
}

webView.settings.javaScriptEnabled = true
webView.addJavascriptInterface(ChartMessages { message -> runOnUiThread { /* "state", "catalog", "form"… */ } }, "ArincenChartsAndroid")
webView.loadUrl("https://your-site.com/app/chart?symbol=AAPL")

fun call(name: String, vararg args: Any?) {
    val message = JSONObject().put("target", "arincen-charts").put("id", UUID.randomUUID().toString())
        .put("call", name).put("args", JSONArray(args.toList()))
    webView.evaluateJavascript("window.arincenCharts && window.arincenCharts.receive($message)", null)
}
```

Keep this WebView on your own site (`shouldOverrideUrlLoading`): the interface is open to any page it shows.

## What the chart sends

Every message has `source: 'arincen-charts'` and `version: 1`.

| `type` | when | what |
|---|---|---|
| `ready` | once, the licence read | your app may call from now on (calls made before are answered too) |
| `catalog` | at the start, and when the instrument or the licence changes | what it can do, in the reader's language: `chartTypes` and `resolutions` (`id`, `label`, and the chart types' `icon`), `indicators.tabs` and `indicators.items` (`id`, `name`, `about`, `tab`), `drawing.groups` (each with its `tools`: `id`, `label`, `about`, `icon`), `commands`, `features`, `locale`, `dir` |
| `state` | whenever what it shows changes | `symbol`, `name`, `logo`, `resolution`, `resolutions` (the instrument's), `chartType`, `scale`, `theme`, `layout`, `loading`, `last` (`time`, `close`), `indicators` (`uid`, `id`, `label`, `color`, `visible`), `compares`, `drawings`, `drawingTool`, `drawingsLocked`, `drawingsHidden`, `magnet`, `canUndo`, `canRedo`, `replay` |
| `form` | a settings window opened (by your call, or by the reader on the chart) | `formId`, and the `form` to draw: `title`, `categories` (tabs) of `groups` of `rows`, `palette`, `canReset`, `actions`, `words` (done, cancel, reset) |
| `formClosed` | the form kept or cancelled | `formId`, `kept` |
| `result` | the answer to a call | `id` (yours), `ok`, `value` or `error` |
| `event` | as it comes | `name`: `licence`, `error`, `notice` (a short message for a toast), `ai`, `screenshot`; `data` |

An `icon` is the inside of a 24 by 24 SVG, drawn with a stroke: wrap it in `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">…</svg>`.

## What your app can call

`{ target: 'arincen-charts', id, call, args }`. The `id` is yours; the `result` carries it back. Leave it out when you need no answer.

| `call` | `args` | |
|---|---|---|
| `setSymbol` | `symbol` | another instrument, no reload |
| `setResolution` | `resolution` | `'1'` … `'1M'` |
| `setChartType` | `type` | a `chartTypes` id |
| `setTheme` | `'light'` or `'dark'` | |
| `setLayout` | `'1'`, `'2v'`, `'2h'`, `'4'` | several charts on one screen |
| `addIndicator` | `id`, `inputs?` | an `indicators.items` id |
| `removeIndicator` | `uid` | |
| `setIndicatorVisible` | `uid`, `visible` | |
| `openIndicatorSettings` | `uid` | its form comes as `form` |
| `openSettings` | | the chart's settings, as `form` |
| `openDrawingSettings` | `id` | a drawing's settings, as `form` |
| `removeDrawing` | `id` | |
| `setDrawingTool` | `tool` or `null` | the next touch draws with it; `null` puts it down |
| `undo`, `redo` | | the drawings' |
| `addCompare`, `removeCompare` | `symbol` | |
| `actions` | `[action, …]` | the actions an AI answers with ([Widget options](./widget-options)): ranges, scale, drawings placed on the chart, go to a date, replay… |
| `run` | `name`, `…args` | any of the widget's `commands` (`goToDate`, `toggleReplay`, `openAi`…) |
| `snapshot` | | the chart's picture as a PNG data URL, for your share sheet |
| `state`, `catalog` | | sent back as the `result`'s `value` |
| `form.set` | `key`, `value` | a row of the open form set: drawn on the chart at once. The answer's `value.rebuild` is true when other rows changed, and a new `form` follows |
| `form.keep`, `form.cancel` | | Done, or Cancel (what was set is put back) |
| `form.reset` | | the form's defaults; a new `form` follows |
| `form.action` | `key` | one of the form's `actions` (save as default…); a new `form` follows |

A row's `kind` is `switch`, `choice` (its `options`), `color` (null: the theme's own, shown as `theme`), `number` (`min`, `max`, `step`), `text` or `button` (set it with `true`). Its `key` is what you send back with `form.set`.

The page takes only messages naming `target: 'arincen-charts'`, and never one posted by another frame.
