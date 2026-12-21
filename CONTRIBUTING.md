# Contributing to Tattle

Thanks for helping. The most useful contribution is also the easiest: **adding a tracker domain Tattle doesn't know yet.**

## Add or fix a tracker

1. Open [`js/trackers.js`](js/trackers.js).
2. Add one line in the right section, like this:
   ```js
   'sdk.example-ads.com': ['Example Ads', 'Advertising'],
   ```
   The format is `'domain': [company, category, product?]`. A domain also matches its subdomains, so add the shortest domain that belongs only to that company. Use the parent company as `company` and the brand as `product` when they differ (for example `['AppLovin', 'Attribution', 'Adjust']`).
3. Categories: `Advertising`, `Attribution`, `Analytics`, `Session replay`, `Engagement`, `Social`, `Data broker`, `Diagnostics`.
4. Run `npm test`. (The [lookup page](https://hrishikeshsriramoju.github.io/tattle/domains.html) is rebuilt from this list when the site deploys, so you don't need to touch `domains.html`.)
5. In your pull request, link to where the domain comes from (SDK docs, a public blocklist, a privacy policy).

Please don't add shared infrastructure that many unrelated services use (for example all of `googleapis.com` or `cloudfront.net`); match the specific tracking host instead.

## Add an app name

Reports only contain bundle IDs. To show a friendly name, add it to [`js/apps.js`](js/apps.js).

## Ground rules

- **Never add network access.** The page's Content Security Policy blocks all requests (`connect-src 'none'`), and that's the core privacy promise. No analytics, fonts, CDNs or remote tracker lists.
- **No build step and no dependencies.** It should keep working by opening `index.html` from disk.
- **Keep the sample data fictional.** Sample apps use `com.example.*` IDs so the demo never makes claims about real apps.
- **Never put real reports in issues or tests.** A report lists every app on someone's phone.

## Running it

```sh
python3 -m http.server 8000   # then open http://localhost:8000
npm test                      # Node 18+, no install needed
```
