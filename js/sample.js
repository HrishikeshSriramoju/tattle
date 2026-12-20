/*
 * Tattle sample report: a made-up week of App Privacy Report data, so people
 * can see what Tattle shows before they export their own. The apps are
 * fictional (com.example.*); the tracker domains are real.
 * It is generated as .ndjson text and goes through the same parser as a real file.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Tattle = Object.assign(root.Tattle || {}, factory());
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var START = Date.UTC(2026, 11, 12, 6, 0, 0);
  var SPAN = 7 * 86400000;

  var APPS = [
    { id: 'com.example.FlashlightPro',
      own: ['api.flashlightpro.example', 'cdn.flashlightpro.example'],
      trackers: ['googleads.g.doubleclick.net', 'pagead2.googlesyndication.com', 'app-measurement.com',
        'firebaselogging-pa.googleapis.com', 'graph.facebook.com', 'ms.applovin.com', 'd.applovin.com',
        'rt.applvn.com', 'config.unityads.unity3d.com', 'auction.unityads.unity3d.com', 'api.vungle.com',
        'hb.rayjump.com', 'api16-access-sg.pangle.io', 'inapps.appsflyersdk.com', 'launches.appsflyersdk.com',
        'sdk.moloco.com', 'firebase-settings.crashlytics.com'],
      sensors: { location: 9 } },
    { id: 'com.example.PuzzleBlast',
      own: ['api.puzzleblast.example', 'assets.puzzleblast.example'],
      trackers: ['googleads.g.doubleclick.net', 'app-measurement.com', 'ms.applovin.com', 'a.applovin.com',
        'init.supersonicads.com', 'outcome-ssp.supersonicads.com', 'auction.unityads.unity3d.com',
        'live.chartboost.com', 'api.w.inmobi.com', 'sdk.fyber.com', 'app.adjust.com', 'graph.facebook.com',
        'aax.amazon-adsystem.com', 'sdk.moloco.com', 'api.bidmachine.io'],
      sensors: {} },
    { id: 'com.example.CouponHunter',
      own: ['api.couponhunter.example'],
      trackers: ['graph.facebook.com', 'analytics.tiktok.com', 'business-api.tiktok.com', 'tr.snapchat.com',
        'ct.pinterest.com', 'inapps.appsflyersdk.com', 'api.mixpanel.com', 'api2.amplitude.com',
        'rs.fullstory.com', 'api.onesignal.com', 'app-measurement.com'],
      sensors: { camera: 7, location: 18 } },
    { id: 'com.example.WeatherNow',
      own: ['api.weathernow.example', 'tiles.weathernow.example'],
      trackers: ['googleads.g.doubleclick.net', 'mads.amazon-adsystem.com', 'match.adsrvr.org',
        'ads.pubmatic.com', 'prebid-server.rubiconproject.com', 'api.cuebiq.com', 'control.kochava.com',
        'sb.scorecardresearch.com', 'app-measurement.com'],
      sensors: { location: 120 } },
    { id: 'com.example.DailyHoroscope',
      own: ['api.dailyhoroscope.example'],
      trackers: ['app-measurement.com', 'googleads.g.doubleclick.net', 'graph.facebook.com',
        'aax.amazon-adsystem.com', 'bidder.criteo.com', 'cdn.taboola.com', 'sdk.iad-01.braze.com',
        'api2.branch.io', 'api.mixpanel.com'],
      sensors: { location: 6, contacts: 2 } },
    { id: 'com.example.NewsDaily',
      own: ['api.newsdaily.example', 'images.newsdaily.example'],
      trackers: ['cdn.taboola.com', 'widgets.outbrain.com', 'securepubads.g.doubleclick.net',
        'sb.scorecardresearch.com', 'secure-us.imrworldwide.com', 'pixel.quantserve.com',
        'newsdaily.sc.omtrdc.net', 'dpm.demdex.net', 'app-measurement.com'],
      web: [['partner-site.example', ['www.partner-site.example', 'securepubads.g.doubleclick.net',
        'static.criteo.net', 'connect.facebook.net', 'www.google-analytics.com']]],
      sensors: {} },
    { id: 'com.example.PhotoFiltersPlus',
      own: ['api.photofilters.example', 'upload.photofilters.example'],
      trackers: ['googleads.g.doubleclick.net', 'graph.facebook.com', 'ms.applovin.com', 'app.adjust.com',
        'api.uxcam.com', 'app-measurement.com'],
      sensors: { photos: 26, camera: 11 } },
    { id: 'com.example.MyBank',
      own: ['api.mybank.example', 'auth.mybank.example'],
      trackers: ['mybank.sc.omtrdc.net', 'api2.branch.io', 'ingest.quantummetric.com',
        'browser-intake-datadoghq.com'],
      sensors: { camera: 3, location: 2 } },
    { id: 'com.example.StepCounter',
      own: ['api.stepcounter.example'],
      trackers: ['app-measurement.com', 'api2.amplitude.com', 'firebase-settings.crashlytics.com'],
      sensors: { location: 40 } },
    { id: 'com.example.HelloChat',
      own: ['chat.hellochat.example', 'media.hellochat.example'],
      trackers: ['o4507.ingest.sentry.io', 'api.onesignal.com'],
      sensors: { microphone: 17, contacts: 5, camera: 6, photos: 4 } },
    { id: 'com.example.QuietNotes',
      own: ['sync.quietnotes.example'],
      trackers: [],
      sensors: {} },
    { id: 'com.apple.mobilesafari',
      own: ['gateway.icloud.com'],
      trackers: [],
      web: [['recipes.example', ['www.recipes.example', 'securepubads.g.doubleclick.net',
        'pagead2.googlesyndication.com', 'static.criteo.net', 'connect.facebook.net', 'match.adsrvr.org',
        'cdn.taboola.com']],
      ['news.example', ['www.news.example', 'securepubads.g.doubleclick.net', 'www.google-analytics.com',
        'sb.scorecardresearch.com', 'widgets.outbrain.com']]],
      sensors: { location: 3 } },
    { id: 'com.apple.Maps',
      own: ['gsp-ssl.ls.apple.com'],
      trackers: [],
      sensors: { location: 52 } },
    { id: 'com.apple.camera',
      own: [],
      trackers: [],
      sensors: { camera: 35, location: 35 } }
  ];

  function rng(seed) {
    return function () {
      seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function sampleReport() {
    var r = rng(20261219);
    var out = [];
    function iso(t) { return new Date(Math.round(t)).toISOString(); }
    function between(a, b) { return a + r() * (b - a); }
    function int(a, b) { return Math.floor(between(a, b + 1)); }
    function uuid() {
      var h = '';
      for (var i = 0; i < 32; i++) h += Math.floor(r() * 16).toString(16);
      return (h.slice(0, 8) + '-' + h.slice(8, 12) + '-4' + h.slice(13, 16) + '-a' + h.slice(17, 20) + '-' + h.slice(20, 32)).toUpperCase();
    }

    APPS.forEach(function (a) {
      function net(domain, web, context, lo, hi) {
        var first = between(START, START + SPAN * 0.6);
        var last = between(first, START + SPAN);
        out.push(JSON.stringify({
          domain: domain, firstTimeStamp: iso(first), context: context || '', timeStamp: iso(last),
          domainType: web ? 2 : 1, initiatedType: web ? 'NonAppInitiated' : 'AppInitiated',
          hits: int(lo, hi), type: 'networkActivity', domainOwner: '', bundleID: a.id
        }));
      }
      a.own.forEach(function (d) { net(d, false, '', 20, 400); });
      a.trackers.forEach(function (d) { net(d, false, '', 3, 160); });
      (a.web || []).forEach(function (site) {
        site[1].forEach(function (d) { net(d, true, site[0], 1, 40); });
      });
      Object.keys(a.sensors).forEach(function (cat) {
        for (var i = 0; i < a.sensors[cat]; i++) {
          var id = uuid();
          var t0 = between(START, START + SPAN - 3600000);
          var dur = cat === 'location' ? between(5000, 900000) : between(1500, 120000);
          var who = { identifier: a.id, identifierType: 'bundleID' };
          out.push(JSON.stringify({ accessor: who, category: cat, identifier: id, kind: 'intervalBegin', timeStamp: iso(t0), type: 'access' }));
          out.push(JSON.stringify({ accessor: who, category: cat, identifier: id, kind: 'intervalEnd', timeStamp: iso(t0 + dur), type: 'access' }));
        }
      });
    });
    return out.join('\n') + '\n';
  }

  return { sampleReport: sampleReport };
});
