'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { parseReport } = require('../js/parse.js');
const { lookupTracker, ownersOfApp, TRACKERS } = require('../js/trackers.js');
const { appName } = require('../js/apps.js');
const { sampleReport } = require('../js/sample.js');

const opts = { lookupTracker, ownersOfApp };
const lines = (...objs) => objs.map((o) => (typeof o === 'string' ? o : JSON.stringify(o))).join('\n');
const net = (bundleID, domain, extra = {}) => ({
  domain, bundleID, hits: 1, initiatedType: 'AppInitiated', context: '', domainType: 1, domainOwner: '',
  firstTimeStamp: '2026-12-01T10:00:00Z', timeStamp: '2026-12-02T10:00:00Z', type: 'networkActivity', ...extra
});
const access = (id, category, kind, timeStamp, identifier = 'A') => ({
  accessor: { identifier: id, identifierType: 'bundleID' }, category, identifier, kind, timeStamp, type: 'access'
});

test('matches tracker domains and their subdomains, not lookalikes', () => {
  assert.equal(lookupTracker('app-measurement.com').company, 'Google');
  assert.equal(lookupTracker('googleads.g.doubleclick.net').company, 'Google');
  assert.equal(lookupTracker('inapps.appsflyersdk.com').category, 'Attribution');
  assert.equal(lookupTracker('o123.ingest.sentry.io').kind, 'diagnostics');
  assert.equal(lookupTracker('DOUBLECLICK.NET.').company, 'Google');
  assert.equal(lookupTracker('notdoubleclick.net'), null);
  assert.equal(lookupTracker('doubleclick.net.evil.example'), null);
  assert.equal(lookupTracker('example.com'), null);
});

test('every tracker entry is well formed', () => {
  const categories = new Set(['Advertising', 'Attribution', 'Analytics', 'Session replay', 'Engagement', 'Social', 'Data broker', 'Diagnostics']);
  for (const [domain, entry] of Object.entries(TRACKERS)) {
    assert.match(domain, /^[a-z0-9-]+(\.[a-z0-9-]+)+$/, domain);
    assert.ok(entry[0], `${domain} has a company`);
    assert.ok(categories.has(entry[1]), `${domain} has a known category, got ${entry[1]}`);
  }
});

test('no tracker domain is listed twice', () => {
  // A repeated key in an object literal silently overwrites the first one.
  const source = require('node:fs').readFileSync(require.resolve('../js/trackers.js'), 'utf8');
  const keys = Array.from(source.matchAll(/^    '([^']+)': \[/gm), (m) => m[1]);
  assert.deepEqual(keys.filter((k, i) => keys.indexOf(k) !== i), []);
  assert.equal(keys.length, Object.keys(TRACKERS).length);
});

test('ranks apps by tracking companies and aggregates hits per domain', () => {
  const r = parseReport(lines(
    net('com.a.one', 'app-measurement.com', { hits: 3 }),
    net('com.a.one', 'app-measurement.com', { hits: 2 }),
    net('com.a.one', 'graph.facebook.com'),
    net('com.a.one', 'api.one.example'),
    net('com.b.two', 'api2.amplitude.com'),
    net('com.c.three', 'api.three.example')
  ), opts);
  assert.deepEqual(r.apps.map((a) => a.id), ['com.a.one', 'com.b.two', 'com.c.three']);
  const one = r.apps[0];
  assert.deepEqual(one.companies, ['Google', 'Meta']);
  assert.equal(one.trackers.find((t) => t.domain === 'app-measurement.com').hits, 5);
  assert.equal(one.trackerHits, 6);
  assert.equal(one.domainCount, 3);
  assert.equal(one.other.length, 1);
  // Each company is in one app, so ties break on hits (Google 5), then name.
  assert.deepEqual(r.companies.map((c) => c.name), ['Google', 'Amplitude', 'Meta']);
});

