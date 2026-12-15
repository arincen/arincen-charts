# Changelog

Notable changes to `@arincen/charts`. Dates are the day the version was
published.

## 1.5.0 — 2026-12-16

A crosshair a thumb can steer, a finer line for it, and a thinner divider
between panes. Nothing was removed and nothing changed shape, so an existing
page keeps working on the same import.

- **The crosshair a long press leaves up moves like a touchpad** (full build,
  `trackingMode: { exitMode: 'onNextTap' }`): a finger put down anywhere moves
  it from where it is by as far as the finger travels, never jumping to the
  finger; carried past the plot it stops at the edge and stays up. A tap still
  puts it away.
- **A finer crosshair:** the wash under its lines is 3 px at 8% (it was 5 px at
  12%), and its grey `#9ca3af` light, `#6b7280` dark.
- **`layout.panes.separatorGripColor`** — the colour of the three dots in the
  middle of a pane divider, so a 1 px divider still reads as an edge to drag.
  Full build.

## 1.4.0 — 2026-12-15

The mark seen, the panes' dividers in the chart's own greys, and a finger
that drags them. Nothing was removed and nothing changed shape, so an existing
page keeps working on the same import.

- **`layout.attributionOffset`** — pixels more above the time axis for the
  "Arincen Charts" mark, for a chart that draws its own row of marks along the
  foot of the prices (event badges hid it).
- **The mark is read, not missed:** 13 px (it was 11), at 60% (it was 45%);
  on a dark chart white at 85%, where the text's grey read as faded.
- **The panes' divider in the theme's greys** — `#e5e5e5` light, `#262626`
  dark, with a soft grey under the pointer, in place of lightweight-charts'
  defaults. `layout.panes.separatorWidth` is documented. Full build.
- **A finger drags the divider** between the prices and an indicator's pane
  (a thumb from 14 px; it caught only a mouse, within 5). A divider lit by the
  mouse a phone makes up after a tap no longer stays bold. Full build.
- **A tap no longer brings the crosshair up** on a chart whose crosshair a
  long press brings (`trackingMode.exitMode: 'onNextTap'`). Full build.
- **The crosshair's date stays clear of the room kept at the time axis's
  ends**, as the dates are.
- **A bar given its own `color` labels the price axis in it**, as a candle
  does.

## 1.3.0 — 2026-12-05

A price scale on the left that is a chart's only scale, bars coloured one by
one, and the visible prices read and set by hand. Nothing was removed and
nothing changed shape, so an existing page keeps working on the same import.

- **`priceScale().getVisibleRange()` / `setVisibleRange({ from, to })`** —
  the prices the scale spans between its margins, read back (null before
  there is one) or pinned to your own, as a drag would; the scale stops
  fitting itself until its axis is double-clicked. The names
  lightweight-charts 5 uses.
- **The left scale alone.** With the right scale hidden and the left one
  shown, the grid's horizontal lines follow the left scale's prices (there
  were none), each pane's empty right axis is no longer drawn, and the
  "Arincen Charts" mark sits past the left axis instead of under its labels.
  Full build.
- **A bar's own `color`** in `BarSeries` data colours that bar and its axis
  label, as `CandlestickSeries` data already did and as lightweight-charts'
  `BarData` does. A bar was drawn in the series' up or down colour whatever
  it carried.

## 1.2.0 — 2026-12-04

The chart answers the hand as a trader's hand expects: a mouse, a trackpad and
a finger. Nothing was removed and nothing changed shape, and every new option
is off unless asked for, so an existing page keeps working on the same import.

### The hand

- **`handleScroll.pressedMouseMoveVertical`** — dragging the plot up or down
  moves the prices with the pointer, the price under it staying under it, and
  the scale stops fitting itself until its axis is double-clicked. Under 8 px
  up or down does not count, so a sideways drag that is never quite level does
  not switch fitting off. With `vertTouchDrag` a finger does the same. Full
  build.
