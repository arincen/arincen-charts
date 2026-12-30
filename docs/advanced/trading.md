---
editLink: false
---

<!-- Made by packages/arincen-charts-docs/sync-advanced.mjs from @arincen/advanced-charts' own docs: edit those, then run it. -->

# Trading

With a trading licence, the chart trades: Buy and Sell on the chart with your bid, your ask and the spread; an order ticket beside the chart; positions and orders drawn on it (drag an order or a take profit to move it, ⇅ to reverse, × to close); and a panel of positions, orders, history, the account and a notifications log under it. It works for an account with leverage and for one without.

**The chart never executes a trade.** Every press is a request to your broker connection, and what the chart draws is what your broker then says. Your servers fill, refuse and keep the books.

```js
import * as engine from '@arincen/charts/full';
import { createChartWidget } from '@arincen/advanced-charts';
import { createPaperBroker } from '@arincen/advanced-charts/trading';

const widget = createChartWidget(document.getElementById('chart'), {
    engine,
    datafeed,
    symbol: 'EURUSD',
    licenceKey: '…',                 // a key whose licence grants trading
    broker: createPaperBroker({ balance: 10000, currency: 'USD', leverage: 100 }),
    trading: { defaultQty: 0.1 },    // optional, below
});

widget.on('trading', (event) => console.log(event));   // every event of the broker's, as it comes
```

Trading is mounted only when the licence grants it **and** you pass a `broker`. Without either, the chart is the chart.

## Ready-made connections

| You have | Use | Tested against |
|---|---|---|
| Nothing yet (a trial, a demo page) | `createPaperBroker()`: play money in the page | its own maths, by hand |
| An adapter written for TradingView's Trading Platform | `createTradingViewBroker((host, quotes) => new YourAdapter(host, quotes))` | a fake adapter written from TradingView's reference |
| A UDF data server written for TradingView | `createUdfDatafeed(url)` (the chart's prices, not trading) | a fake UDF server |
| cTrader | `createCTraderBroker({ clientId, clientSecret, accessToken, accountId })` | a fake cTrader socket, **never cTrader itself** |
| MetaTrader 4 or 5 | `createMtBridgeBroker({ url, token, platform })` and a small server of yours next to MetaTrader ([The MetaTrader bridge](./trading-bridge)) | a fake bridge |
| Your own trading API | write the connection below (nine methods) | — |

Every one of them is the same `Broker` to the chart, so you can start on paper and switch with one line.

## The `trading` option

| Setting | What it does |
|---|---|
| `symbolOf(chartSymbol, symbolInfo)` | your broker's name for the chart's instrument, when they differ (`'EURUSD'` → `'EURUSD.m'`) |
| `buttons` | `'topbar'`: Buy and Sell at the end of the top bar, not on the chart; `false`: no buttons |
| `brand` | `{ name, logo }`: your name and logo on the panel |
| `chartSymbolOf(brokerSymbol)` | `symbolOf` the other way: pressing a position's symbol opens it on the chart |
| `oneClick` | `true`: Buy and Sell place a market order at once, without the ticket; the quantity is checked first as the ticket would (above zero, at least the smallest, on its step, at most the largest) and a wrong one is said, not sent. The trader can change it in the settings; `false` keeps it off for good |
| `riskPercent` | the part of the account, in percent, an order sized by its risk starts at (`1`) |
| `shortcuts` | `false`: no order keys |
| `sound` | `false`: no sound when an order fills |
| `settings` | `false`: no **Trading** tab in the chart's settings |
| `defaultQty` | the quantity box's first value (else the instrument's smallest) |
| `instruments` | `{ [symbol]: Instrument }`, for a broker with no `instrument()` |
| `feedPrices` | `false`: the paper broker is not fed the chart's prices (you feed it) |
| `notifications` | `false`: no note on the chart when an order fills or is refused; the panel's notifications log still keeps it |
| `fills` | `false`: the trader's buys and sells are not marked on the chart's bars |
| `dragSwitchesType` | `false`: a limit dragged across the price is refused; by default it becomes a stop there, and a stop a limit |
| `dictionaries` | `{ [language]: words }`: trading's words in a language beyond the package's 23, added to ours (one named `ar` is laid over our Arabic, never in its place); what a language lacks is in English |

