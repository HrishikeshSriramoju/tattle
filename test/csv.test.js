'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { parseReport } = require('../js/parse.js');
const { lookupTracker, ownersOfApp } = require('../js/trackers.js');
const { appName } = require('../js/apps.js');
const { sampleReport } = require('../js/sample.js');
const { csvCell, domainsCsv, sensorsCsv, domainRows, sensorRows } = require('../js/csv.js');

const opts = { lookupTracker, ownersOfApp };
const sample = () => parseReport(sampleReport(), opts);

// A small RFC 4180 reader, so tests check what a spreadsheet would see.
function readCsv(text) {
  assert.equal(text.charCodeAt(0), 0xfeff, 'starts with a UTF-8 byte order mark');
  const rows = [];
  let row = [], field = '', quoted = false;
  for (let i = 1; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\r' && text[i + 1] === '\n') { row.push(field); rows.push(row); row = []; field = ''; i++; }
    else field += c;
  }
  return rows;
}

test('escapes cells the way spreadsheets expect', () => {
  assert.equal(csvCell('plain'), 'plain');
  assert.equal(csvCell('a,b'), '"a,b"');
  assert.equal(csvCell('say "hi"'), '"say ""hi"""');
  assert.equal(csvCell('two\nlines'), '"two\nlines"');
  assert.equal(csvCell(' padded'), '" padded"');
  assert.equal(csvCell(42), '42');
  assert.equal(csvCell(null), '');
  assert.equal(csvCell(undefined), '');
  assert.equal(csvCell(NaN), '');
});

test('keeps formula-looking text from running in Excel', () => {
  assert.equal(csvCell('=1+1'), "'=1+1");
  assert.equal(csvCell('+cmd'), "'+cmd");
  assert.equal(csvCell('@SUM(A1)'), "'@SUM(A1)");
  assert.equal(csvCell('=HYPERLINK("x","y")'), '"\'=HYPERLINK(""x"",""y"")"');
  assert.equal(csvCell(-5), '-5', 'real numbers are left alone');
});

test('domains file has one row per app and domain, with a classification', () => {
  const r = sample();
  const rows = readCsv(domainsCsv(r, appName));
  assert.deepEqual(rows[0], ['app', 'bundle_id', 'domain', 'classification', 'company', 'tracker_category',
    'product', 'hits', 'first_seen_utc', 'last_seen_utc', 'websites']);
  const expected = r.apps.reduce((n, a) =>
    n + a.trackers.length + a.webTrackers.length + a.firstParty.length + a.diagnostics.length + a.other.length, 0);
  assert.equal(rows.length - 1, expected);
  assert.ok(rows.slice(1).every((row) => row.length === rows[0].length));

  const flashlight = rows.find((row) => row[1] === 'com.example.FlashlightPro' && row[2] === 'app-measurement.com');
  assert.deepEqual(flashlight.slice(0, 7), ['Flashlight Pro', 'com.example.FlashlightPro', 'app-measurement.com',
    'tracker', 'Google', 'Analytics', 'Firebase Analytics']);
  assert.match(flashlight[8], /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);

  const safari = rows.filter((row) => row[1] === 'com.apple.mobilesafari' && row[3] === 'web_page_tracker');
  assert.ok(safari.length > 0);
  assert.ok(safari.every((row) => row[10].length > 0), 'web page trackers list the website');
  assert.ok(rows.some((row) => row[1] === 'com.example.QuietNotes' && row[3] === 'other'));
  assert.ok(rows.some((row) => row[1] === 'com.example.HelloChat' && row[3] === 'diagnostics'));
});

test('sensors file has one row per app and sensor', () => {
  const r = sample();
  const rows = readCsv(sensorsCsv(r, appName));
  assert.deepEqual(rows[0], ['app', 'bundle_id', 'sensor', 'uses', 'total_seconds', 'last_used_utc']);
  assert.equal(rows.length - 1, r.apps.reduce((n, a) => n + a.sensors.length, 0));
  const weather = rows.find((row) => row[1] === 'com.example.WeatherNow' && row[2] === 'location');
  assert.equal(weather[3], '120');
  assert.ok(Number(weather[4]) > 0);
});

test('survives hostile text from a crafted report', () => {
  const line = (o) => JSON.stringify(o);
  const r = parseReport([
    line({ domain: 'a,"b".example', bundleID: '=cmd|/c calc', hits: 1, initiatedType: 'AppInitiated', context: '',
      firstTimeStamp: '2026-12-01T00:00:00Z', timeStamp: '2026-12-01T00:00:00Z', type: 'networkActivity' }),
    line({ accessor: { identifier: '=cmd|/c calc', identifierType: 'bundleID' }, category: '+evil', identifier: 'X',
      kind: 'event', timeStamp: '2026-12-01T00:00:00Z', type: 'access' })
  ].join('\n'), opts);
  const dom = readCsv(domainsCsv(r, appName))[1];
  assert.equal(dom[1], "'=cmd|/c calc");
  assert.equal(dom[2], 'a,"b".example');
  const sen = readCsv(sensorsCsv(r, appName))[1];
  assert.equal(sen[2], "'+evil");
});

test('empty reports still produce a header row', () => {
  const r = parseReport('', opts);
  assert.equal(domainRows(r, appName).length, 0);
  assert.equal(sensorRows(r, appName).length, 0);
  assert.equal(readCsv(domainsCsv(r, appName)).length, 1);
});