test('keeps web-page trackers, first-party and crash reporting out of the score', () => {
  const r = parseReport(lines(
    net('com.apple.mobilesafari', 'securepubads.g.doubleclick.net', { initiatedType: 'NonAppInitiated', context: 'news.example' }),
    net('com.google.Maps', 'app-measurement.com'),
    net('com.x.app', 'o1.ingest.sentry.io')
  ), opts);
  const safari = r.apps.find((a) => a.id === 'com.apple.mobilesafari');
  assert.equal(safari.trackers.length, 0);
  assert.equal(safari.webTrackers.length, 1);
  assert.deepEqual(safari.webTrackers[0].contexts, ['news.example']);
  const maps = r.apps.find((a) => a.id === 'com.google.Maps');
  assert.equal(maps.trackers.length, 0);
  assert.equal(maps.firstParty.length, 1);
  const x = r.apps.find((a) => a.id === 'com.x.app');
  assert.equal(x.diagnostics.length, 1);
  assert.equal(r.companies.length, 0);
});

test('counts sensor uses and pairs intervals for duration', () => {
  const r = parseReport(lines(
    access('com.cam', 'camera', 'intervalBegin', '2026-12-01T10:00:00Z', 'X'),
    access('com.cam', 'camera', 'intervalEnd', '2026-12-01T10:00:30Z', 'X'),
    access('com.cam', 'camera', 'intervalEnd', '2026-12-01T09:00:00Z', 'ORPHAN'),
    access('com.cam', 'location', 'event', '2026-12-01T11:00:00Z', 'Y')
  ), opts);
  const cam = r.apps[0];
  const camera = cam.sensors.find((s) => s.category === 'camera');
  assert.equal(camera.count, 2, 'a begin/end pair is one use; an end with no begin is one use');
  assert.equal(camera.durationMs, 30000);
  assert.equal(cam.sensors.find((s) => s.category === 'location').count, 1);
  assert.deepEqual(r.sensors.map((s) => s.category), ['camera', 'location']);
  assert.equal(r.start, Date.parse('2026-12-01T09:00:00Z'));
});

test('reads the older iOS 15 beta format and skips junk lines', () => {
  const r = parseReport(lines(
    '',
    'not json',
    '[1,2,3]',
    { stream: 'com.apple.privacy.accounting.stream.tcc', accessor: { identifier: 'com.old', identifierType: 'bundleID' },
      tccService: 'kTCCServiceAddressBook', identifier: 'U', kind: 'event', timestamp: '2021-06-09T14:19:48.270-05:00', version: 3 },
    { domain: 'api.mixpanel.com', 'hasApp.bundleName': 'com.old', effectiveUserId: 501, domainType: 1, context: '', hits: 4,
      domainOwner: '', initiatedType: 'AppInitiated', firstTimeStamp: '2021-06-09T10:00:00Z', timeStamp: '2021-06-09T11:00:00Z' },
    { something: 'else' }
  ), opts);
  assert.equal(r.stats.skipped, 3);
  const old = r.apps[0];
  assert.equal(old.sensors[0].category, 'contacts');
  assert.deepEqual(old.companies, ['Mixpanel']);
});

test('returns no apps for a file that is not a report', () => {
  assert.equal(parseReport('hello\nworld', opts).apps.length, 0);
  assert.equal(parseReport('', opts).apps.length, 0);
});

test('names apps from bundle IDs', () => {
  assert.equal(appName('com.burbn.instagram'), 'Instagram');
  assert.equal(appName('COM.BURBN.INSTAGRAM'), 'Instagram');
  assert.equal(appName('com.example.WeatherNow'), 'Weather Now');
  assert.equal(appName('com.example.myapp.ios'), 'Myapp');
  assert.equal(appName('com.apple.Maps'), 'Maps (Apple)');
});

test('sample report is deterministic and shows each kind of finding', () => {
  assert.equal(sampleReport(), sampleReport());
  const r = parseReport(sampleReport(), opts);
  assert.equal(r.stats.skipped, 0);
  const byId = Object.fromEntries(r.apps.map((a) => [a.id, a]));
  assert.ok(byId['com.example.PuzzleBlast'].companies.length >= 8);
  assert.equal(byId['com.example.QuietNotes'].trackers.length, 0);
  assert.equal(byId['com.apple.mobilesafari'].trackers.length, 0);
  assert.ok(byId['com.apple.mobilesafari'].webTrackers.length > 0);
  assert.ok(byId['com.example.MyBank'].diagnostics.length > 0);
  assert.equal(r.companies[0].name, 'Google');
});