The trader has their own **Trading** tab in the chart's settings: one-click trading, the order keys, the risk per order, the Buy and Sell buttons, the marks of their fills, the messages on the chart and the sound. Your options say how each starts; one you set to `false` (`oneClick`, `shortcuts`, `buttons`, `fills`, `notifications`, `sound`) is off and has no row there. What the trader chooses is kept by the widget's `storage` under `tradingSettings`.

**If your traders must not send orders without the ticket, pass `oneClick: false`.** Left out, it starts off and the trader may turn it on.

Your own words over ours go in `translations.trading` (the keys are those of `TRADING_WORDS.en` in `trading/words.js`):

```js
createChartWidget(box, { …, locale: 'ar', translations: { trading: { buy: 'شراء الآن' } } });
```

The commands `widget.run('openOrderTicket', 'buy' | 'sell', 'market' | 'limit' | 'stop' | 'stop_limit')` and `widget.run('toggleTradingPanel')` open the ticket and fold the panel from your own buttons.

## With leverage and without

The account says which it is: `accountInfo().type`, `'margin'` (the default) or `'cash'`. The ticket, the panel and the buttons follow it.

| | `'margin'` | `'cash'` |
|---|---|---|
| The ticket says | order value, margin needed, leverage, free margin after | order value, cash available, cash after; on a sale, what the trader receives, owns and keeps |
| 25% to 100% | of what the free margin opens | of what the cash buys, or of what is owned |
| The panel's figures | equity, balance, today, open P/L, margin, free margin, margin level, leverage | account value, cash available, holdings, today, open P/L |
| Selling | opens or reduces a position | only what is owned, with no take profit or stop loss of its own |
| Reverse button | yes, with a `reversePosition` | no |

