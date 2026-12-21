'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { TRACKERS } = require('../js/trackers.js');
const { hostFrom, looksLikeDomain } = require('../js/domains.js');
const { build, CATEGORIES } = require('../scripts/build-domains.js');

test('lookup page lists every tracker once, under its category', () => {
  const html = build();
  const ids = Array.from(html.matchAll(/<tr data-domain="([^"]+)">/g), (m) => m[1]);
  assert.deepEqual(ids.slice().sort(), Object.keys(TRACKERS).sort());
  const known = new Set(CATEGORIES.map((c) => c[0]));
  for (const [domain, e] of Object.entries(TRACKERS)) assert.ok(known.has(e[1]), `${domain}: no section for ${e[1]}`);
});

test('lookup page escapes company names and keeps the no-network policy', () => {
  const html = build();
  assert.ok(html.includes('Dun &amp; Bradstreet'));
  assert.ok(!/Dun & Bradstreet/.test(html));
  assert.ok(html.includes("connect-src 'none'"));
  assert.ok(!/<script(?![^>]* src="js\/)/.test(html), 'only local script files');
});

test('reads whatever form of a domain people paste', () => {
  assert.equal(hostFrom('app-measurement.com'), 'app-measurement.com');
  assert.equal(hostFrom('  App-Measurement.com. '), 'app-measurement.com');
  assert.equal(hostFrom('https://graph.facebook.com/v12.0/activities?x=1'), 'graph.facebook.com');
  assert.equal(hostFrom('api.example.com:443'), 'api.example.com');
  assert.ok(looksLikeDomain('o123.ingest.sentry.io'));
  assert.ok(!looksLikeDomain('google'));
  assert.ok(!looksLikeDomain('<img src=x>.com'));
  assert.ok(!looksLikeDomain(''));
});

test('the site links to its GitHub repo from both pages', () => {
  const index = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  for (const html of [index, build()]) {
    assert.match(html, /<a class="star" href="https:\/\/github\.com\/HrishikeshSriramoju\/tattle"/);
  }
  assert.ok(index.includes('href="domains.html"'));
});