- **A trackpad's sideways swipe scrolls through time**, as a vertical one
  zooms — only on a chart that can be dragged, and only while it moves, so at
  an edge the browser's back-swipe still works. Wheel deltas in lines or pages
  (Firefox's Shift+wheel) are turned into pixels; a notch moved the chart
  three.
- **`handleScale.axisTouchDrag`** — a finger on an axis stretches it, as
  `axisPressedMouseMove` lets the mouse. Off unless `true`: a thumb on a
  chart's axis mid-page is usually scrolling the page. Full build.
- **`trackingMode: { exitMode: 'onNextTap' }` holds.** After a long press the
  crosshair stays when the finger lifts, the next finger moves it while the
  chart holds still, and a tap puts it away. The mouse events a phone invents
  after a tap no longer bring it back, and a long press on an axis no longer
  starts it. Full build.

### The eye

- **`crosshair.beyondData`** — past the newest bar (or before the oldest) the
  vertical line follows the pointer and its label reads the time that bar
  would have: a stock's days skip the weekend, monthly bars step by calendar
  month. Off, it stays on the end bar. Full build.
- **`priceScale().isAutoScale()`** — whether the scale is fitting itself now.
  `options().autoScale` is what was asked for, which a drag never changes, so
  an "auto" button reading it was wrong after the first drag.
- **Price-line titles sit beside their price.** A line whose axis label shows
  carries its `title` on a tag beside that label, as a series title does,
  rather than a second time at the plot's far edge.
- **`lineVisible: false`** on a line series draws the point markers alone, for
  readings that are not a path, such as a parabolic SAR.
- **`pane.getTop()`** — where a pane starts, for a pane's own legend.
  **`layout.minPaneHeight`** — the least a pane is dragged to, for a chart that
  writes a name and buttons over each one. Full build.
- `crosshair.dimOtherSeries` is in the type definitions; it worked, but
  TypeScript refused it. Volumes of a trillion read `5.13T`.

### Fixed

- **The price axis stops at zero** when nothing on it is below zero: a whole
  stock history was labelled -50.00, a price it never had. Prices far from
  zero keep the whole margin, a line along zero keeps the pixels it needs, a
  range the reader dragged to is theirs, and logarithmic, percentage and
  inverted scales are untouched.
- **The chart no longer steps sideways every second.** The price axis is sized
  as though every digit were the font's widest, so a ticking price no longer
  makes it a pixel wider and narrower. Labels a primitive puts on the axis now
  count towards its width; they were cut off at the canvas's edge.
- **Zooming with primitives on the chart is fast again.** Layout ran inside
  itself and inside a frame being painted, hundreds of times a frame with two
  primitives labelling the axis: a zoom frame is 8 ms again, from 71.
- **`update()` touches only the end of the series** in the full build: a live
  price on 200,000 minute bars cost 31 ms, twice a frame's budget, and now
  costs almost nothing.
- **History loaded on the left is not new bars on the right.** A reader
  scrolled back was moved by every page of older bars, and one dragged past the
  oldest bar stayed on blank space.
- **The time axis keeps an even few of a class too dense to show whole**: a
  4-hour chart read only its months and now reads `Sep 8 15 22 Oct`. The first
  bar is no longer labelled as the start of a year.
- The crosshair's price label uses the format of a series on its own scale (a
  volume overlay labelled it `326` for 326.48). An axis label takes a candle's
  or a column's own colour, and a title on the left scale sits beside its label
  there rather than across the chart.
- Markers more than a bar outside the data are not drawn; they piled up on the
  edge bar.
- The attribution mark sits bottom left in every language. On a right-to-left
  page it moved right, under whatever sits in the price scale's corner, while
  the axes themselves do not turn round. Its logo is one module in the source,
  `mark-paths.js`.

Visible without a line changed: an all-positive axis no longer dips below zero,
a sideways swipe scrolls a draggable chart, price-line titles move to the axis,
markers off the data are gone, and the mark is on the left on right-to-left
pages. Each is a fix, but a screenshot test will notice.

The light build is 27 KB gzipped, up from 26; the full build is 37, up from 34.
Most of the full build's growth is the touch and drag work, which is why it
stays there.

## 1.1.0 — 2026-08-12

The chart can now be read *and driven* by something that did not build it.

### The eye

- **`chart.pointer()`** — where the reader is pointing, as a question rather
  than an event. `subscribeCrosshairMove` is right for a tooltip, which has to
  react; anything arriving afterwards ("what is this candle?") needs the state,
  and every caller was otherwise keeping its own copy of the last event. Returns
  `null` when the pointer is not over the chart, which is an answer. The price
  comes from the scale the crosshair is on, so a series on an overlay scale
  reports its own number rather than a plausible one off the wrong axis.
- **`chart.toText({ from, to })`** — describe a period without moving the view.
  "What happened in March?" is a question about March, and scrolling the chart
  out from under the person who asked is not an answer. Bounds land on the
  nearest readings and may be given in either order.
- **`chart.toContext()`** — the same reading as an object, for the half of the
  work that is arithmetic rather than language. Full build. It shares its window
  and its figures with `toText`, so the sentence and the object can never
  disagree about the high.

### The hand

- **Trend lines.** `{ from: { time, price }, to: { time, price }, text }` draws a
  line between two points. Two ends carrying a price is a line; the same two
  words without one is still a region.
- **`notes.remove(id)`** — one note off, the rest left alone. Notes carry the
  `id` you gave them or one the chart gives them. "Drop the resistance line" is
  an ordinary second sentence, and clearing everything to redraw all but one of
  them was not an answer to it.
- **`chart.reset()`** — every annotation from every call, and a refit. Markers
  the page drew itself are untouched.
- **`annotate` reads what models actually send**: JSON inside a markdown fence,
  one object where an array was expected, `{ notes: [...] }`, `label`/`title`
  for `text`, `value`/`level` for `price`, `start`/`end` for `from`/`to`, and a
  price written as a string. Each repair is reported once with a tally through
  `onError`, because repaired in silence is how a prompt stays broken for a
  month.

