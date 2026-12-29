---
editLink: false
---

<!-- Made by packages/arincen-charts-docs/sync-advanced.mjs from @arincen/advanced-charts' own docs: edit those, then run it. -->

# Your licence key

On a public website the free chart needs a free key: register the website at [en.arincen.com/arincen-charts/advanced/register](https://en.arincen.com/arincen-charts/advanced/register) (its address, your email, the terms accepted) and the key for it arrives at once, by email and on the page. It keeps the Arincen Charts mark and its link on, which must stay. Without a key the chart shows, over itself, how to get one. On your own computer (`localhost`, `127.0.0.1`, a `.test` or `.localhost` name, a local file) it works without a key, so you can try it first.

A paid licence comes as a key too. Either kind is passed to the widget:

```js
createChartWidget(box, { engine, datafeed, symbol: 'AAPL', licenceKey: 'eyJ2IjoxLC…' });
```

`licenseKey` (American spelling) is read too.

## What a key says

A key is the licence itself, signed by us. Anyone can read it; nobody but us can change it without the signature failing. It names:

| | |
|---|---|
| plan | `free`, `white_label`, `trading` or `enterprise` |
| grants | what it turns on: `whiteLabel` (the mark may come off, your brand may go on), `trading`, `studio` |
| domains | the sites it is for: `broker.com` is that name alone; `*.broker.com` is every name under it (`charts.broker.com`, `a.b.broker.com`) but not `broker.com` itself, so a key for both lists both |
| expires | the day it ends |
| trial | whether it is a trial |

You can see what your key says without checking it:

```js
import { decodeLicenceKey } from '@arincen/advanced-charts';

decodeLicenceKey(key);   // { plan, grants, domains, expires, … }, or null
```

## How it is checked

In the reader's browser, when the widget is made: the signature, the end date, and the page's hostname against the key's domains. **No request is made**, to us or anyone, so the check works offline, behind a firewall, and whatever happens to our servers.

- `localhost`, `127.0.0.1`, `[::1]` and any `*.localhost` name pass the domain check only with a **development key**: one that lists `localhost` among its domains (ask us for one). A live key does not unlock anything on localhost, because app shells (Capacitor, some Electron and Tauri apps) serve public apps from localhost.
- A port, a trailing dot and capital letters do not matter (`Charts.Broker.com:8443`).

Until the check answers (a few milliseconds) the widget is the free chart; then it changes to what the key turns on.

## When a key is not valid here

The widget never breaks a page because of its licence. A key that is not valid on the page (another site, past its date, changed, broken) gives the free chart with the Arincen mark, and writes the reason to the console:

```
Arincen Advanced Charts: the licence key is not valid here (expired on 2027-12-15); the free chart is shown.
```

| Reason | |
|---|---|
| `not for <host> (the key is for …)` | the page's site is not among the key's domains |
| `expired on <date>` | renew the key |
| `bad signature` | the key was changed, or is not ours |
| `malformed key` | it is not a key (cut short when it was copied?) |
| `unknown plan …`, `licence version … is not read by this build` | a key made for a newer version: update the package |
| `this page cannot check signatures (WebCrypto needs https)` | browsers check signatures only on https pages (and localhost); serve the page over https |
| `no public key in this build` | a build made before keys were issued; update the package |

What the widget made of the key is on the widget too:

```js
const licence = await widget.ready;   // settles once the key is read
licence.valid;      // true or false
licence.plan;       // 'white_label'
licence.grants;     // { whiteLabel: true, trading: false, studio: false }
licence.reason;     // why it is not valid, when it is not
licence.expires;    // unix seconds, for a valid key

widget.on('licence', (licence) => { /* the same, as an event */ });
```

`verifyLicence(key, { hostname })` is exported too, for checking a key in your own tools: it returns the same object and never throws.

## Paid plans

- **Developer**: the Arincen Charts mark comes off (your own logo does not go on), on one site with all its subdomains (`broker.com`, `www.`, `en.`, `ar.broker.com`). Priced by your developers and your chart views a month, from 10,000 to 500,000.
- **Business**: your own name and logo, any number of developers, sites and apps, 1,000,000 chart views a month.
- **Unlimited**: Business with no limit on chart views.
- **Studio** can be added to any of them.
- **Trading Platform** (brokers): set up together with us.

All but the Trading Platform are bought by card, monthly or yearly, at [en.arincen.com/arincen-charts/advanced/buy](https://en.arincen.com/arincen-charts/advanced/buy). A plan renews by itself until you cancel. To pay by wire transfer, every three months, [contact us](https://en.arincen.com/call-us).

With any paid key, take the mark off with `features: { disabled: ['branding'] }`.

If your pages pass your chart views, the chart keeps working and we tell you by email.

## Renewing, changing your plan

A paid key renews by itself: the chart picks up the new key through the check-in (version 0.2.0 and later). On a site that blocks the check-in, replace the old key with the one in our email.

To change your developers, chart views, websites or plan, add Studio, or cancel, open "Change or cancel your plan" in your key email. A bigger plan starts at once and you pay the difference for the rest of your period; a smaller one starts at your next renewal. After a change, put the new key from the email in place of the old one.

## Not DRM

The check keeps honest sites honest and makes the terms visible; it is not copy protection. The licence terms (LICENSE) are what bind, as with any commercial library: copying or rewriting the code into other software, or removing the Arincen Charts mark without a paid white-label key, is a breach of them, charged at the list price of the plan that covers the use, for the whole time of the use.

## The check-in

Each page that shows the chart tells arincen.com, once, which website it is on: the website's address, the package's version and the key's id (none without a key). Nothing else is sent, no cookies, nothing about the page's readers. We use it to know which websites use the chart and with which key. Your own computer (`localhost`, a `.test` name) never sends it, and the chart works the same when it is blocked or fails.

On a paid licence its answer also brings your renewed key: when you renew, the chart keeps the new key in the browser and uses it from the next page on, so you never paste a key again (version 0.2.0 and later). Each page is counted towards your plan's chart views a month.

**If your site has a Content Security Policy**, allow the check-in's address, or renewed keys cannot reach the chart:

```
connect-src 'self' https://en.arincen.com;
```

(Add `https://en.arincen.com` to the `connect-src` you already have.) Blocked, the chart still works with the key you gave it until that key's end date.
