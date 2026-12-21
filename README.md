<div align="center">

# 🔔 Tattle

### See which apps on your iPhone are talking to trackers.

Drop in your iPhone's App Privacy Report and Tattle shows which apps contact ad networks and data companies, which companies are inside the most apps, and which apps used your camera, microphone and location.

**[Open Tattle](https://hrishikeshsriramoju.github.io/tattle/)** · **[Try it with sample data](https://hrishikeshsriramoju.github.io/tattle/#sample)** · **[Look up a domain](https://hrishikeshsriramoju.github.io/tattle/domains.html)** · [How to get your report](#get-your-report) · [Is it private?](#is-it-private)

[![Tests](https://github.com/HrishikeshSriramoju/tattle/actions/workflows/ci.yml/badge.svg)](https://github.com/HrishikeshSriramoju/tattle/actions/workflows/ci.yml)
![No network requests](https://img.shields.io/badge/network_requests-0-3ecf8e)
![No install](https://img.shields.io/badge/install-none,_it's_a_web_page-ff5a36)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

<img src="docs/screenshot.png" alt="Tattle showing a sample report: 10 of 13 apps talk to trackers, 36 tracking companies, with Puzzle Blast, Coupon Hunter and Flashlight Pro at the top of the list" width="900">

<sub>The screenshot uses Tattle's built-in sample data: the apps are made up, the tracker domains are real.</sub>

</div>

---

Your iPhone can record every domain each app contacts and every time an app uses your camera, mic, location, contacts or photos. It's off until you turn it on, and Apple shows the results as a long scrolling list. Tattle turns that file into answers:

- **Which apps talk to trackers**, ranked by how many tracking companies each one contacts.
- **Which companies are watching**, like "Google is in 23 of your apps" or "Meta is in 14."
- **What each tracker does**: advertising, attribution, analytics, session replay (recording your screen), data brokers and more.
- **Who used your sensors**: every camera, microphone, location, contacts and photos access, with how long and when.
- **CSV export** of every domain and sensor use, for Excel, Numbers or Google Sheets.
- **[Domain lookup](https://hrishikeshsriramoju.github.io/tattle/domains.html)**: "what is app-measurement.com?" answered without needing a report.
- **A blocklist** of the exact tracker domains your apps used, for Pi-hole, AdGuard Home, NextDNS or a hosts file.
- **A share card**, an image of your summary to post.

It's a single web page. There's nothing to install and no account.

## Get your report

1. On your iPhone, open **Settings → Privacy & Security → App Privacy Report** and tap **Turn On App Privacy Report**.
2. Use your phone as usual for a few days. The report keeps the last 7 days.
3. Go back to the same screen, scroll to the bottom and tap **Share App Activity**.
4. Save it to Files or AirDrop it to your computer. It's a file named `App_Privacy_Report_v4_….ndjson`.
5. Open **[Tattle](https://hrishikeshsriramoju.github.io/tattle/)** and drop the file in.

You can also open Tattle in Safari on the iPhone itself and pick the file from Files.

## Is it private?

Yes. Your report never leaves the page, and you don't have to take that on trust:

- **There is no server.** Tattle is static HTML and JavaScript served by GitHub Pages. It reads your file with your browser's `FileReader` and does everything in memory.
- **The browser blocks it from sending anything.** The page's [Content Security Policy](index.html) sets `connect-src 'none'`, so the browser refuses every network request from the page. Even a bug or a bad pull request couldn't upload your file.
- **Check it yourself.** Open your browser's developer tools, go to the Network tab and load a report. You'll see no requests.
- **Use it offline.** [Download the ZIP](https://github.com/HrishikeshSriramoju/tattle/archive/refs/heads/main.zip), unzip it and open `index.html`. No internet needed.
- **No analytics, cookies, fonts or CDNs.** The code is about 1,500 lines of plain JavaScript with no dependencies, so you can read all of it.

## How Tattle decides what's a tracker

Tattle matches every domain in your report against [`js/trackers.js`](js/trackers.js), a curated list of over 200 ad, attribution, analytics, session-replay, engagement and data-broker domains (a domain also matches its subdomains). To keep the ranking fair:

- **Web pages are counted separately.** Trackers loaded by websites you opened in Safari or in an app's built-in browser are listed under that app, but they don't count toward the app's score, because the app didn't add them.
- **A company's own apps aren't penalised.** Google Maps talking to Google's analytics is first party, so it's shown but not counted.
- **Crash reporting isn't tracking.** Sentry, Crashlytics and similar services are listed as Diagnostics and not counted.
- **Unknown isn't innocent.** A domain Tattle doesn't recognise is listed under "Other domains." If it's a tracker, adding it is a [one-line pull request](CONTRIBUTING.md).

## Features

- [x] Apps ranked by tracking companies, with every domain per app
- [x] Tracking companies ranked by how many of your apps they're in
- [x] Camera, microphone, location, contacts and photos use, with time spent
- [x] Searchable list of every domain
- [x] Blocklist export (Adblock syntax, hosts file, plain list)
- [x] Share card image
- [x] Domain lookup page
- [x] Sample report so you can try it without a file
- [x] Works offline, on phones, and with older iOS 15 report formats
- [ ] Compare two reports (did deleting that app help?)
- [ ] Timeline of when each app phones home
- [x] Export everything as CSV (domains and sensor use)
- [ ] Installable as an offline app (PWA)
- [ ] Translations

Have an idea? [Open an issue](https://github.com/HrishikeshSriramoju/tattle/issues).

## FAQ

**Does it work for Android?** Not yet. Android doesn't make an equivalent report file.

**Do I need to jailbreak or install anything on my iPhone?** No. App Privacy Report is built into iOS 15.2 and later.

**Why does an app I trust show trackers?** Most free apps include ad and analytics SDKs, often several. Tattle shows what your phone recorded; it doesn't judge whether an app is good or bad.

**An app shows a lot of location use. Is that bad?** Not always. A weather or maps app needs your location. A flashlight app usually doesn't.

**I found a tracker Tattle missed, or one it got wrong.** Please [open an issue](https://github.com/HrishikeshSriramoju/tattle/issues/new/choose) or send a pull request. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Run it locally

No build step. Open `index.html` in a browser, or serve the folder:

```sh
python3 -m http.server 8000
```

Run the tests (Node 18 or later, no dependencies):

```sh
npm test
```

## License

[MIT](LICENSE). If Tattle showed you something surprising, a ⭐ helps other people find it.