An amount the chart cannot work out from what your broker says (no leverage given, an instrument in another currency than the account's) is shown as `—` or left out, never guessed. With a `marginCallLevel`, the trader is warned once when the margin level comes down to it.

Which order types and durations the ticket offers is your broker's to say, in `capabilities`. With none, it offers market, limit and stop, and no duration, as before 0.6.0.

## What the trader sees

- **The ticket** stands beside the chart, and comes up from the bottom of the screen where the widget is narrower than 640 pixels. The quantity is written in units, as an amount of money, as a share of the most the account allows, or **by risk**: the trader says what they accept to lose at the stop loss (a percent of the account's equity, or an amount) and the ticket works out the quantity, always rounded down to the step. Drag the stop loss on the chart and the quantity follows. The percent is offered only when the instrument is in the account's currency; the amount is in the instrument's.
- **The panel** keeps the trader's choices: which columns, hidden amounts, the open tab. It opens over the whole widget, and downloads the list shown as a CSV file. On a phone its rows are cards.

- **The order keys**: Shift+B opens a buy, Shift+S a sale (or turns the ticket already open), Ctrl+Enter (⌘+Enter on a Mac) sends the ticket. A key never sends an order by itself, even with one click on. They work in the chart in use (the pointer over it, or pressed last), not while typing, and not with the feature `keyboard_shortcuts` off.
- **The sound of a fill** is made in the browser, with no file to load; several fills at once are heard as one. Browsers play nothing before the page was pressed once.
- **The Balances tab** lists each currency or coin with its total, what is free and what is in use. It is there only when `accountInfo()` gives `balances`.
- **Orders at a price**: the **+** on the price scale and the right-click menu list the orders that can stand at that price (above it a sell limit, a buy stop, a buy stop limit; below it a buy limit, a sell stop, a sell stop limit), each with the margin or the cost of the ticket's quantity, and only those your `capabilities` offer and the account can carry. Pressing one opens the ticket to check it; with `oneClick` it is sent at once. The **+** also has an alert (when you pass `onAlert`) and a horizontal line; the feature `price_plus: false` takes it off, and the reader's own setting too.
- **The order on the chart before it is sent**: while the ticket is open its price, take profit and stop loss are lines on the chart. Drag one and the ticket follows, and the other way round, with the money and the share of the account at risk written on the line; ✓ sends it.
- **Dragging a working order across the price** turns a limit into a stop and a stop into a limit. A broker cannot change an order's type, so it is two requests: cancel, then place. If the new one is refused, the old one is placed again, and the trader is told.
- **Closing**: a position can be closed in part (a quarter, half, three quarters or a quantity), and with two positions or more all of them at once; one your broker refuses to close is named.
- **Buys and sells on the bars**: each fill is marked on its bar, several on one bar as one mark with their count, with the price, quantity and time on a card. They come from `executions(symbol)`, or, where your broker has none, from `history()` and the open positions.
- **Risk and reward**: the ticket shows what the order makes or loses at each level, signed, from where it opens: at the stop loss a loss (`-20.00`), at the take profit a gain (`+50.00`), and the reward to risk only when the one is a gain and the other a loss. A take profit can be valid (above a buy's bid) yet close at a loss when the spread is wider than its distance from the price: its reward is then below zero and the ticket says so in a warning (`tp_at_loss`), it never shows it as a gain. Levels are checked against where the position will close (a buy's bid), prices go on the instrument's `tickSize` when it has one, and a level set in pips keeps every digit of the pip (25 pips under 1.0990 is 1.0965), whatever decimals the screen guessed. In "Protect position" (an open position's take profit and stop loss) what the levels make or lose, and their pips, are measured from the position's average price; they are still checked against where it closes now, and a level newly ticked starts there.
- **Decimals**: the instrument's `digits`, else its `tickSize`'s, else the chart's symbol's; with none of them, a guess that never cuts a digit off (one more than the pip's decimals, every decimal the price has, at least two: a coin at 0.00001234 keeps its eight).
- **Open profit** is your broker's (`position.pl`). Where it gives none, the chart counts it from the quote, which is in the instrument's currency: it is shown only when that is the account's currency (or the instrument names none). When they differ, the line and the row show `—`, never another currency's amount written as the account's money. The take profit and stop loss labels (while dragged too) say `· —` then in place of an amount, and so does the position line when the broker gives no P/L of its own.
- **A filled order whose protection was refused** (`placeOrder`'s `warning`) closes the ticket and is said as a warning: the position is shown open, without its take profit and stop loss.
- **In a shadow root**: the trading style sheet is added to the page's head (the ticket lives in the widget's layer on the page's body) and, once, to the widget's own shadow root, which the page's sheets do not reach.

## Writing a connection: the `Broker`

Nine methods, async but for `subscribe`, and the rest optional. A refusal is a rejected promise: its `message` is shown to the trader as it is, so write it for a trader. Give it a `code` from the list below and the trader reads it in their own language instead.

| Method | Returns / does |
|---|---|
| `accountInfo()` | `{ currency, balance, equity, margin, freeMargin, marginLevel, pl }` (`marginLevel` in percent, `null` with no margin used); optional: `type` `'margin'\|'cash'`, `leverage`, `availableCash`, `holdings` (a cash account's), `dailyPl`, `marginCallLevel`, `hedging`, `balances` `[{ currency, total, available, reserved?, value?, digits? }]` (`value` in the account's currency; `digits` 2 unless you say, 8 for a coin): the Balances tab |
| `positions()` | `[{ id, symbol, side: 'buy'\|'sell', qty, avgPrice, takeProfit?, stopLoss?, pl? }]`: `pl` the open profit in the account's currency; leave it out and the chart counts it from your quotes |
| `orders()` | the working orders: `[{ id, symbol, side, type: 'market'\|'limit'\|'stop', qty, limitPrice?, stopPrice?, takeProfit?, stopLoss?, status }]` |
| `history()` *(optional)* | closed trades and finished orders: `[{ id, symbol, side, qty, openPrice?, price, time, pl?, status? }]`, newest first, `time` in seconds |
| `placeOrder({ symbol, side, type, qty, limitPrice?, stopPrice?, takeProfit?, stopLoss? })` | `{ id, positionId?, warning? }`: `warning` `{ code, message }` when it went through but not whole (a market order filled whose take profit or stop loss was then refused: code `protection_refused`); the trader is warned, the ticket closes, the position shows unprotected |
| `modifyOrder(id, { qty?, limitPrice?, stopPrice?, takeProfit?, stopLoss? })` | a field left out stays; `null` takes a take profit or stop loss away |
| `cancelOrder(id)` | |
| `closePosition(id, qty?)` | the whole position when no `qty` |
| `reversePosition(id)` *(optional)* | closes the position and opens the same the other way; with it, a position has a reverse button |
| `modifyPosition(id, { takeProfit?, stopLoss? })` | left out stays; `null` takes it away |
| `subscribe(listener)` | returns the function that stops it; the events are below |
| `instrument(symbol)` *(optional)* | `{ minQty, qtyStep, maxQty?, pipSize, contractSize, currency?, digits?, tickSize?, leverage? }`: the ticket counts in its steps and its pips |
| `executions(symbol)` *(optional)* | the instrument's fills, `[{ id, symbol, side, qty, price, time }]`, `time` in seconds: marked on the bars |
| `quotes(symbol, onQuote)` *(optional)* | calls `onQuote({ bid, ask, time?, previousClose? })` as prices come; returns the function that stops it. Shown on Buy and Sell |
| `capabilities` *(optional, not a method)* | `{ orderTypes: ['market', 'limit', 'stop', 'stop_limit'], durations: ['gtc', 'day'], partialClose: true }`: what the ticket offers; `partialClose: false` where `closePosition` cannot take a `qty`. `placeOrder` then gets the `duration`; a `'stop_limit'` has both a `stopPrice` and a `limitPrice` |
| `destroy()` *(optional)* | the widget never calls it: the connection is yours and outlives a widget |

`contractSize` is the money one whole price unit moves one unit of quantity by: 100 000 for a standard forex lot, 100 for gold quoted per ounce and traded in lots of 100 ounces, 1 for a share.

**Events** (to `subscribe`'s listener). Lists come whole; the chart draws what it is given.

```js
{ type: 'account', account }
{ type: 'positions', positions }      // every open position
{ type: 'orders', orders }            // every working order
{ type: 'execution', execution }      // { id, symbol, side, qty, price, time } — a note on the chart
{ type: 'connection', status: 'connected' | 'connecting' | 'disconnected' | 'error', message? }
{ type: 'notification', message, level: 'info' | 'error' }
```

**Refusal codes** the chart has words for, in each of its languages: `qty_invalid`, `qty_min` (values `{ min }`), `qty_max` (`{ max }`), `qty_step` (`{ step }`), `qty_close`, `qty_left` (`{ min }`: a partial close would leave less than the smallest quantity), `qty_turn` (`{ min }`: turned round, the new position would be less than the smallest quantity), `price_invalid`, `limit_side_buy`, `limit_side_sell`, `stop_side_buy`, `stop_side_sell`, `tp_side_buy`, `tp_side_sell`, `sl_side_buy`, `sl_side_sell`, `reduce_brackets`, `protection_refused`, `no_price`, `margin`, `not_found`, `symbol`, `side`, `type`, `auth` (a sign-in refused or expired: also as the `code` of a `connection` event). Pass the values as `error.values`.

**Prices** are always in the instrument's own currency, between the chart and the broker: every price your broker sends and every price the chart sends it. When the reader shows the chart in another currency (its currency menu), the chart's prices are taken back to the instrument's before they reach the broker (the paper broker's feed, the chart's last price standing in for a quote, the ticket's estimates), and only the lines on the chart convert, once, to draw in the one shown; a line dragged there is sent back in the instrument's. A price that comes for a new instrument before the chart has said it changed is never taken as the old one's.

`checkBroker(broker)` says at once which method a connection lacks.

## Paper broker

```js
const broker = createPaperBroker({
    balance: 10000, currency: 'USD', leverage: 100,
    accountType: 'margin',                             // 'cash': no leverage, only what the money buys, only what is owned sold
    marginCallLevel: 100, stopOutLevel: 50,            // optional: warn, and close the worst position, at these margin levels
    hedging: false,                                    // true: a position per fill, as a MetaTrader hedging account
    instruments: { EURUSD: { minQty: 0.01, qtyStep: 0.01, pipSize: 0.0001, contractSize: 100000, spread: 0.0001 } },
    defaultInstrument: { minQty: 1, qtyStep: 1, pipSize: 0.01, contractSize: 1 },
});
broker.feedPrice('EURUSD', 1.1012);                   // the widget does this with the chart's own prices
```

Everything is in memory and nothing is sent anywhere. The sums, so a trader can check them by hand:

- a buy fills at the ask and a sell at the bid; with a `spread`, each is half of it from the price fed, with none, both are the price; bid and ask are kept to the instrument's `digits` or `tickSize` where it names them, else to ten significant digits (every digit of the price fed is kept, 1.08567 or 0.00001234, only float dust like 1.1300000000000001 is dropped);
- open profit = (closing price − average price) × qty × contract size, the other way for a sell; the closing price is the bid for a buy, the ask for a sell;
- margin = average price × qty × contract size ÷ leverage; equity = balance + open profit; free margin = equity − margin; margin level = equity ÷ margin × 100;
- a limit fills once reached, at the limit or better across a gap; a stop once passed, at the stop or worse across a gap;
- a take profit or stop loss closes the position at the closing price the moment it is reached;
- a cash account: a buy takes its whole cost from the cash, a working buy keeps its cost aside and a working sale its shares; account value = cash + what the holdings are worth now;
- a stop limit waits for its stop, then works as a limit; a day order is gone at the end of the day (UTC), in the history as expired;
- an instrument's own `leverage` goes before the account's; at `stopOutLevel` the position losing most is closed, then the next, until the level is above it;
- today's profit = the account now less the account when the day began (UTC);
- netting by default: an opposite order reduces the position, closes it or turns it round, the profit realised as it goes; turned round, the margin of the part it closes counts as free for the part it opens;
- quantities: an order that only reduces cannot carry its own take profit or stop loss (`reduce_brackets`); it may not leave less than the smallest quantity (`qty_left`), nor may a turn-round open less (`qty_turn`); a partial close is at least the smallest quantity (`qty_min`) and leaves nothing or at least the smallest (`qty_left`), and the fill it reports is the amount really closed; a pending order that, by the time its price is reached, would leave or open less than the smallest quantity (the position was closed in part by hand meanwhile) is cancelled, never filled for another quantity: it goes to the history as rejected and the reason is told as a notification;
- fills, closes and history are stamped when they happen (the clock), not with the time of the price that caused them (a day bar's open); a quote keeps its own time;
- a take profit and stop loss are checked against where the position will close (a buy's bid; a pending buy's price less the spread), so one is never closed on the very next price;
- profit is counted in the instrument's own currency and taken to be the account's: no exchange rate is applied.

It refuses as a broker would: a quantity off its step (only float dust is forgiven, so 1 000 000.0009 is not on a step of 1) or under its minimum, a buy limit above the price, a take profit on the wrong side, more margin than is free (a working order changed is checked again), a market order before any price.

## TradingView's Broker API

A broker that already connected to TradingView's Trading Platform has a broker adapter (`IBrokerTerminal`) made with a host it reports to. Hand us the function that makes it; we are its host:

```js
import { createTradingViewBroker } from '@arincen/advanced-charts/trading';

const broker = createTradingViewBroker(
    (host, quotes) => new MyTradingViewBroker(host, quotes),
    { datafeedQuotes: myQuotesApi },   // optional: the IDatafeedQuotesApi your adapter is given; also prices Buy and Sell
                                      // partialClose: true where your closePosition takes an amount
);
```

What is used: `positions`, `orders` (bracket orders, those with a `parentId`, are not listed as orders: a working limit bracket is drawn as its position's or order's take profit and a stop bracket as its stop loss, where the parent carries none itself), `ordersHistory`, `placeOrder`, `modifyOrder` (sent the whole order, changed, its bracket orders' take profit and stop loss in it, since TradingView takes away a bracket left out), `cancelOrder`, `closePosition`, `editPositionBrackets` (the position's `trailingStopPips`, `guaranteedStop` and `stopType` kept while it has a stop loss, so changing the take profit never turns a trailing stop into a plain one), `symbolInfo`, `accountManagerInfo().summary` (fields read by name in any order, a currency after the name ignored, "Margin (USD)" is the margin: Balance, Equity, Margin (also Used or Initial margin), Margin level, Free margin or Available, and the open profit as Unrealized P&L, Open P/L, Floating P/L or a bare P&L, never Realized P&L; "Available Balance" is read as the free margin on purpose, as "available" names what can still be used for new trades; pass `account: (fields) => ({ balance, equity, … })` when yours are named otherwise), `connectionStatus`, `subscribeEquity`. The host's `orderUpdate`, `positionUpdate`, `executionUpdate`, `plUpdate`, `equityUpdate`, `marginAvailableUpdate`, `realtimeUpdate`, `connectionStatusUpdate`, `showNotification`, the `factory` (watched values, delegates, formatters) and the dialogs are ours; anything else the adapter calls on its host is accepted and ignored (said once with `console.debug`). Its own confirmation dialogs are answered yes: the chart's ticket is where the trader confirms.

Checked against TradingView's public reference (December 2026): `Side` (Buy 1, Sell −1), `OrderType` (Limit 1, Market 2, Stop 3, StopLimit 4: a stop-limit is drawn as a stop), `OrderStatus` (Canceled 1, Filled 2, Inactive 3, Placing 4, Rejected 5, Working 6), `ConnectionStatus` (Connected 1, Connecting 2, Disconnected 3, Error 4), `ParentType`, and the shapes of `PreOrder`, `PlacedOrder`, `Position`, `Execution`, `InstrumentInfo` (its `qty.min/step/max`, `pipSize`, `minTick`, `bigPointValue` as the contract size).

A full update (`positionsFullUpdate`) also drops the open profit `plUpdate` gave a position no longer there, so it never stays in the account's P/L and equity. A `plUpdate` for a position that is not open (closed, or never told) is ignored, and a position closed with qty 0 takes its P/L out of the account at once. `NotificationType` is TradingView's (Error 0, the default; Success 1).

**Not verified**: whether `updateTime` is in seconds or milliseconds (anything over 10¹² is read as milliseconds), and `parentId` marking a bracket order (taken from TradingView's sample broker, not the reference). It has never run with a real broker's adapter: try yours on the paper account's page first.

## UDF data servers

Prices, not trading: a broker on TradingView often already serves its bars over UDF. Point the chart at it:

```js
import { createUdfDatafeed } from '@arincen/advanced-charts/datafeeds/udf';

const datafeed = createUdfDatafeed('https://data.broker.com/udf', {
    pageSize: 300,      // bars a page (countback)
    pollMs: 10000,      // UDF has no push: the newest bars are asked for this often
    groups: ['forex'],  // only for a server that answers /symbol_info instead of /symbols
    timeoutMs: 15000,   // a request not answered by then is given up (aborted) and asked again next time
});
```

It reads `/config` (when there is none, it failed or it did not answer in time: TradingView's resolutions and `/symbols` and `/search`, or your `groups` when you give them; asked again the next time; a flag an answered `/config` leaves out is off), then, as TradingView's UDF page says: with `supports_group_request: true`, the `/symbol_info` tables of your `groups` only, for search and for each symbol, whatever `supports_search` says; without it, `/search` and `/symbols`. Bars come from `/history` with `symbol`, `resolution` (in the server's own words: `D` stays `D`), `from`, `to` and `countback`. A `no_data` answer with `nextTime` is asked again from that bar, again while each names an older one (five times at most). From `/symbol_info` it reads `exchange_listed_name` and `visible-plots-set` (and the older `exchange-listed`); a column may be one value for every row (`"pricescale": 100`, or one `supported-resolutions` list for all) or a value a row. A symbol with `has_intraday: false` is offered no minute or hour resolutions. Sessions are read from UDF's `session` and `timezone` (`0930-1600:23456`); `24x7`, and a session over midnight, are drawn on the UTC clock. Live prices come by polling, the bar trading now each time; a poll that fails or hangs past `timeoutMs` leaves the chart as it is and the next poll asks again.

## cTrader

```js
import { createCTraderBroker } from '@arincen/advanced-charts/trading';

const broker = createCTraderBroker({
    clientId, clientSecret,       // your Open API application's, from Spotware
    accessToken,                  // the trader's, from cTrader's own sign-in on your page
    accountId,                    // the trader's ctidTraderAccountId
    live: false,                  // demo.ctraderapi.com; true: live.ctraderapi.com
    qtyUnit: 'lots',              // or 'units'
    heartbeatMs: 10000,           // cTrader's own advice
    livenessMisses: 3,            // heartbeats with nothing heard before the link is taken as dead (2 at least)
});
broker.setAccessToken(newToken);  // after your page refreshes it, or after a refused sign-in
```

It speaks cTrader's Open API in JSON over a WebSocket (port 5036), from the trader's browser straight to Spotware: application and account sign-in, the trader and the account's currency, the symbols and their details, reconcile (positions and orders), spot prices (asked for while a price is listened to, let go of with the last listener), new orders, amending SL/TP and orders, closing, cancelling, execution events, the deal history (page after page while cTrader says there is more, 25 pages of 200 deals at most) and the open profit (asked for every 5 seconds: cTrader counts it in the account's currency).

The link: a heartbeat every 10 seconds, as cTrader's connection page asks. A link heard nothing from for a whole heartbeat is asked cTrader's version (any live link answers); heard nothing from for three, it is taken as dead (a sleeping laptop, a dropped network never close a socket by themselves), closed and opened again. A dropped connection is tried again after 1, 2, 5, 10, then every 30 seconds. When cTrader ends the account's session but keeps the link (`ProtoOAAccountDisconnectEvent`), the account is signed in again and read whole. A sign-in cTrader refuses, or a token it says is no longer valid, is never tried again with the same token: the connection says `error` with code `auth` until you call `setAccessToken`, which signs the account in and reads it whole (`ready` is then that sign-in). A sign-in that fails for any other reason (no answer in time) says `error` and is tried again.

What you do: register an Open API application with Spotware, run cTrader's OAuth sign-in on your page to get the trader's access token, pick the account. **Your `clientSecret` is then in the page**, readable by anyone who opens it; Spotware's application credentials are meant for a server. If that matters to you, run a small proxy that adds the application sign-in and pass its address as `url`.

Read from cTrader's public Open API pages (December 2026): the hosts and port, the message envelope, every payload type number used, the request and event fields, the enums (order type, side, execution type, order and position status), volumes in cents (1 000 = 10.00 units), spot prices in 1/100 000. Market orders carry their take profit and stop loss as distances from the current price (cTrader takes no price levels on a market order): a level on the wrong side of that price is refused, never mirrored; prices from before a lost link are dropped, so while the instrument's prices are listened to (the ticket open) but none has come since the link came back, such an order is refused with `no_price` rather than measured from an old price; with no price listened to at all they are set on the position once filled, and if cTrader refuses them then, the order is reported filled with a `protection_refused` warning, the position left open on screen. Only market, limit and stop orders are sent: any other type is refused with code `type`, and a limit or stop without its price with `price_invalid`. `placeOrder` settles when a market order is filled (past its acceptance) and when a pending order is accepted; `closePosition` when its closing order is filled; `cancelOrder` when the order is cancelled; `modifyOrder` and `modifyPosition` when the order is replaced. Rejected (execution type 7), its cancel rejected (8), or an order error event, even one that names only the order's id, each is refused with cTrader's reason, never told done.

**Never run against cTrader**: there were no credentials to try it with. It is tested only against a fake socket that answers as the pages describe; the tests write cTrader's payload numbers out as its pages give them, so a wrong number in the connector fails them. An amend sends back what it does not change, as cTrader has it: the levels, and with a stop loss kept, its `trailingStopLoss`, `guaranteedStopLoss` and trigger method (`stopLossTriggerMethod` on a position, `stopTriggerMethod` on an order); an order's `expirationTimestamp` too, so a good-till-date order stays one. Taking the stop loss away takes its settings with it.

**Not verified**: money as an integer over 10^`moneyDigits`; a field left out of an amend being taken away (so the levels and settings not changed are always sent); a closed trade's profit as `grossProfit + swap + commission`; whether an amended take profit or stop loss is answered as replaced (4) or accepted (2) (both are taken); that the deal history's next page ends at the oldest deal of the last. Try it on a cTrader demo account before anyone trades with it.

## MetaTrader 4 and 5

MetaTrader has no API a web page may call: only MetaQuotes' terminals talk to its servers, and the broker talks to them through the MT Manager and MT Server APIs. So you run a small server next to your MetaTrader server, the **Arincen Bridge**, which speaks MetaTrader on one side and on the other a short JSON protocol over a WebSocket. [The MetaTrader bridge](./trading-bridge) is that protocol, written for your developer.

```js
import { createMtBridgeBroker } from '@arincen/advanced-charts/trading';

const broker = createMtBridgeBroker({
    url: 'wss://bridge.broker.com/arincen',
    token: () => fetch('/api/bridge-token').then((r) => r.text()),   // issued by your site for its signed-in trader
    platform: 'mt5',
    pingMs: 20000,       // the link is pinged this often
    livenessMisses: 3,   // pings with nothing heard before the link is taken as dead, closed and opened again
});
broker.setToken(() => fetch('/api/bridge-token').then((r) => r.text()));   // after the bridge refused the last
```

The trader never types their MetaTrader password into the chart: your site, where they are signed in, gives the page a short-lived token and your bridge checks it. A token the bridge refuses (code `auth`) is not tried again by itself: the connection says `error` with code `auth` until you call `setToken`. A sign-in that fails for any other reason says `error` and is tried again; a dropped link after 1, 2, 5, 10, then every 30 seconds.

## What is tested, and what is not

Tested in Node with no browser: the paper broker's sums (by hand), the TradingView adapter's mapping (against a fake adapter), the UDF feed (against a fake server), the cTrader and bridge message flows (against fake sockets), and the screens (the ticket's checks, the lines made, moved and taken away, the panel's rows, Arabic, nothing left after the widget goes) on a stand-in page. Not tested: a real browser's drag feel, cTrader's and MetaTrader's real servers, a real TradingView adapter.
