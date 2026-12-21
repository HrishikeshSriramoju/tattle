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
 *   Data broker    builds, links or sells profiles of people across apps and sites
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
    'app-ads-services.com': ['Google', 'Advertising'],
    'adservice.google.com': ['Google', 'Advertising'],
    'doubleclick.net': ['Google', 'Advertising', 'DoubleClick'],
    'googleadservices.com': ['Google', 'Advertising'],
    'googlesyndication.com': ['Google', 'Advertising', 'AdSense'],
    'googletagservices.com': ['Google', 'Advertising'],
    'imasdk.googleapis.com': ['Google', 'Advertising', 'IMA video ads'],
    'app-analytics-services.com': ['Google', 'Analytics', 'Firebase Analytics'],
    'app-analytics-services-att.com': ['Google', 'Analytics', 'Firebase Analytics'],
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
    'q.quora.com': ['Quora', 'Advertising', 'Quora Pixel'],
    'alb.reddit.com': ['Reddit', 'Advertising', 'Reddit Pixel'],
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
    'mopub.com': ['AppLovin', 'Advertising', 'MoPub'],
    'appodeal.com': ['Appodeal', 'Advertising'],
    'appodealx.com': ['Appodeal', 'Advertising'],
    'bidmachine.io': ['BidMachine', 'Advertising'],
    'chartboost.com': ['Chartboost', 'Advertising'],
    'hyprmx.com': ['HyprMX', 'Advertising'],
    'inmobi.com': ['InMobi', 'Advertising'],
    'kidoz.net': ['Kidoz', 'Advertising'],
    'liftoff.io': ['Liftoff', 'Advertising'],
    'vungle.com': ['Liftoff', 'Advertising', 'Vungle'],
    'loopme.me': ['LoopMe', 'Advertising'],
    'mintegral.com': ['Mintegral', 'Advertising'],
    'mobilefuse.com': ['MobileFuse', 'Advertising'],
    'rayjump.com': ['Mintegral', 'Advertising'],
    'moloco.com': ['Moloco', 'Advertising'],
    'ogury.co': ['Ogury', 'Advertising'],
    'ogury.io': ['Ogury', 'Advertising'],
    'smaato.net': ['Verve', 'Advertising', 'Smaato'],
    'startappservice.com': ['Start.io', 'Advertising'],
    'superawesome.tv': ['SuperAwesome', 'Advertising'],
    'ironsrc.com': ['Unity', 'Advertising', 'ironSource'],
    'ironsrc.mobi': ['Unity', 'Advertising', 'ironSource'],
    'supersonicads.com': ['Unity', 'Advertising', 'ironSource'],
    'tapjoy.com': ['Unity', 'Advertising', 'Tapjoy'],
    'unityads.unity3d.com': ['Unity', 'Advertising', 'Unity Ads'],
    'cdp.cloud.unity3d.com': ['Unity', 'Analytics', 'Unity Analytics'],
    'pubnative.net': ['Verve', 'Advertising', 'PubNative'],

    // Web and programmatic advertising
    '33across.com': ['33Across', 'Advertising'],
    '3lift.com': ['TripleLift', 'Advertising'],
    'adform.net': ['Adform', 'Advertising'],
    'adsafeprotected.com': ['Integral Ad Science', 'Advertising'],
    'adsrvr.org': ['The Trade Desk', 'Advertising'],
    'bidswitch.net': ['Criteo', 'Advertising', 'BidSwitch'],
    'casalemedia.com': ['Index Exchange', 'Advertising'],
    'criteo.com': ['Criteo', 'Advertising'],
    'criteo.net': ['Criteo', 'Advertising'],
    'doubleverify.com': ['DoubleVerify', 'Advertising'],
    'freewheel.tv': ['Comcast', 'Advertising', 'FreeWheel'],
    'fwmrm.net': ['Comcast', 'Advertising', 'FreeWheel'],
    'gimbal.com': ['Infillion', 'Advertising', 'Gimbal'],
    'gumgum.com': ['GumGum', 'Advertising'],
    'id5-sync.com': ['ID5', 'Advertising', 'ad identity'],
    'indexww.com': ['Index Exchange', 'Advertising'],
    'innovid.com': ['Innovid', 'Advertising'],
    'krxd.net': ['Salesforce', 'Advertising', 'Krux'],
    'liadm.com': ['Zeta Global', 'Advertising', 'LiveIntent'],
    'lijit.com': ['Sovrn', 'Advertising'],
    'media.net': ['Media.net', 'Advertising'],
    'mookie1.com': ['WPP', 'Advertising', 'Xaxis'],
    'openx.net': ['OpenX', 'Advertising'],
    'outbrain.com': ['Teads', 'Advertising', 'Outbrain'],
    'permutive.app': ['Permutive', 'Advertising'],
    'permutive.com': ['Permutive', 'Advertising'],
    'pubmatic.com': ['PubMatic', 'Advertising'],
    'quantcount.com': ['Quantcast', 'Advertising'],
    'quantserve.com': ['Quantcast', 'Advertising'],
    'rubiconproject.com': ['Magnite', 'Advertising'],
    'seedtag.com': ['Seedtag', 'Advertising'],
    'sharethrough.com': ['Equativ', 'Advertising', 'Sharethrough'],
    'smartadserver.com': ['Equativ', 'Advertising', 'Smart AdServer'],
    'sovrn.com': ['Sovrn', 'Advertising'],
    'spotx.tv': ['Magnite', 'Advertising', 'SpotX'],
    'spotxchange.com': ['Magnite', 'Advertising', 'SpotX'],
    'stickyadstv.com': ['Comcast', 'Advertising', 'FreeWheel'],
    'taboola.com': ['Taboola', 'Advertising'],
    'teads.tv': ['Teads', 'Advertising'],
    'tremorhub.com': ['Nexxen', 'Advertising', 'Tremor Video'],
    'turn.com': ['Nexxen', 'Advertising', 'Amobee'],
    'yieldmo.com': ['Yieldmo', 'Advertising'],

    // Attribution
    'adj.st': ['AppLovin', 'Attribution', 'Adjust'],
    'adjust.com': ['AppLovin', 'Attribution', 'Adjust'],
    'adjust.io': ['AppLovin', 'Attribution', 'Adjust'],
    'adjust.net.in': ['AppLovin', 'Attribution', 'Adjust'],
    'adjust.world': ['AppLovin', 'Attribution', 'Adjust'],
    'airbridge.io': ['Airbridge', 'Attribution'],
    'app.link': ['Branch', 'Attribution'],
    'branch.io': ['Branch', 'Attribution'],
    'appsflyer.com': ['AppsFlyer', 'Attribution'],
    'appsflyersdk.com': ['AppsFlyer', 'Attribution'],
    'onelink.me': ['AppsFlyer', 'Attribution'],
    'impactradius-event.com': ['Impact', 'Attribution'],
    'ojrq.net': ['Impact', 'Attribution'],
    'kochava.com': ['Kochava', 'Attribution'],
    'linksynergy.com': ['Rakuten', 'Attribution', 'affiliate links'],
    'singular.net': ['Singular', 'Attribution'],
    'tenjin.com': ['Tenjin', 'Attribution'],
    'tenjin.io': ['Tenjin', 'Attribution'],

    // Analytics
    'amplitude.com': ['Amplitude', 'Analytics'],
    'chartbeat.com': ['Chartbeat', 'Analytics'],
    'chartbeat.net': ['Chartbeat', 'Analytics'],
    'conviva.com': ['Conviva', 'Analytics', 'video analytics'],
    'heap.io': ['Contentsquare', 'Analytics', 'Heap'],
    'heapanalytics.com': ['Contentsquare', 'Analytics', 'Heap'],
    'localytics.com': ['Upland', 'Analytics', 'Localytics'],
    'mixpanel.com': ['Mixpanel', 'Analytics'],
    'mxpnl.com': ['Mixpanel', 'Analytics'],
    'mparticle.com': ['Rokt', 'Analytics', 'mParticle'],
    'parsely.com': ['Automattic', 'Analytics', 'Parse.ly'],
    'pendo.io': ['Pendo', 'Analytics'],
    'posthog.com': ['PostHog', 'Analytics'],
    'imrworldwide.com': ['Nielsen', 'Analytics'],
    'scorecardresearch.com': ['Comscore', 'Analytics'],
    'segment.com': ['Twilio', 'Analytics', 'Segment'],
    'segment.io': ['Twilio', 'Analytics', 'Segment'],
    'tealiumiq.com': ['Tealium', 'Analytics'],

    // Session replay
    'contentsquare.net': ['Contentsquare', 'Session replay'],
    'hotjar.com': ['Contentsquare', 'Session replay', 'Hotjar'],
    'hotjar.io': ['Contentsquare', 'Session replay', 'Hotjar'],
    'fullstory.com': ['FullStory', 'Session replay'],
    'glassboxdigital.io': ['Glassbox', 'Session replay'],
    'logrocket.com': ['LogRocket', 'Session replay'],
    'lr-ingest.io': ['LogRocket', 'Session replay'],
    'mouseflow.com': ['Mouseflow', 'Session replay'],
    'quantummetric.com': ['Quantum Metric', 'Session replay'],
    'sessioncam.com': ['Glassbox', 'Session replay', 'SessionCam'],
    'smartlook.cloud': ['Cisco', 'Session replay', 'Smartlook'],
    'smartlook.com': ['Cisco', 'Session replay', 'Smartlook'],
    'uxcam.com': ['UXCam', 'Session replay'],

    // Engagement
    'airship.com': ['Airship', 'Engagement'],
    'urbanairship.com': ['Airship', 'Engagement'],
    'attentivemobile.com': ['Attentive', 'Engagement'],
    'attn.tv': ['Attentive', 'Engagement'],
    'batch.com': ['Batch', 'Engagement'],
    'appboy.com': ['Braze', 'Engagement'],
    'braze.com': ['Braze', 'Engagement'],
    'braze.eu': ['Braze', 'Engagement'],
    'clevertap-prod.com': ['CleverTap', 'Engagement'],
    'clevertap.com': ['CleverTap', 'Engagement'],
    'leanplum.com': ['CleverTap', 'Engagement', 'Leanplum'],
    'wzrkt.com': ['CleverTap', 'Engagement'],
    'customer.io': ['Customer.io', 'Engagement'],
    'iterable.com': ['Iterable', 'Engagement'],
    'klaviyo.com': ['Klaviyo', 'Engagement'],
    'moengage.com': ['MoEngage', 'Engagement'],
    'onesignal.com': ['OneSignal', 'Engagement'],
    'pushwoosh.com': ['Pushwoosh', 'Engagement'],
    'useinsider.com': ['Insider', 'Engagement'],

    // Data brokers and identity graphs
    'agkn.com': ['TransUnion', 'Data broker', 'Neustar'],
    'crwdcntrl.net': ['Publicis', 'Data broker', 'Lotame'],
    'cuebiq.com': ['Cuebiq', 'Data broker', 'location data'],
    'exelator.com': ['Nielsen', 'Data broker', 'eXelate'],
    'eyeota.net': ['Dun & Bradstreet', 'Data broker', 'Eyeota'],
    'rlcdn.com': ['LiveRamp', 'Data broker'],
    'tapad.com': ['Experian', 'Data broker', 'Tapad'],

    // Diagnostics (crash and performance reporting)
    'appdynamics.com': ['Cisco', 'Diagnostics', 'AppDynamics'],
    'browser-intake-datadoghq.com': ['Datadog', 'Diagnostics'],
    'browser-intake-datadoghq.eu': ['Datadog', 'Diagnostics'],
    'bugsnag.com': ['SmartBear', 'Diagnostics', 'Bugsnag'],
    'datadoghq.com': ['Datadog', 'Diagnostics'],
    'datadoghq.eu': ['Datadog', 'Diagnostics'],
    'dynatrace.com': ['Dynatrace', 'Diagnostics'],
    'embrace.io': ['Embrace', 'Diagnostics'],
    'eum-appdynamics.com': ['Cisco', 'Diagnostics', 'AppDynamics'],
    'instabug.com': ['Instabug', 'Diagnostics'],
    'newrelic.com': ['New Relic', 'Diagnostics'],
    'nr-data.net': ['New Relic', 'Diagnostics'],
    'raygun.io': ['Raygun', 'Diagnostics'],
    'rollbar.com': ['Rollbar', 'Diagnostics'],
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
    ['com.quora.', ['Quora']],
    ['com.reddit.', ['Reddit']],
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
