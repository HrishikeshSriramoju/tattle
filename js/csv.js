/*
 * Tattle CSV export: turns a parsed report into spreadsheet files.
 * Runs in the browser and in Node. Nothing here touches the network.
 *
 * Two files:
 *   domains  one row per app and domain, with how Tattle classified it
 *   sensors  one row per app and sensor (camera, location, ...)
 *
 * Files follow RFC 4180 (CRLF line endings, quoted fields) and start with a
 * UTF-8 byte order mark so Excel shows names like "Pokémon GO" correctly.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Tattle = Object.assign(root.Tattle || {}, factory());
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // A cell starting with one of these can run as a formula in Excel or
  // Sheets. Reports come from a phone, but a shared file could be crafted,
  // so such text gets a leading apostrophe and stays plain text.
  var FORMULA_START = /^[=+\-@\t\r]/;

  function cell(value) {
    if (value == null) return '';
    if (typeof value === 'number') return isFinite(value) ? String(value) : '';
    var s = String(value);
    if (FORMULA_START.test(s)) s = "'" + s;
    if (/[",\r\n]/.test(s) || /^\s|\s$/.test(s)) s = '"' + s.replace(/"/g, '""') + '"';
    return s;
  }

  function toCsv(header, rows) {
    return '\uFEFF' + [header].concat(rows).map(function (row) {
      return row.map(cell).join(',');
    }).join('\r\n') + '\r\n';
  }

  function iso(t) { return t == null ? '' : new Date(t).toISOString(); }

  var DOMAIN_HEADER = ['app', 'bundle_id', 'domain', 'classification', 'company', 'tracker_category',
    'product', 'hits', 'first_seen_utc', 'last_seen_utc', 'websites'];

  // classification says how Tattle counted the domain for this app:
  //   tracker           a tracker the app contacted itself (counted in the score)
  //   web_page_tracker  a tracker loaded by a web page opened in the app
  //   first_party       the app's own company's service
  //   diagnostics       crash or performance reporting
  //   other             not on Tattle's tracker list
  var GROUPS = [
    ['tracker', 'trackers'], ['web_page_tracker', 'webTrackers'], ['first_party', 'firstParty'],
    ['diagnostics', 'diagnostics'], ['other', 'other']
  ];

  function domainRows(report, appName) {
    var rows = [];
    report.apps.forEach(function (a) {
      GROUPS.forEach(function (g) {
        a[g[1]].forEach(function (d) {
          var t = d.tracker;
          rows.push([appName(a.id), a.id, d.domain, g[0], t ? t.company : '', t ? t.category : '',
            t && t.product ? t.product : '', d.hits, iso(d.first), iso(d.last), d.contexts.join(' ')]);
        });
      });
    });
    return rows;
  }

  var SENSOR_HEADER = ['app', 'bundle_id', 'sensor', 'uses', 'total_seconds', 'last_used_utc'];

  function sensorRows(report, appName) {
    var rows = [];
    report.apps.forEach(function (a) {
      a.sensors.forEach(function (s) {
        rows.push([appName(a.id), a.id, s.category, s.count, Math.round(s.durationMs / 1000), iso(s.last)]);
      });
    });
    return rows;
  }

  return {
    csvCell: cell,
    toCsv: toCsv,
    domainRows: domainRows,
    sensorRows: sensorRows,
    domainsCsv: function (report, appName) { return toCsv(DOMAIN_HEADER, domainRows(report, appName)); },
    sensorsCsv: function (report, appName) { return toCsv(SENSOR_HEADER, sensorRows(report, appName)); }
  };
});
