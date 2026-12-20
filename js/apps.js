/*
 * Tattle app names: the report only has bundle IDs (com.burbn.instagram),
 * so this turns common ones into names people recognise. Anything not listed
 * gets a readable name made from its bundle ID.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Tattle = Object.assign(root.Tattle || {}, factory());
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var NAMES = {
    'AlexisBarreyat.BeReal': 'BeReal',
    'com.airbnb.app': 'Airbnb',
    'com.amazon.Amazon': 'Amazon',
    'com.amazon.aiv.AIVApp': 'Prime Video',
    'com.anthropic.claude': 'Claude',
    'com.apple.mobilesafari': 'Safari',
    'com.atebits.Tweetie2': 'X',
    'com.burbn.barcelona': 'Threads',
    'com.burbn.instagram': 'Instagram',
    'com.cardify.tinder': 'Tinder',
    'com.disney.disneyplus': 'Disney+',
    'com.doordash.DoorDashConsumer': 'DoorDash',
    'com.duolingo.DuolingoMobile': 'Duolingo',
    'com.ebay.iphone': 'eBay',
    'com.einnovation.temu': 'Temu',
    'com.etsy.etsyforios': 'Etsy',
    'com.facebook.Facebook': 'Facebook',
    'com.facebook.Messenger': 'Messenger',
    'com.getdropbox.Dropbox': 'Dropbox',
    'com.google.Drive': 'Google Drive',
    'com.google.Gmail': 'Gmail',
    'com.google.GoogleMobile': 'Google',
    'com.google.Maps': 'Google Maps',
    'com.google.chrome.ios': 'Chrome',
    'com.google.ios.youtube': 'YouTube',
    'com.grindrguy.grindrx': 'Grindr',
    'com.hammerandchisel.discord': 'Discord',
    'com.hulu.plus': 'Hulu',
    'com.kiloo.subwaysurfers': 'Subway Surfers',
    'com.lemon.lvoverseas': 'CapCut',
    'com.life360.safetymap': 'Life360',
    'com.linkedin.LinkedIn': 'LinkedIn',
    'com.microsoft.Office.Outlook': 'Outlook',
    'com.microsoft.skype.teams': 'Microsoft Teams',
    'com.midasplayer.apps.candycrushsaga': 'Candy Crush Saga',
    'com.myfitnesspal.mfp': 'MyFitnessPal',
    'com.netflix.Netflix': 'Netflix',
    'com.nianticlabs.pokemongo': 'Pokémon GO',
    'com.openai.chat': 'ChatGPT',
    'com.reddit.Reddit': 'Reddit',
    'com.roblox.robloxmobile': 'Roblox',
    'com.shazam.Shazam': 'Shazam',
    'com.spotify.client': 'Spotify',
    'com.squareup.cash': 'Cash App',
    'com.starbucks.mystarbucks': 'Starbucks',
    'com.strava.stravaride': 'Strava',
    'com.tencent.xin': 'WeChat',
    'com.tinyspeck.chatlyio': 'Slack',
    'com.toyopagroup.picaboo': 'Snapchat',
    'com.ubercab.UberClient': 'Uber',
    'com.ubercab.UberEats': 'Uber Eats',
    'com.viber': 'Viber',
    'com.walmart.electronics': 'Walmart',
    'com.waze.iphone': 'Waze',
    'com.weather.TWC': 'The Weather Channel',
    'com.yourcompany.PPClient': 'PayPal',
    'com.zhiliaoapp.musically': 'TikTok',
    'com.zimride.instant': 'Lyft',
    'net.kortina.labs.Venmo': 'Venmo',
    'net.whatsapp.WhatsApp': 'WhatsApp',
    'notion.id': 'Notion',
    'org.whispersystems.signal': 'Signal',
    'ph.telegra.Telegraph': 'Telegram',
    'tv.twitch': 'Twitch',
    'us.zoom.videomeetings': 'Zoom',
    'zzkko.com.ZZKKO': 'SHEIN'
  };

  var lower = {};
  Object.keys(NAMES).forEach(function (k) { lower[k.toLowerCase()] = NAMES[k]; });

  function words(s) {
    return s
      .replace(/[-_]+/g, ' ')
      .replace(/([a-z])([A-Z])/g, '$1 $2')
      .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
      .replace(/\s+/g, ' ')
      .trim()
      .replace(/(^|\s)\S/g, function (c) { return c.toUpperCase(); });
  }

  function appName(bundleId) {
    var id = String(bundleId);
    var known = lower[id.toLowerCase()];
    if (known) return known;
    var parts = id.split('.').filter(Boolean);
    var generic = /^(ios|iphone|app|client|mobile|prod|release)$/i;
    var last = parts.length ? parts[parts.length - 1] : id;
    for (var i = parts.length - 1; i > 0 && generic.test(last); i--) last = parts[i - 1];
    var name = words(last) || id;
    if (/^com\.apple\./i.test(id)) return name + ' (Apple)';
    return name;
  }

  return { appName: appName };
});
