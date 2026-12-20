/*
 * Tattle tracker list: which domains belong to ad, analytics and data companies.
 *
 * Each entry is  'domain': [company, category, product?]
 * A domain matches itself and every subdomain (app-measurement.com matches
 * www.app-measurement.com, but not notapp-measurement.com).
 *
 * Categories:
 *   Advertising    ad networks, ad exchanges and ad measurement
 *   Attribution    tells advertisers which ad made you install or buy
 *   Analytics      tracks what you do inside the app
 *   Session replay records your taps and screens
 *   Engagement     marketing push, email and in-app messaging that profiles users
 *   Social         social network SDKs (login, sharing, app events)
 *   Data broker    builds and sells profiles across apps and sites
 *   Diagnostics    crash and performance reporting (shown, but not counted as tracking)
 *
 * Want to add one? Add a line, keep it sorted within its section, and say in
 * your pull request where the domain comes from (SDK docs, a blocklist, etc.).
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Tattle = Object.assign(root.Tattle || {}, factory());
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var TRACKERS = {
    // Google
    '2mdn.net': ['Google', 'Advertising'],
    'admob.com': ['Google', 'Advertising', 'AdMob'],
    'adservice.google.com': ['Google', 'Advertising'],
    'doubleclick.net': ['Google', 'Advertising', 'DoubleClick'],
    'googleadservices.com': ['Google', 'Advertising'],
    'googlesyndication.com': ['Google', 'Advertising', 'AdSense'],
    'googletagservices.com': ['Google', 'Advertising'],
    'imasdk.googleapis.com': ['Google', 'Advertising', 'IMA video ads'],
    'app-analytics-services.com': ['Google', 'Analytics', 'Firebase Analytics'],
    'app-measurement.com': ['Google', 'Analytics', 'Firebase Analytics'],
    'firebaselogging-pa.googleapis.com': ['Google', 'Analytics', 'Firebase'],
    'firebaselogging.googleapis.com': ['Google', 'Analytics', 'Firebase'],
    'google-analytics.com': ['Google', 'Analytics', 'Google Analytics'],
    'googletagmanager.com': ['Google', 'Analytics', 'Tag Manager'],
    'crashlytics.com': ['Google', 'Diagnostics', 'Crashlytics'],

    // Meta
    'an.facebook.com': ['Meta', 'Advertising', 'Audience Network'],
    'connect.facebook.net': ['Meta', 'Advertising', 'Meta Pixel'],
    'graph.facebook.com': ['Meta', 'Social', 'Facebook SDK'],

    // Other big platforms
    'amazon-adsystem.com': ['Amazon', 'Advertising'],
    'iadsdk.apple.com': ['Apple', 'Attribution', 'Search Ads'],
    'adnxs.com': ['Microsoft', 'Advertising', 'Xandr'],
    'bat.bing.com': ['Microsoft', 'Advertising', 'Microsoft Ads'],
    'clarity.ms': ['Microsoft', 'Session replay', 'Clarity'],
    'in.appcenter.ms': ['Microsoft', 'Diagnostics', 'App Center'],
    'px.ads.linkedin.com': ['LinkedIn', 'Advertising'],
    'ads-api.twitter.com': ['X', 'Advertising'],
    'ads-twitter.com': ['X', 'Advertising'],
    'analytics.twitter.com': ['X', 'Analytics'],
    'analytics.tiktok.com': ['ByteDance', 'Analytics', 'TikTok'],
    'business-api.tiktok.com': ['ByteDance', 'Advertising', 'TikTok'],
    'pangle.io': ['ByteDance', 'Advertising', 'Pangle'],
    'pangleglobal.com': ['ByteDance', 'Advertising', 'Pangle'],
    'sc-static.net': ['Snap', 'Advertising', 'Snap Pixel'],
    'tr.snapchat.com': ['Snap', 'Advertising', 'Snap Pixel'],
    'ct.pinterest.com': ['Pinterest', 'Advertising', 'Pinterest Tag'],
    'ads.yahoo.com': ['Yahoo', 'Advertising'],
    'analytics.yahoo.com': ['Yahoo', 'Analytics'],
    'flurry.com': ['Yahoo', 'Analytics', 'Flurry'],
    'gdt.qq.com': ['Tencent', 'Advertising'],
    'appmetrica.yandex.com': ['Yandex', 'Analytics', 'AppMetrica'],
    'appmetrica.yandex.net': ['Yandex', 'Analytics', 'AppMetrica'],
    'umeng.com': ['Alibaba', 'Analytics', 'Umeng'],
    'umengcloud.com': ['Alibaba', 'Analytics', 'Umeng'],
    'adobedc.net': ['Adobe', 'Analytics'],
    'demdex.net': ['Adobe', 'Advertising', 'Audience Manager'],
    'everesttech.net': ['Adobe', 'Advertising'],
    'omtrdc.net': ['Adobe', 'Analytics', 'Adobe Analytics'],
    'bluekai.com': ['Oracle', 'Data broker', 'BlueKai'],
    'moatads.com': ['Oracle', 'Advertising', 'Moat'],

    // Mobile ad networks and exchanges
    'adcolony.com': ['Digital Turbine', 'Advertising', 'AdColony'],
    'fyber.com': ['Digital Turbine', 'Advertising', 'Fyber'],
    'inner-active.mobi': ['Digital Turbine', 'Advertising', 'Fyber'],
    'applovin.com': ['AppLovin', 'Advertising'],
    'applvn.com': ['AppLovin', 'Advertising'],
    'bidmachine.io': ['BidMachine', 'Advertising'],
    'chartboost.com': ['Chartboost', 'Advertising'],
    'hyprmx.com': ['HyprMX', 'Advertising'],
    'inmobi.com': ['InMobi', 'Advertising'],
    'liftoff.io': ['Liftoff', 'Advertising'],
    'vungle.com': ['Liftoff', 'Advertising', 'Vungle'],
    'mintegral.com': ['Mintegral', 'Advertising'],
    'rayjump.com': ['Mintegral', 'Advertising'],
    'moloco.com': ['Moloco', 'Advertising'],
    'smaato.net': ['Smaato', 'Advertising'],
    'startappservice.com': ['Start.io', 'Advertising'],
    'ironsrc.com': ['Unity', 'Advertising', 'ironSource'],
    'ironsrc.mobi': ['Unity', 'Advertising', 'ironSource'],
    'supersonicads.com': ['Unity', 'Advertising', 'ironSource'],
    'tapjoy.com': ['Unity', 'Advertising', 'Tapjoy'],
    'unityads.unity3d.com': ['Unity', 'Advertising', 'Unity Ads'],
    'cdp.cloud.unity3d.com': ['Unity', 'Analytics', 'Unity Analytics'],
    'pubnative.net': ['Verve', 'Advertising'],

    // Web and programmatic advertising
    'adsafeprotected.com': ['Integral Ad Science', 'Advertising'],
    'adsrvr.org': ['The Trade Desk', 'Advertising'],
    'casalemedia.com': ['Index Exchange', 'Advertising'],
    'criteo.com': ['Criteo', 'Advertising'],
    'criteo.net': ['Criteo', 'Advertising'],
    'doubleverify.com': ['DoubleVerify', 'Advertising'],
    'openx.net': ['OpenX', 'Advertising'],
    'outbrain.com': ['Outbrain', 'Advertising'],
    'pubmatic.com': ['PubMatic', 'Advertising'],
    'quantcount.com': ['Quantcast', 'Advertising'],
    'quantserve.com': ['Quantcast', 'Advertising'],
    'rubiconproject.com': ['Magnite', 'Advertising'],
    'taboola.com': ['Taboola', 'Advertising'],

    // Attribution
    'adj.st': ['AppLovin', 'Attribution', 'Adjust'],
    'adjust.com': ['AppLovin', 'Attribution', 'Adjust'],
    'adjust.io': ['AppLovin', 'Attribution', 'Adjust'],
    'airbridge.io': ['Airbridge', 'Attribution'],
    'app.link': ['Branch', 'Attribution'],
    'branch.io': ['Branch', 'Attribution'],
    'appsflyer.com': ['AppsFlyer', 'Attribution'],
    'appsflyersdk.com': ['AppsFlyer', 'Attribution'],
    'onelink.me': ['AppsFlyer', 'Attribution'],
    'kochava.com': ['Kochava', 'Attribution'],
    'singular.net': ['Singular', 'Attribution'],
    'tenjin.com': ['Tenjin', 'Attribution'],
    'tenjin.io': ['Tenjin', 'Attribution'],

    // Analytics
    'amplitude.com': ['Amplitude', 'Analytics'],
    'heap.io': ['Contentsquare', 'Analytics', 'Heap'],
    'heapanalytics.com': ['Contentsquare', 'Analytics', 'Heap'],
    'localytics.com': ['Upland', 'Analytics', 'Localytics'],
    'mixpanel.com': ['Mixpanel', 'Analytics'],
    'mxpnl.com': ['Mixpanel', 'Analytics'],
    'posthog.com': ['PostHog', 'Analytics'],
    'imrworldwide.com': ['Nielsen', 'Analytics'],
    'scorecardresearch.com': ['Comscore', 'Analytics'],
    'segment.com': ['Twilio', 'Analytics', 'Segment'],
    'segment.io': ['Twilio', 'Analytics', 'Segment'],

    // Session replay
    'contentsquare.net': ['Contentsquare', 'Session replay'],
    'hotjar.com': ['Contentsquare', 'Session replay', 'Hotjar'],
    'hotjar.io': ['Contentsquare', 'Session replay', 'Hotjar'],
    'fullstory.com': ['FullStory', 'Session replay'],
    'logrocket.com': ['LogRocket', 'Session replay'],
    'lr-ingest.io': ['LogRocket', 'Session replay'],
    'quantummetric.com': ['Quantum Metric', 'Session replay'],
    'smartlook.cloud': ['Smartlook', 'Session replay'],
    'smartlook.com': ['Smartlook', 'Session replay'],
    'uxcam.com': ['UXCam', 'Session replay'],

    // Engagement
    'airship.com': ['Airship', 'Engagement'],
    'urbanairship.com': ['Airship', 'Engagement'],
    'appboy.com': ['Braze', 'Engagement'],
    'braze.com': ['Braze', 'Engagement'],
    'braze.eu': ['Braze', 'Engagement'],
    'clevertap-prod.com': ['CleverTap', 'Engagement'],
    'clevertap.com': ['CleverTap', 'Engagement'],
    'leanplum.com': ['CleverTap', 'Engagement', 'Leanplum'],
    'wzrkt.com': ['CleverTap', 'Engagement'],
    'iterable.com': ['Iterable', 'Engagement'],
    'moengage.com': ['MoEngage', 'Engagement'],
    'onesignal.com': ['OneSignal', 'Engagement'],

    // Data brokers and identity graphs
    'cuebiq.com': ['Cuebiq', 'Data broker', 'location data'],
    'id5-sync.com': ['ID5', 'Data broker'],
    'rlcdn.com': ['LiveRamp', 'Data broker'],
    'tapad.com': ['Experian', 'Data broker', 'Tapad'],

    // Diagnostics (crash and performance reporting)
    'browser-intake-datadoghq.com': ['Datadog', 'Diagnostics'],
    'browser-intake-datadoghq.eu': ['Datadog', 'Diagnostics'],
    'bugsnag.com': ['SmartBear', 'Diagnostics', 'Bugsnag'],
    'datadoghq.com': ['Datadog', 'Diagnostics'],
    'datadoghq.eu': ['Datadog', 'Diagnostics'],
    'embrace.io': ['Embrace', 'Diagnostics'],
    'instabug.com': ['Instabug', 'Diagnostics'],
    'newrelic.com': ['New Relic', 'Diagnostics'],
    'nr-data.net': ['New Relic', 'Diagnostics'],
    'sentry.io': ['Sentry', 'Diagnostics']
  };

  // Apps made by these companies talk to their own servers; that is not
  // third-party tracking, so it is shown separately and not counted.
  var OWNERS = [
    ['com.apple.', ['Apple']],
    ['com.google.', ['Google']],
    ['com.facebook.', ['Meta']],
    ['com.burbn.', ['Meta']],
    ['net.whatsapp.', ['Meta']],
    ['com.microsoft.', ['Microsoft']],
    ['com.linkedin.', ['LinkedIn', 'Microsoft']],
    ['com.amazon.', ['Amazon']],
    ['com.atebits.', ['X']],
    ['com.zhiliaoapp.', ['ByteDance']],
    ['com.ss.', ['ByteDance']],
    ['com.lemon.', ['ByteDance']],
    ['com.toyopagroup.', ['Snap']],
    ['com.pinterest', ['Pinterest']],
    ['com.yahoo.', ['Yahoo']],
    ['com.adobe.', ['Adobe']],
    ['com.tencent.', ['Tencent']],
    ['ru.yandex.', ['Yandex']],
    ['com.yandex.', ['Yandex']],
    ['com.alibaba.', ['Alibaba']],
    ['com.taobao.', ['Alibaba']]
  ];

  function lookupTracker(host) {
    var parts = String(host).toLowerCase().replace(/\.$/, '').split('.');
    for (var i = 0; i < parts.length - 1; i++) {
      var candidate = parts.slice(i).join('.');
      if (Object.prototype.hasOwnProperty.call(TRACKERS, candidate)) {
        var e = TRACKERS[candidate];
        return {
          company: e[0], category: e[1], product: e[2] || null, match: candidate,
          kind: e[1] === 'Diagnostics' ? 'diagnostics' : 'tracker'
        };
      }
    }
    return null;
  }

  function ownersOfApp(bundleId) {
    var id = String(bundleId).toLowerCase();
    var out = [];
    for (var i = 0; i < OWNERS.length; i++) {
      if (id.indexOf(OWNERS[i][0].toLowerCase()) === 0) out = out.concat(OWNERS[i][1]);
    }
    return out;
  }

  return { TRACKERS: TRACKERS, lookupTracker: lookupTracker, ownersOfApp: ownersOfApp };
});
