# WHOOP connector

A small private service that brings your WHOOP numbers into Ascend's Health pages. It holds the WHOOP client secret and tokens, which a public web page cannot. It runs in your own Cloudflare account. The app receives a row for each day (recovery, heart rate variability, resting heart rate, breathing rate, blood oxygen, skin temperature, sleep hours and times, strain) and your workouts. It never receives your name, email or a token, and it keeps the numbers in the browser, out of the sync and the backup.

The app has these steps with the values filled in: Health › Connection.

1. **WHOOP:** sign in at <https://developer-dashboard.whoop.com>, make a team if asked, and create an app. Tick `read:recovery`, `read:sleep`, `read:cycles`, `read:workout`, and `offline` if it is listed. For the redirect URL put `https://izenstae.github.io/SkillBuilder/` for now. Keep the client ID and secret open.
2. **Cloudflare:** [deploy the connector](https://deploy.workers.cloudflare.com/?url=https://github.com/izenstae/SkillBuilder/tree/main/whoop). Paste in the client ID, the client secret, and the key the app shows you.
3. **App:** paste the connector's address, which ends in `.workers.dev`. The app then shows the real redirect URL.
4. **WHOOP again:** replace the redirect URL with that one and save.
5. **App:** choose Sign in to WHOOP.

## If you connected it before the Health pages

Recovery and sleep hours keep arriving. For the rest: let the connector update (a connector linked to this repository does so by itself, any other has to be deployed again), tick `read:cycles` and `read:workout` in the WHOOP app, then choose Sign in to WHOOP under Health › Connection.

## If you connected the whole SkillBuilder repository instead

In the Worker's Settings, under Build, set the root directory to `whoop`, leave the build command empty and keep the deploy command `npx wrangler deploy`. Add the three values under Variables and Secrets, each with the type Secret (plain text ones are removed by the next deploy). Then run the build again.

Your other devices connect by themselves once they have your sync token and passphrase (Sync page): the address and key travel locked in the sync file, and your scores do not. Without a passphrase, enter both by hand on each device. Never put the secret or the key in this repository.