### Finding a chart at all

- **`window.arincenCharts`** — every live chart on the page, in build order,
  removing itself when the chart does. Everything above assumes a caller holding
  the chart object, which assumes a page written to cooperate; this is the case
  where nobody cooperated, and the alternative was reading pixels.

### Fixed

- A label near the right edge of the plot was written off the end and clipped
  mid-word — the last thing a model said, cut in half. Labels move left until
  they fit, and a trend line's label sits at its earlier end, away from the
  price badge.
- Price axis labels are centred on their tick, and a tick landing on the top or
  bottom edge of the canvas drew half its glyphs outside it. Visible on any
  chart with its time axis hidden.

The light build is 26 KB gzipped, up from 24. `toText`, `toImage`, `annotate`
and `pointer` are all in it deliberately: they are what the library is for, and
they have to work on `npm install @arincen/charts` with no second import.

## 1.0.3 — 2026-08-11

- `toText()`, `toImage()` and `annotate()` are in both builds. They were behind
  the full-build flag, so `npm install @arincen/charts` followed by the first
  example in the README threw `chart.toText is not a function` — the one thing
  the library is for, missing from the build almost everybody installs. The
  light build goes from 23.6 KB to 24.8 KB gzipped for it, inside its budget.
- `toCSV()` stays in the full build. It is not part of that loop, and it is the
  one that takes the light build past its ceiling.

## 1.0.2 — 2026-08-11

- The attribution mark links to the Arincen home page rather than to the charts
  overview. A click from somebody else's chart is a stranger meeting the
  company, not a developer looking for installation instructions.
- The README leads with the loop the library exists for — a recording of
  `toText()` being read and `annotate()` drawing the answer back — rather than
  with its size. Nothing in the code changed for this, but npm serves the
  README from the published tarball, so it takes a version to reach anybody.

## 1.0.1 — 2026-08-11

- The attribution mark carries the Arincen logo beside its name, and sits
  above the time axis rather than inside it. On any chart with a visible time
  axis the first date label was drawn straight through the mark.
- The mark's link is tagged `?utm_source=chart-badge`, so the traffic it sends
  can be told apart from any other visit.
- `sparkline()` is exported from the `<script>` tag builds, which is where a
  table of thirty of them is most likely to be written. The full standalone
  build also exports `prefersReducedMotion`.
- The mark is built with `createElementNS` rather than an HTML string, so it
  works under a Trusted Types policy.

## 1.0.0 — 2026-08-11

First public release. Everything below is what is in it, rather than what
changed since something else.

### The chart

- Six series types: line, area, baseline, candlestick, bar, histogram.
- Crosshair with four modes, magnet included, and axis labels on both scales.
- Markers, price lines, watermarks, up/down markers.
- Pan, zoom, pinch, kinetic scrolling, and a long press that puts the crosshair
  where a finger is.
- Panes, logarithmic / percentage / indexed price scales, left and overlay
  scales, and custom series — full build only, and genuinely absent from the
  light one rather than tree-shaken out of it.
- Primitives: draw over a chart that already works, on the plot or the axes,
  with hit testing.

### Two builds

- `@arincen/charts` — about 22 KB gzipped.
- `@arincen/charts/full` — about 31 KB gzipped.
- Standalone `<script>` builds of both, no bundler required.
- A test gzips the shipped files and fails the build if either passes its
  budget, or if any size written in the documentation is not the one it
  measured.

### Things other charting libraries do not have

- **`toText()`** — the chart in words, deterministic, free of judgement.
  Written for a language model, and the plainest accessible summary of a chart
  there is.
- **`annotate()`** — a point, a level or a region in one shape, drawn back onto
  the chart. The other half of the loop.
- **`toImage()` / `toCSV()`** — the picture and the numbers.
- **`createTooltip()`** — a tooltip that follows the crosshair, without writing
  one.
- **Keyboard and screen-reader support** — arrows, page keys, Home and End, with
  every move announced through a live region. On by default.
- **`theme: 'light' | 'dark' | 'auto'`** — nine values across five branches of
  the options tree, in one word, and `'auto'` keeps following the system.
- **`loading` and `emptyText`** — a chart with no data says so instead of
  labelling an axis `0.00` to `1.00`.
- **`validateData`** — says what is wrong with the readings it was given, rather
  than drawing a short chart in silence.
- **`onError`** — reports failures in code the chart does not own, instead of
  swallowing them.
- **`sessions`** — shades the hours a market is shut, from hours you supply and
  the platform's own timezone database.
- **`sparkline()`** — the smallest useful chart in one call.
- **`prefers-reduced-motion`** — the last-price pulse and the kinetic glide
  stand down when the reader has asked for less movement.

### Compatibility

The API mirrors the part of lightweight-charts v5 that most applications use,
so a call site usually moves across by changing its import. See
[Coming from lightweight-charts](https://docs.arincen.com/charts/start/migrating)
for what is deliberately different and what is missing.
