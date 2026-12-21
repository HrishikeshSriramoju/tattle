/*
 * Builds domains.html, the "what is this domain?" lookup page, from js/trackers.js.
 *
 *   npm run build
 *
 * The page is plain HTML, so it can be read and searched without JavaScript.
 * The deploy workflow runs this too, so adding a tracker is still a one-line change.
 */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { TRACKERS } = require('../js/trackers.js');

const SITE = 'https://hrishikeshsriramoju.github.io/tattle/';
const REPO = 'https://github.com/HrishikeshSriramoju/tattle';

const CATEGORIES = [
  ['Advertising', 'Ad networks, ad exchanges and ad measurement. They pick which ads you see and check whether you saw them.'],
  ['Attribution', 'Tells advertisers which ad or link led you to install an app or buy something.'],
  ['Analytics', 'Records what you do in an app: screens you open, buttons you tap, how long you stay.'],
  ['Session replay', 'Can record your taps, scrolling and screens so the app\u2019s maker can play the visit back.'],
  ['Engagement', 'Runs push notifications, email and in-app messages, using a profile of what you do.'],
  ['Social', 'Social network tools built into other apps, for sign-in, sharing and reporting app activity.'],
  ['Data broker', 'Builds, links or sells profiles of people across different apps and sites.'],
  ['Diagnostics', 'Crash and performance reports. Tattle shows these but doesn\u2019t count them as tracking.']
];

const QUESTIONS = [
  ['What is app-measurement.com?', 'It belongs to Google. Apps that use Firebase, Google\u2019s toolkit for app makers, send usage analytics there. It shows up in many App Privacy Reports because many apps are built with Firebase.'],
  ['Why does an app contact doubleclick.net?', 'doubleclick.net is part of Google\u2019s advertising system. An app usually contacts it to load ads or measure them.'],
  ['Why does an app that isn\u2019t Facebook contact graph.facebook.com?', 'The app probably includes Meta\u2019s Facebook SDK, which handles Facebook sign-in and sharing and can also report app activity to Meta.'],
  ['Are these domains dangerous?', 'The ones listed here aren\u2019t malware. They belong to ad, analytics and data companies that receive data about how you use apps. Whether that\u2019s fine with you is your call.'],
  ['Can I block them?', 'Yes, with a DNS blocker such as Pi-hole, AdGuard Home or NextDNS. Blocking some of them can break sign-in or ad-supported features, so unblock a domain if an app stops working.'],
  ['My domain isn\u2019t listed. Is it safe?', 'Not necessarily. It means Tattle doesn\u2019t recognise it. It may be the app\u2019s own server, a hosting company, or a tracker nobody has added yet.']
];

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function slug(s) { return s.toLowerCase().replace(/\s+/g, '-'); }

function build() {
  const entries = Object.entries(TRACKERS).map(([domain, e]) => ({ domain, company: e[0], category: e[1], product: e[2] || '' }));
  const companies = new Set(entries.map((e) => e.company)).size;
  const icon = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').match(/<link rel="icon"[^\n]*>/)[0];
  const title = 'What is this domain in my iPhone\u2019s App Privacy Report?';
  const description = `Look up ${entries.length} tracker domains from your iPhone's App Privacy Report, like app-measurement.com and doubleclick.net: who runs each one and what it does.`;

  const sections = CATEGORIES.map(([category, about]) => {
    const rows = entries.filter((e) => e.category === category).sort((a, b) => (a.domain < b.domain ? -1 : 1));
    if (!rows.length) return '';
    return `<section class="dom-group" id="${slug(category)}">
<h2><span class="dot ${slug(category)}"></span>${esc(category)} <small>${rows.length}</small></h2>
<p class="muted">${esc(about)}</p>
<table class="tbl dom-table"><thead><tr><th>Domain</th><th>Company</th><th>Product</th></tr></thead><tbody>
${rows.map((e) => `<tr data-domain="${esc(e.domain)}"><td><code>${esc(e.domain)}</code></td><td>${esc(e.company)}</td><td>${esc(e.product) || '<span class="muted">\u2014</span>'}</td></tr>`).join('\n')}
</tbody></table>
</section>`;
  }).filter(Boolean).join('\n\n');

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<!-- Built by scripts/build-domains.js from js/trackers.js. Edit those, not this file. -->
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'none'; form-action 'none'; base-uri 'none'">
<meta name="referrer" content="no-referrer">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="color-scheme" content="dark light">
<link rel="canonical" href="${SITE}domains.html">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Tattle">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${SITE}domains.html">
<meta property="og:image" content="${SITE}docs/social.png">
<meta name="twitter:card" content="summary_large_image">
${icon}
<link rel="stylesheet" href="style.css">
</head>
<body>
<header class="top">
  <a class="brand" href="index.html"><span class="logo" aria-hidden="true"></span>Tattle</a>
  <span class="tag">iPhone App Privacy Report viewer</span>
  <nav class="links">
    <a href="index.html">Open a report</a>
    <a class="star" href="${REPO}" target="_blank" rel="noopener"><span aria-hidden="true">\u2605</span> Star on GitHub</a>
  </nav>
</header>

<main class="dom">
  <h1>What is this domain in my App Privacy Report?</h1>
  <p class="lede">App Privacy Report lists the domains each app contacts. Look one up to see who runs it and what it does: ${entries.length} tracker domains from ${companies} companies.</p>
  <input type="search" id="q" class="dom-search" placeholder="Type or paste a domain, like app-measurement.com" aria-label="Domain or company" autocomplete="off" autocapitalize="none" spellcheck="false">
  <div id="answer" class="answer" role="status" hidden></div>
  <p class="muted dom-cta">Want this for every app at once? <a href="index.html">Open your whole report in Tattle</a>, or <a href="index.html#sample">see a sample</a>. It\u2019s free, and your report never leaves your browser.</p>

${sections}

<section class="faq">
<h2>Common questions</h2>
${QUESTIONS.map(([q, a]) => `<h3>${esc(q)}</h3>\n<p>${esc(a)}</p>`).join('\n')}
</section>
</main>

<footer class="foot">
  <p>Tattle is free and open source. Something missing or wrong? <a href="${REPO}/issues/new?template=missing-tracker.yml" target="_blank" rel="noopener">Report a domain</a> or <a href="${REPO}" target="_blank" rel="noopener">see the code</a>.</p>
</footer>

<script src="js/trackers.js"></script>
<script src="js/domains.js"></script>
</body>
</html>
`;
}

module.exports = { build, CATEGORIES };

if (require.main === module) {
  const out = path.join(__dirname, '..', 'domains.html');
  fs.writeFileSync(out, build());
  console.log('Wrote domains.html with ' + Object.keys(TRACKERS).length + ' domains');
}
