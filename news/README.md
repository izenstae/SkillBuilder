# News and prices connector

Your own small service for Ascend. It collects headlines (WSJ markets, economy, world and technology; ESPN's NHL feed), prices, and the figures of the economic calendar, and hands them to your devices only.

It also fetches the calendars you link under Calendar, Week & settings, since a web page cannot read those files itself. The app sends the private link with each request, and the connector stores neither the link nor the events.

It exists for two reasons. The WSJ's feeds are copyrighted and meant for a reader, and Ascend is a public page, so it must not print them. And the free data services need a key, which a public page cannot hide. Each story opens on wsj.com, where you are signed in. The connector never has your WSJ password.

The app shows these steps under News, Sources.

1. Get two free keys. Both are optional and can be added later.
   - `FINNHUB_KEY`, from [finnhub.io/register](https://finnhub.io/register): US fund prices in real time (SPY, QQQ, IWM and five more). For personal use.
   - `FRED_KEY`, from [fredaccount.stlouisfed.org/apikeys](https://fredaccount.stlouisfed.org/apikeys): the economic calendar's figures and their past.
2. [Deploy the connector](https://deploy.workers.cloudflare.com/?url=https://github.com/izenstae/SkillBuilder/tree/main/news) to your free Cloudflare account. Paste the key the app shows as `APP_KEY`, then the two above.
3. Paste the connector's address, which ends in `.workers.dev`, into the app.

On another device, enter the same address and `APP_KEY`. Never put a key in this repository.

How fresh it is: live prices are at most ten seconds old when the app asks, and it asks every 15 seconds while they are on screen. A release is checked every minute in the two hours after its time, and shows as soon as FRED has it. Headlines refresh every half hour. Index levels come from Yahoo Finance, which has no official free service: they can run some minutes behind, and the app does not call them live.
