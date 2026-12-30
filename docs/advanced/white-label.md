---
editLink: false
---

<!-- Made by packages/arincen-charts-docs/sync-advanced.mjs from @arincen/advanced-charts' own docs: edit those, then run it. -->

# White label: colours, font, logo, words

Every colour, the font, the corners and the bars' sizes are CSS custom properties on the widget's box, so your own look is a few values, never a fork. Colours and font work on every plan; taking our mark off, and putting your logo in its place, needs a white-label licence.

## Colours

`style.light` and `style.dark` set the colours of each theme; anything you leave out keeps ours. Only names that start with `--acp-` are taken.

```js
createChartWidget(box, {
    engine, datafeed, symbol: 'AAPL', theme: 'dark',
    style: {
        light: { '--acp-accent': '#0a7cff' },
        dark: { '--acp-accent': '#3d9bff', '--acp-bg': '#0b1220', '--acp-popup-bg': '#111a2e' },
    },
});
```

The colour tokens (`THEME_TOKENS`, exported, with our light and dark values):

| Token | What it colours |
|---|---|
| `--acp-bg` | the widget's background |
| `--acp-fg` | its text and icons |
| `--acp-muted-fg` | quieter text: hints, group titles, secondary lines |
| `--acp-border` | lines between bars, around menus and fields |
| `--acp-input` | the edge of text boxes, dropdowns and an off switch |
| `--acp-hover` | a button or row under the pointer |
| `--acp-active` | a pressed button, a chosen tab |
| `--acp-popup-bg` | menus, windows, side panels |
| `--acp-backdrop` | the shade behind a window |
| `--acp-shadow` | menus' shadow (a `box-shadow` value) |
| `--acp-shadow-lg` | windows', cards' and the drawings list's shadow |
| `--acp-accent` | the brand colour: switches, tick boxes, primary buttons, the active chart's edge (ours is arincen.com's near-black, near-white in dark) |
| `--acp-accent-fg` | text on the accent |
| `--acp-up` | buy and rising in the widget's own controls, and the settings window's default up colour |
| `--acp-down` | sell, falling, delete and errors in the widget's own controls, and the default down colour |
| `--acp-focus` | the keyboard focus ring |
| `--acp-danger` | a name already taken, a delete under the pointer |

```js
import { THEME_TOKENS } from '@arincen/advanced-charts';

THEME_TOKENS.dark['--acp-accent'];   // '#fafafa'
```

`widget.setTheme('light' | 'dark')` switches theme at any time; your colours for that theme come with it.

The chart's own drawing (candles, grid, scales) follows its settings window and the theme; `chartOptions` passes options to the chart as they are.

## Font and shape

`style.font` sets the font of the whole widget; `style.shape` sets the other shape tokens (`SHAPE_TOKENS`, the same in both themes):

| Token | Ours |
|---|---|
| `--acp-font` | the system's own font (`ui-sans-serif, system-ui, sans-serif`), as arincen.com's |
| `--acp-rem` | `16px` (`15px` in Arabic, whose system font draws larger): the step every text size is a part of |
| `--acp-font-size` | `calc(var(--acp-rem) * 0.875)`: 14px, 13.1px in Arabic |
| `--acp-small` | `calc(var(--acp-rem) * 0.75)`: hints, group titles, the bar under the chart |
| `--acp-radius` | `6px` (corners of buttons, menus, fields) |
| `--acp-topbar-height` | `49px` |
| `--acp-toolbar-width` | `52px` |

```js
style: { font: 'Inter, system-ui, sans-serif', shape: { '--acp-radius': '2px', '--acp-topbar-height': '44px' } }
```

Load the font on your page as you load any web font; the widget only names it.

## Your logo

With no licence key, or a free one, the chart shows the Arincen Charts mark and its link, whatever you pass. With a paid licence:

- the mark comes off when you turn off the `branding` feature: `features: { disabled: ['branding'] }`;
- with Business, Unlimited or the Trading Platform, `brand` puts your own mark on the chart, linking where you say (a Developer licence shows none):

```js
createChartWidget(box, {
    engine, datafeed, symbol: 'AAPL', licenceKey,
    features: { disabled: ['branding'] },
    brand: { name: 'Broker Charts', logo: '/images/logo.svg', url: 'https://broker.com' },
});
```

`brand` is `{ name?, logo?, url? }`; a name, a logo or both. Without `url` it is not a link. With `branding` left on, our mark stays and yours is not shown.

## Words

Everything the widget says is in a dictionary. 23 languages are included: Arabic `ar`, Chinese (simplified `zh-Hans`, traditional `zh-Hant`), Dutch `nl`, English `en`, French `fr`, German `de`, Hebrew `he`, Hindi `hi`, Indonesian `id`, Italian `it`, Japanese `ja`, Korean `ko`, Malay `ms`, Persian `fa`, Polish `pl`, Portuguese (Brazil) `pt`, Russian `ru`, Spanish `es`, Swedish `sv`, Thai `th`, Turkish `tr`, Vietnamese `vi`. English is in the chart; each of the others is its own file, downloaded only when asked for:

```js
import { createChartWidget, loadWords } from '@arincen/advanced-charts';

const locale = 'es';
createChartWidget(box, { engine, datafeed, symbol: 'AAPL', locale, words: await loadWords(locale) });
```

`loadWords` takes your page's locale as it is: `es-MX` gets Spanish, `zh-TW` traditional Chinese, and a language we do not have gets `undefined`, which leaves the chart in English. `LANGUAGES` lists them with their own names (`{ code: 'es', name: 'Español' }`) for a language menu. You can also import a file yourself: `import es from '@arincen/advanced-charts/words/es'`. Trading's words are in the same file.

Before clients trade real money in a language, have someone who speaks it read the trading words (`trading` in its file) as your brokerage says them, and change any with `translations.trading`.

Dates follow the language, with the Gregorian calendar and the digits 0-9; prices are written `1,234.56` in every language, the same on the axis, the legend and the order ticket.

`locale` sets the language's direction too: Arabic, Persian, Hebrew, Urdu and the other right-to-left languages lay the widget out right to left (`isRtlLocale`).

Your own words over ours, by their path in the dictionary:

```js
translations: { indicators: 'Studies', compare: 'Add symbol', chart_types: { candles: 'Japanese candles' } }
```

A language beyond these is a whole dictionary of the same shape passed as `words` (with its `locale`); a word it does not have falls back to English, and a word missing everywhere shows its path, so a gap is seen rather than an empty button. `createWords({ locale, words, translations })` builds the same lookup the widget uses, for your own controls around it.

The English dictionary is in `dist/types/ui/words/en.d.ts` (its shape) and each other language's in `@arincen/advanced-charts/words/<code>`.
