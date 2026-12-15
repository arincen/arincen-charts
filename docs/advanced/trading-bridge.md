---
editLink: false
---

<!-- Made by packages/arincen-charts-docs/sync-advanced.mjs from @arincen/advanced-charts' own docs: edit those, then run it. -->

# The Arincen Bridge protocol (MetaTrader 4 and 5)

Version 1. For the developer who writes the broker's side.

The chart trades a MetaTrader account through a server the broker runs next to its MetaTrader server: the **bridge**. On one side the bridge uses MetaQuotes' MT4 Manager/Server API or MT5 Manager/Gateway API (whichever the broker is licensed for); on the other it speaks the protocol below to the trader's browser. The chart's end is `createMtBridgeBroker` (`trading/connectors/mt-bridge.js`).

The bridge is the broker's: it decides, checks margin, executes, and is the only thing that ever holds MetaTrader credentials. The chart only asks and draws.

## Transport

- A WebSocket over TLS (`wss://`), at an address the broker chooses (`url`).
- Text frames, one JSON object per frame, UTF-8.
- Quantities in **lots** (MetaTrader's volume: 0.01, 1.5), prices as MetaTrader writes them (not scaled), times in **seconds** since 1970 UTC, money in the account's currency as plain numbers.
- Ids (tickets) are sent as numbers or strings; the chart treats them as strings.

## Messages

Three kinds.

**Request** (chart → bridge): `{ "id": "acp-7", "type": "place", "data": { … } }`. `id` is the chart's, unique on the connection.

**Response** (bridge → chart), exactly one per request, with its `id`:

```json
{ "id": "acp-7", "ok": true, "data": { "orderId": 50012 } }
{ "id": "acp-7", "ok": false, "error": { "code": "no_money", "message": "Not enough money" } }
```

Answer within 15 seconds; after that the chart tells the trader there was no answer. `error.message` is shown to the trader as it is: write it for a trader, in their language if the bridge knows it. Where `error.code` is one of the chart's (below), the chart shows its own words instead, in the trader's language; `error.values` fills them in:

```json
{ "id": "acp-8", "ok": false, "error": { "code": "qty_min", "message": "The smallest volume is 0.01", "values": { "min": 0.01 } } }
```

**Event** (bridge → chart, unasked): `{ "event": "position", "data": { … } }`.

## Signing in

The first request on every connection, and again after every reconnect:

```json
{ "id": "acp-1", "type": "auth", "data": { "token": "…", "protocol": 1, "client": "arincen-charts-pro", "platform": "mt5" } }
```

- `token`: what the broker's own site issued for its signed-in trader (the chart's page gets it from the broker's site; `token` may be a function there, called at each sign-in, so a short-lived token is fresh each time). The bridge checks it and knows from it which MetaTrader account to open. **Never** a MetaTrader password.
- `protocol`: 1. A bridge that does not speak it answers `{ ok: false, error: { code: "protocol", message: "…" } }`.
- `platform`: what the page was set up for; the bridge's answer wins.

Answer:

```json
{ "id": "acp-1", "ok": true, "data": { "platform": "mt5", "hedging": true, "account": { …AccountInfo } } }
```

`hedging`: whether the account hedges (MT5's hedging accounts; MT4 always does, whatever is sent). A refused token: `{ ok: false, error: { code: "auth", message: "Your session has ended: sign in again." } }`. The chart then shows its own words for `auth` in the trader's language ("Sign in to your broker again."), not the message (as for every code it has words for, below; the message is shown only for a code it does not know), closes the connection and does not try again until the page gives it a new token (`setToken`). Any other failure of the sign-in (no answer in time) closes the connection and is tried again after a pause.

Then the chart asks `account`, `positions` and `orders` and draws them; from then on it keeps them from the events.

## Requests

| `type` | `data` | answer `data` |
|---|---|---|
| `auth` | above | above |
| `account` | `{}` | AccountInfo |
| `positions` | `{}` | Position[]: every open position |
| `orders` | `{}` | Order[]: every pending order |
| `history` | `{}` (a `from`, `to` in seconds may come later; answer the last 30 days without them) | HistoryEntry[], newest first |
| `instrument` | `{ "symbol": "EURUSD" }` | Instrument |
| `place` | `{ symbol, side, type, qty, limitPrice?, stopPrice?, takeProfit?, stopLoss?, clientOrderId }` | `{ "orderId": …, "positionId"?: … }` |
| `modify_order` | `{ id, qty?, limitPrice?, stopPrice?, takeProfit?, stopLoss? }` | `{}` |
| `cancel_order` | `{ id }` | `{}` |
| `close_position` | `{ id, qty? }`: the whole position without `qty` | `{}` |
| `modify_position` | `{ id, takeProfit, stopLoss }`: always both, the one not changed as the chart last had it; sent only for a position the chart has been told of | `{}` |
| `subscribe_quotes` | `{ "symbols": ["EURUSD", …] }` | `{}`, then `quote` events |
| `unsubscribe_quotes` | `{ "symbols": [ … ] }` | `{}` |
| `ping` | `{}` | `{}`: sent every 20 seconds; answer it at once. A connection the chart hears nothing from (no answer, no event) for three pings is taken as dead, closed and opened again |

In `place`, `modify_order` and `modify_position`, a level (`takeProfit`, `stopLoss`) of `null`, or left out of `place`, means none: MetaTrader's 0. In `modify_order` a field left out stays as it is. `side` is `"buy"` or `"sell"`; `type` is `"market"`, `"limit"` or `"stop"` (MetaTrader's BUY/SELL, BUY_LIMIT/SELL_LIMIT, BUY_STOP/SELL_STOP; stop-limit is not in version 1). `clientOrderId` is unique per order; keep it in the order's comment if you want to find it again, and answer the same `orderId` if the same one comes twice.

Answer a request when MetaTrader has answered, not before: `place` with the ticket of the order (and, for a market order on MT5, the position it opened or changed), or the refusal.

## Events

| `event` | `data` | when |
|---|---|---|
| `account` | AccountInfo | balance, equity, margin or open profit changed (at most a few times a second is plenty) |
| `positions` | Position[] | the whole list (after anything that changes several at once) |
| `position` | Position, or `{ "id": …, "closed": true }` | one opened or changed; one closed |
| `orders` | Order[] | the whole list |
| `order` | Order | one placed or changed; a `status` other than `"working"` takes it off the chart (`"filled"`, `"cancelled"`, `"rejected"`, `"expired"`) |
| `execution` | Execution | a deal: a fill, a close, a stop loss or take profit hit |
| `quote` | `{ symbol, bid, ask, time }` | for each symbol subscribed, as prices change. A quote for a symbol the chart has let go of (`unsubscribe_quotes`) is ignored, and a symbol's last quote is forgotten with its last listener and with a lost connection: the chart never starts on an old price |
| `connection` | `{ status, message?, code? }` | the bridge's own link to MetaTrader: `"disconnected"` while it cannot reach the trade server; `"connected"` again, and the chart asks `account`, `positions` and `orders` again before it shows the account as connected (a `"connected"` sent during the sign-in changes nothing: the sign-in says connected once it has read them) |
| `notification` | `{ message, level: "info" \| "error" }` | anything the trader should read (a margin call, a stop out) |

A position's open profit (`pl`) changes with every price: send `position` events (or `positions`) as it changes, at most a few times a second.

## Shapes

```text
AccountInfo  { currency, balance, equity, margin, freeMargin, marginLevel, pl, id?, name?, leverage? }
             margin: used; marginLevel: equity ÷ margin × 100, null with no margin used; pl: every open profit
Position     { id, symbol, side, qty, avgPrice, takeProfit, stopLoss, pl, time? }
             pl: open profit in the account's currency, swap and commission in it as MetaTrader shows it
Order        { id, symbol, side, type, qty, limitPrice?, stopPrice?, takeProfit, stopLoss, status, time? }
HistoryEntry { id, symbol, side, qty, openPrice, price, time, pl, status? }
             a closed trade: side its position's side, price where it closed, pl its net profit;
             a finished order: pl null, status "cancelled" | "rejected" | "expired"
Execution    { id, symbol, side, qty, price, time, orderId?, positionId? }
Instrument   { minQty, qtyStep, maxQty, pipSize, contractSize, digits, currency }
             from SYMBOL_VOLUME_MIN, SYMBOL_VOLUME_STEP, SYMBOL_VOLUME_MAX, SYMBOL_TRADE_CONTRACT_SIZE,
             SYMBOL_DIGITS, SYMBOL_CURRENCY_PROFIT; pipSize ten points for a 3- or 5-digit symbol, else one point
```

`takeProfit` and `stopLoss` are prices, `null` (or 0) for none.

## MT4 and MT5

**MT4** has tickets only. An open OP_BUY or OP_SELL ticket is a position (its ticket is its `id`); a pending ticket (OP_BUYLIMIT, OP_SELLLIMIT, OP_BUYSTOP, OP_SELLSTOP) is an order. When a pending order fills it keeps its ticket: send `order` with `status: "filled"` and `position` with the same id. A partial close leaves the rest under a **new** ticket: send `{ id: old, closed: true }` then the new `position`. Every MT4 account hedges.

**MT5** keeps positions and orders apart: positions by their position ticket, orders by their order ticket. A **hedging** account has a position per fill; a **netting** account one per symbol, which an opposite order reduces, closes or turns round: send the position as it becomes (or closed). Say which at sign-in (`hedging`).

## Refusal codes

The chart writes these in the trader's language: `auth`, `qty_min` (`values: { min }`), `qty_max` (`{ max }`), `qty_step` (`{ step }`), `qty_close`, `price_invalid`, `limit_side_buy`, `limit_side_sell`, `stop_side_buy`, `stop_side_sell`, `tp_side_buy`, `tp_side_sell`, `sl_side_buy`, `sl_side_sell`, `no_price`, `margin`, `not_found`. Any other code is fine too (`market_closed`, `trade_disabled`, `requote`, `no_money`, `timeout`): its `message` is shown.

## Security

- `wss://` only, and check the `Origin` header against the broker's own sites.
- The token: short-lived, for one trader, one account; check it on `auth`, refuse everything else before it.
- Check every request against the token's account: an `id` of another account's ticket is `not_found`.
- Rate-limit `place` per account; keep MetaTrader's own checks (margin, stops level, freeze level, trading hours) as the last word.

## Testing a bridge

`tests/js/charts-pro-trading-mt-bridge.test.js` drives the chart's end against a fake bridge: its `standard()` answers are a small, working example of every request, and the event test shows MT4's partial close. A bridge that answers those the same way works with the chart.
