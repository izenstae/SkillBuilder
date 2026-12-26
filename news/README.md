# News and prices connector

Your own small service for Ascend. It collects headlines (WSJ markets, economy, world and technology; ESPN's NHL feed), prices, and the figures of the economic calendar, and hands them to your devices only.

It also fetches the calendars you link under Calendar, Week & settings, since a web page cannot read those files itself. The app sends the private link with each request, and the connector stores neither the link nor the events.

It can also read your scores and grade weights from Canvas, once you connect it on the app's Grades page with your school's Canvas address and an access token. The token opens your whole Canvas account, so it is kept only in this connector's own storage in your Cloudflare account. The connector uses it to read and never sends it back to the app. Schools limit how long a token lasts; when it ends, the Grades page asks for a new one. Disconnect there makes the connector forget it.

It can also read how much Bitcoin you have at the exchange Gemini, and the rewards paid into it, once you connect it on the app's Portfolio page. It accepts only an API key with the Auditor role, which can look but cannot trade or withdraw, and checks that with Gemini before keeping the key in this connector's own storage. The key never goes back to the app. Disconnect makes the connector forget it.

It exists for two reasons. The WSJ's feeds are copyrighted and meant for a reader, and Ascend is a public page, so it must not print them. And the free data services need a key, which a public page cannot hide. Each story opens on wsj.com, where you are signed in. The connector never has your WSJ password.

The app shows these steps under News, Sources.

1. Get two free keys. Both are optional and can be added later.
   - `FINNHUB_KEY`, from [finnhub.io/register](https://finnhub.io/register): US fund prices in real time (SPY, QQQ, IWM and five more). For personal use.
   - `FRED_KEY`, from [fredaccount.stlouisfed.org/apikeys](https://fredaccount.stlouisfed.org/apikeys): the economic calendar's figures and their past.
2. [Deploy the connector](https://deploy.workers.cloudflare.com/?url=https://github.com/izenstae/Ascend/tree/main/news) to your free Cloudflare account. Paste the key the app shows as `APP_KEY`, then the two above.
3. Paste the connector's address, which ends in `.workers.dev`, into the app.

Your other devices connect by themselves once they have your sync token and passphrase (Sync page): the address and `APP_KEY` travel locked in the sync file. Without a passphrase, enter both by hand on each device. Never put a key in this repository.

For the Portfolio page the app asks it for prices by ticker (`/holdings`). It is never sent how much you hold, and it stores neither the tickers nor the prices.

## Reminders on your phone

The same connector sends Ascend's reminders: deadlines, wind-down time and big economic releases. There is nothing more to set up in Cloudflare. In the app, open Reminders and turn them on; on an iPhone or iPad that has to be the app on the Home Screen, with iOS 16.4 or later.

The app locks each reminder for your device before it comes here, so the connector holds only times, the kind of reminder and scrambled text, and Apple's push service cannot read it either. It never sends more in a day than the limit you set. It has the next two weeks; opening Ascend adds the days after.

How fresh it is: live prices are at most ten seconds old when the app asks, and it asks every 15 seconds while they are on screen. A release is checked every minute in the two hours after its time, and shows as soon as FRED has it. Headlines refresh every half hour. Index levels come from Yahoo Finance, which has no official free service: they can run some minutes behind, and the app does not call them live.
