/*
 * Tattle: turns an iPhone App Privacy Report (.ndjson) into a summary.
 * Runs in the browser and in Node. Nothing here touches the network.
 *
 * The report has one JSON object per line. Two kinds matter:
 *   access records:  {"accessor":{"identifier":"com.app","identifierType":"bundleID"},
 *                     "category":"camera","identifier":"<uuid>","kind":"intervalBegin",
 *                     "timeStamp":"...","type":"access"}
 *   network records: {"domain":"api.example.com","bundleID":"com.app","hits":3,
 *                     "initiatedType":"AppInitiated","context":"","firstTimeStamp":"...",
 *                     "timeStamp":"...","type":"networkActivity", ...}
 * Older iOS 15 betas used "timestamp", "tccService" and "hasApp.bundleName"; those work too.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Tattle = Object.assign(root.Tattle || {}, factory());
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var TCC = {
    AddressBook: 'contacts', Photos: 'photos', PhotosAdd: 'photos', Camera: 'camera',
    Microphone: 'microphone', MediaLibrary: 'mediaLibrary', Calendar: 'calendar',
    Reminders: 'reminders', Location: 'location', ScreenCapture: 'screenRecording'
  };

  function categoryOf(r) {
    if (typeof r.category === 'string' && r.category) return r.category;
    if (typeof r.tccService === 'string') {
      var k = r.tccService.replace(/^kTCCService/, '');
      return TCC[k] || (k.charAt(0).toLowerCase() + k.slice(1));
    }
    return 'other';
  }

  function time(s) {
    if (typeof s !== 'string') return null;
    var t = Date.parse(s);
    return isNaN(t) ? null : t;
  }

  function cleanDomain(d) {
    return String(d).trim().toLowerCase().replace(/\.$/, '');
  }

  function parseReport(text, opts) {
    opts = opts || {};
    var lookupTracker = opts.lookupTracker || function () { return null; };
    var ownersOfApp = opts.ownersOfApp || function () { return []; };

    var apps = new Map();
    var begins = new Map(); // interval identifier -> { sensor, t }
    var ends = new Map();   // interval identifier -> { sensor, t }
    var stats = { lines: 0, access: 0, network: 0, skipped: 0 };
    var start = Infinity, end = -Infinity;

    function app(id) {
      var a = apps.get(id);
      if (!a) { a = { id: id, domains: new Map(), sensors: new Map() }; apps.set(id, a); }
      return a;
    }
    function seen(t) {
      if (t == null) return;
      if (t < start) start = t;
      if (t > end) end = t;
    }

    var lines = String(text).split(/\r?\n/);
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i].trim();
      if (!line) continue;
      stats.lines++;
      var r;
      try { r = JSON.parse(line); } catch (e) { stats.skipped++; continue; }
      if (!r || typeof r !== 'object' || Array.isArray(r)) { stats.skipped++; continue; }

      if (r.accessor && typeof r.accessor.identifier === 'string' &&
          (r.type === 'access' || r.category || r.tccService)) {
        var cat = categoryOf(r);
        var t = time(r.timeStamp || r.timestamp);
        seen(t);
        var a = app(r.accessor.identifier);
        var s = a.sensors.get(cat);
        if (!s) { s = { category: cat, count: 0, durationMs: 0, last: null }; a.sensors.set(cat, s); }
        if (t != null && (s.last == null || t > s.last)) s.last = t;
        if (r.kind === 'intervalEnd') {
          if (r.identifier) ends.set(r.identifier, { sensor: s, t: t });
        } else {
          s.count++;
          if (r.kind === 'intervalBegin' && r.identifier) begins.set(r.identifier, { sensor: s, t: t });
        }
        stats.access++;
        continue;
      }

      var appId = r.bundleID || r['hasApp.bundleName'];
      if (typeof r.domain === 'string' && r.domain && typeof appId === 'string' && appId) {
        var domain = cleanDomain(r.domain);
        var web = r.initiatedType === 'NonAppInitiated';
        var first = time(r.firstTimeStamp), last = time(r.timeStamp);
        seen(first); seen(last);
        var b = app(appId);
        var key = domain + (web ? ' web' : '');
        var d = b.domains.get(key);
        if (!d) {
          d = { domain: domain, hits: 0, first: null, last: null, web: web, contexts: new Set() };
          b.domains.set(key, d);
        }
        d.hits += (typeof r.hits === 'number' && r.hits > 0) ? r.hits : 1;
        if (first != null && (d.first == null || first < d.first)) d.first = first;
        if (last != null && (d.last == null || last > d.last)) d.last = last;
        if (typeof r.context === 'string' && r.context) d.contexts.add(r.context);
        stats.network++;
        continue;
      }

      stats.skipped++;
    }

    // Pair interval begins and ends to measure how long each sensor was in use.
    // An end with no begin (the report starts mid-use) still counts as one use.
    ends.forEach(function (e, id) {
      var bg = begins.get(id);
      if (bg) {
        if (bg.t != null && e.t != null && e.t >= bg.t) bg.sensor.durationMs += e.t - bg.t;
      } else {
        e.sensor.count++;
      }
    });

    // Classify every domain each app contacted.
    var companies = new Map();
    var domains = new Map();
    var sensors = new Map();
    var outApps = [];

    apps.forEach(function (a) {
      var owners = ownersOfApp(a.id) || [];
      var out = {
        id: a.id, trackers: [], webTrackers: [], diagnostics: [], firstParty: [], other: [],
        companies: [], trackerHits: 0, domainCount: 0, sensors: [], sensorUses: 0
      };
      var appCompanies = new Set();

      a.domains.forEach(function (d) {
        var info = lookupTracker(d.domain);
        var entry = {
          domain: d.domain, hits: d.hits, first: d.first, last: d.last, web: d.web,
          contexts: Array.from(d.contexts), tracker: info || null
        };
        if (info && owners.indexOf(info.company) !== -1) out.firstParty.push(entry);
        else if (info && info.kind === 'diagnostics') out.diagnostics.push(entry);
        else if (info && d.web) out.webTrackers.push(entry);
        else if (info) {
          out.trackers.push(entry);
          out.trackerHits += d.hits;
          appCompanies.add(info.company);
          var c = companies.get(info.company);
          if (!c) {
            c = { name: info.company, categories: new Set(), products: new Set(), apps: new Set(), domains: new Set(), hits: 0 };
            companies.set(info.company, c);
          }
          c.categories.add(info.category);
          if (info.product) c.products.add(info.product);
          c.apps.add(a.id);
          c.domains.add(d.domain);
          c.hits += d.hits;
        } else out.other.push(entry);

        var g = domains.get(d.domain);
        if (!g) { g = { domain: d.domain, hits: 0, apps: new Set(), tracker: info || null, appInitiated: false }; domains.set(d.domain, g); }
        g.hits += d.hits;
        g.apps.add(a.id);
        if (!d.web) g.appInitiated = true;
      });

      var byHits = function (x, y) { return y.hits - x.hits || (x.domain < y.domain ? -1 : 1); };
      out.trackers.sort(byHits); out.webTrackers.sort(byHits); out.diagnostics.sort(byHits);
      out.firstParty.sort(byHits); out.other.sort(byHits);
      out.companies = Array.from(appCompanies).sort();
      out.domainCount = new Set(Array.from(a.domains.values()).map(function (d) { return d.domain; })).size;

      a.sensors.forEach(function (s) {
        out.sensors.push({ category: s.category, count: s.count, durationMs: s.durationMs, last: s.last });
        out.sensorUses += s.count;
        var g = sensors.get(s.category);
        if (!g) { g = { category: s.category, uses: 0, apps: [] }; sensors.set(s.category, g); }
        g.uses += s.count;
        g.apps.push({ id: a.id, count: s.count, durationMs: s.durationMs, last: s.last });
      });
      out.sensors.sort(function (x, y) { return y.count - x.count; });
      outApps.push(out);
    });

    outApps.sort(function (x, y) {
      return y.companies.length - x.companies.length || y.trackers.length - x.trackers.length ||
        y.trackerHits - x.trackerHits || y.domainCount - x.domainCount || (x.id < y.id ? -1 : 1);
    });

    var outCompanies = Array.from(companies.values()).map(function (c) {
      return {
        name: c.name, categories: Array.from(c.categories).sort(), products: Array.from(c.products).sort(),
        apps: Array.from(c.apps), domains: Array.from(c.domains).sort(), hits: c.hits
      };
    }).sort(function (x, y) { return y.apps.length - x.apps.length || y.hits - x.hits || (x.name < y.name ? -1 : 1); });

    var outSensors = Array.from(sensors.values()).map(function (s) {
      s.apps.sort(function (x, y) { return y.count - x.count; });
      return s;
    }).sort(function (x, y) { return y.uses - x.uses; });

    var outDomains = Array.from(domains.values()).map(function (g) {
      return { domain: g.domain, hits: g.hits, apps: Array.from(g.apps), tracker: g.tracker, appInitiated: g.appInitiated };
    }).sort(function (x, y) { return y.apps.length - x.apps.length || y.hits - x.hits; });

    return {
      apps: outApps,
      companies: outCompanies,
      sensors: outSensors,
      domains: outDomains,
      start: start === Infinity ? null : start,
      end: end === -Infinity ? null : end,
      stats: stats
    };
  }

  return { parseReport: parseReport };
});
