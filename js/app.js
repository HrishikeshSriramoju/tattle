/* Tattle UI. Everything renders with textContent, so nothing in a report can inject markup. */
(function () {
  'use strict';

  var T = window.Tattle;
  function $(s) { return document.querySelector(s); }

  function h(tag, props) {
    var el = document.createElement(tag);
    if (props) {
      Object.keys(props).forEach(function (k) {
        var v = props[k];
        if (v == null || v === false) return;
        if (k === 'class') el.className = v;
        else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
        else el.setAttribute(k, v === true ? '' : v);
      });
    }
    (function add(kids) {
      kids.forEach(function (k) {
        if (k == null || k === false) return;
        if (Array.isArray(k)) add(k);
        else el.append(k instanceof Node ? k : String(k));
      });
    })(Array.prototype.slice.call(arguments, 2));
    return el;
  }

  // Replace an element's children with any mix of nodes, strings and (nested) arrays.
  function put(el) {
    var holder = h('div', null, Array.prototype.slice.call(arguments, 1));
    el.replaceChildren.apply(el, Array.from(holder.childNodes));
  }

  // ---------- formatting ----------
  var SENSORS = {
    location: 'Location', camera: 'Camera', microphone: 'Microphone', contacts: 'Contacts',
    photos: 'Photos', mediaLibrary: 'Media library', screenRecording: 'Screen recording',
    calendar: 'Calendar', reminders: 'Reminders'
  };
  var CATEGORIES = ['Advertising', 'Attribution', 'Analytics', 'Session replay', 'Engagement', 'Social', 'Data broker', 'Diagnostics'];
  var nf = new Intl.NumberFormat();
  var dtf = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  var df = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' });

  function n(x) { return nf.format(x); }
  function plural(x, one, many) { return n(x) + ' ' + (x === 1 ? one : (many || one + 's')); }
  function when(t) { return t == null ? '' : dtf.format(new Date(t)); }
  function day(t) { return t == null ? '?' : df.format(new Date(t)); }
  function dur(ms) {
    if (!ms) return '';
    var s = Math.round(ms / 1000);
    if (s < 60) return s + ' s';
    var m = Math.round(s / 60);
    if (m < 60) return m + ' min';
    var hrs = Math.floor(m / 60), mins = m % 60;
    return hrs + ' h' + (mins ? ' ' + mins + ' min' : '');
  }
  function sensorLabel(c) {
    return SENSORS[c] || String(c).replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, function (x) { return x.toUpperCase(); });
  }
  function catClass(c) { return String(c).toLowerCase().replace(/\s+/g, '-'); }
  function name(id) { return T.appName(id); }

  function chip(text, category, extraClass) {
    return h('span', { class: 'chip' + (extraClass ? ' ' + extraClass : ''), title: category || null },
      category ? h('span', { class: 'dot ' + catClass(category) }) : null, text);
  }
  function meter(fraction) {
    var fill = h('i');
    fill.style.width = Math.max(4, Math.round(fraction * 100)) + '%';
    return h('span', { class: 'meter' }, fill);
  }
  function legend() {
    return h('div', { class: 'legend' }, CATEGORIES.map(function (c) {
      return h('span', null, h('span', { class: 'dot ' + catClass(c) }), c);
    }));
  }

  // ---------- state ----------
  var state = { report: null, sample: false, fileName: '', open: new Set(), appQuery: '', domainQuery: '', trackersOnly: true, showAllDomains: false };

  function showError(msg) {
    var e = $('#error');
    e.textContent = msg;
    e.hidden = false;
    showLanding();
  }

  function load(text, fileName, sample) {
    var report;
    try {
      report = T.parseReport(text, { lookupTracker: T.lookupTracker, ownersOfApp: T.ownersOfApp });
    } catch (err) {
      showError('Tattle couldn\u2019t read that file: ' + err.message);
      return;
    }
    if (!report.apps.length) {
      showError('That file doesn\u2019t look like an App Privacy Report. On your iPhone it\u2019s saved as a file named App_Privacy_Report_v4_\u2026.ndjson.');
      return;
    }
    state.report = report;
    state.sample = !!sample;
    state.fileName = fileName || '';
    state.open = new Set();
    state.appQuery = '';
    state.domainQuery = '';
    state.showAllDomains = false;
    $('#error').hidden = true;
    try { history.replaceState(null, '', sample ? '#sample' : location.pathname + location.search); } catch (e) { /* file:// in some browsers */ }
    render();
    $('#landing').hidden = true;
    $('#report').hidden = false;
    window.scrollTo(0, 0);
  }

  function readFile(file) {
    if (!file) return;
    if (file.size > 300 * 1024 * 1024) {
      showError('That file is over 300 MB, which is far bigger than an App Privacy Report. Is it the right file?');
      return;
    }
    var reader = new FileReader();
    reader.onload = function () { load(String(reader.result), file.name, false); };
    reader.onerror = function () { showError('Your browser couldn\u2019t open that file.'); };
    reader.readAsText(file);
  }

  function showLanding() {
    $('#report').hidden = true;
    $('#landing').hidden = false;
  }

  // ---------- report ----------
  function render() {
    var r = state.report;
    $('#r-title').textContent = state.sample ? 'Sample report' : 'Your report';
    $('#r-meta').textContent = [day(r.start) + ' \u2013 ' + day(r.end), plural(r.apps.length, 'app'), state.sample ? '' : state.fileName]
      .filter(Boolean).join(' \u00b7 ');
    $('#sample-note').hidden = !state.sample;
    renderTiles();
    renderAppsTab();
    renderCompanies();
    renderSensors();
    renderDomainsTab();
    selectTab('apps');
  }

  function summary() {
    var r = state.report;
    var online = r.apps.filter(function (a) { return a.domainCount > 0; }).length;
    var tracked = r.apps.filter(function (a) { return a.trackers.length > 0; });
    var trackerDomains = new Set(), trackerHits = 0;
    tracked.forEach(function (a) {
      a.trackers.forEach(function (t) { trackerDomains.add(t.domain); trackerHits += t.hits; });
    });
    var uses = r.sensors.reduce(function (s, x) { return s + x.uses; }, 0);
    var days = r.start != null && r.end != null ? Math.max(1, Math.round((r.end - r.start) / 86400000)) : null;
    return { online: online, tracked: tracked.length, trackerDomains: trackerDomains.size, trackerHits: trackerHits, uses: uses, days: days };
  }

  function renderTiles() {
    var r = state.report, s = summary();
    var top = r.companies[0], topSensor = r.sensors[0];
    function tile(v, l, sub, hot) {
      return h('div', { class: 'tile' + (hot ? ' hot' : '') }, h('div', { class: 'v' }, n(v)), h('div', { class: 'l' }, l), sub ? h('div', { class: 's' }, sub) : null);
    }
    put($('#tiles'), 
      tile(s.tracked, s.tracked === 1 ? 'app talks to trackers' : 'apps talk to trackers',
        s.online ? Math.round(100 * s.tracked / s.online) + '% of the ' + plural(s.online, 'app') + ' that went online' : 'No network activity recorded', true),
      tile(r.companies.length, r.companies.length === 1 ? 'tracking company' : 'tracking companies',
        top ? top.name + ' is in ' + plural(top.apps.length, 'app') : 'None found'),
      tile(s.trackerDomains, 'tracker domains', s.trackerHits ? 'contacted ' + plural(s.trackerHits, 'time') : null),
      tile(s.uses, 'sensor & data uses', topSensor ? 'Most: ' + sensorLabel(topSensor.category) + ', ' + plural(topSensor.uses, 'time') : 'None recorded')
    );
  }

  function companyCategory(a, company) {
    for (var i = 0; i < a.trackers.length; i++) if (a.trackers[i].tracker.company === company) return a.trackers[i].tracker.category;
    return null;
  }

  function companyChips(a, max) {
    max = max || 5;
    var shown = a.companies.slice(0, max).map(function (c) { return chip(c, companyCategory(a, c)); });
    if (a.companies.length > max) shown.push(chip('+' + (a.companies.length - max) + ' more', null, 'more'));
    return h('div', { class: 'chips' }, shown);
  }

  function sensorChips(a) {
    if (!a.sensors.length) return h('span', { class: 'muted' }, '\u2014');
    return h('div', { class: 'chips' }, a.sensors.map(function (s) { return chip(sensorLabel(s.category) + ' ' + n(s.count)); }));
  }

  function renderAppsTab() {
    var el = $('#tab-apps');
    var search = h('input', {
      type: 'search', placeholder: 'Search apps', 'aria-label': 'Search apps', value: state.appQuery,
      oninput: function (e) { state.appQuery = e.target.value; renderAppsTable(); }
    });
    put(el, 
      h('div', { class: 'toolbar' }, search),
      h('p', { class: 'hint' }, 'Ranked by how many tracking companies each app talks to. Click an app to see every domain it contacted.'),
      legend(),
      h('div', { id: 'apps-table' })
    );
    renderAppsTable();
  }

  function renderAppsTable() {
    var r = state.report;
    var q = state.appQuery.trim().toLowerCase();
    var list = r.apps.filter(function (a) { return !q || (name(a.id) + ' ' + a.id).toLowerCase().indexOf(q) !== -1; });
    var max = Math.max(1, r.apps.reduce(function (m, a) { return Math.max(m, a.companies.length); }, 0));
    var body = h('tbody');
    list.forEach(function (a) {
      var open = state.open.has(a.id);
      function toggle() {
        if (state.open.has(a.id)) state.open.delete(a.id); else state.open.add(a.id);
        renderAppsTable();
      }
      body.append(h('tr', {
        class: 'row' + (open ? ' open' : ''), tabindex: '0', 'aria-expanded': open ? 'true' : 'false',
        onclick: toggle,
        onkeydown: function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } }
      },
        h('td', null, h('div', { class: 'app-name' }, name(a.id)), h('div', { class: 'app-id' }, a.id)),
        h('td', null, a.companies.length
          ? [h('div', { class: 'score' }, h('b', null, n(a.companies.length)), meter(a.companies.length / max)), companyChips(a)]
          : h('span', { class: 'zero' }, a.domainCount ? (a.webTrackers.length ? 'None in the app itself' : 'None found') : 'Didn\u2019t go online')),
        h('td', { class: 'num hide-sm' }, n(a.trackers.length)),
        h('td', { class: 'num hide-sm' }, n(a.domainCount)),
        h('td', null, sensorChips(a))
      ));
      if (open) body.append(h('tr', { class: 'detail' }, h('td', { colspan: '5' }, appDetail(a))));
    });
    var table = h('table', { class: 'tbl' },
      h('thead', null, h('tr', null,
        h('th', null, 'App'), h('th', null, 'Tracking companies'),
        h('th', { class: 'num hide-sm' }, 'Tracker domains'), h('th', { class: 'num hide-sm' }, 'All domains'),
        h('th', null, 'Sensors & data'))),
      body);
    put($('#apps-table'), list.length ? table : h('p', { class: 'muted' }, 'No apps match \u201c' + state.appQuery + '\u201d.'));
  }

  function domainRows(entries, showCompany) {
    return h('table', { class: 'dlist' }, h('tbody', null, entries.map(function (d) {
      var t = d.tracker;
      return h('tr', null,
        h('td', null, t ? h('a', { href: 'domains.html#' + t.match, target: '_blank', rel: 'noopener', title: 'What is this?' }, d.domain) : d.domain),
        showCompany && t ? h('td', null, chip(t.company + (t.product ? ' \u00b7 ' + t.product : ''), t.category)) : null,
        h('td', { class: 'num' }, plural(d.hits, 'hit')),
        h('td', { class: 'num' }, d.last != null ? 'last ' + when(d.last) : ''));
    })));
  }

  function appDetail(a) {
    var parts = [];
    if (a.trackers.length) {
      parts.push(h('h3', null, 'Trackers ', h('span', { class: 'sub' }, '\u2014 the app contacted these itself')), domainRows(a.trackers, true));
    }
    if (a.webTrackers.length) {
      var sites = new Set();
      a.webTrackers.forEach(function (d) { d.contexts.forEach(function (c) { sites.add(c); }); });
      parts.push(h('h3', null, 'Trackers on web pages opened in this app ',
        h('span', { class: 'sub' }, sites.size ? '\u2014 from ' + Array.from(sites).slice(0, 6).join(', ') + (sites.size > 6 ? '\u2026' : '') : '')),
        domainRows(a.webTrackers, true));
    }
    if (a.firstParty.length) {
      parts.push(h('h3', null, 'Its own company\u2019s services ', h('span', { class: 'sub' }, '\u2014 not counted as third-party tracking')), domainRows(a.firstParty, true));
    }
    if (a.diagnostics.length) {
      parts.push(h('h3', null, 'Crash and performance reporting ', h('span', { class: 'sub' }, '\u2014 not counted as tracking')), domainRows(a.diagnostics, true));
    }
    if (a.sensors.length) {
      parts.push(h('h3', null, 'Sensors and data'), h('div', { class: 'chips sensor-chips' }, a.sensors.map(function (s) {
        return chip([sensorLabel(s.category), plural(s.count, 'time'), s.durationMs ? dur(s.durationMs) + ' total' : '', s.last != null ? 'last ' + when(s.last) : '']
          .filter(Boolean).join(' \u00b7 '));
      })));
    }
    if (a.other.length) {
      parts.push(h('details', { class: 'more-domains' }, h('summary', null, 'Other domains (' + n(a.other.length) + ')'), domainRows(a.other, false)));
    }
    if (!parts.length) parts.push(h('p', { class: 'muted' }, 'No network activity or sensor use in this report.'));
    return parts;
  }

  function renderCompanies() {
    var r = state.report, el = $('#tab-companies');
    if (!r.companies.length) {
      put(el, h('p', { class: 'muted' }, 'No tracking companies showed up inside your apps in this report.'));
      return;
    }
    var max = r.companies[0].apps.length;
    put(el, 
      h('p', { class: 'hint' }, 'Companies whose trackers are built into your apps, by how many apps they\u2019re in. Trackers on web pages you opened aren\u2019t counted here.'),
      legend(),
      h('div', { class: 'cards' }, r.companies.map(function (c) {
        var apps = c.apps.map(name).sort();
        return h('div', { class: 'card' },
          h('h3', null, c.name, h('small', null, 'in ' + plural(c.apps.length, 'app'))),
          h('div', { class: 'products' }, c.products.length ? c.products.join(', ') : '\u00a0'),
          h('div', { class: 'chips' }, c.categories.map(function (cat) { return chip(cat, cat); })),
          h('div', { class: 'score' }, meter(c.apps.length / max)),
          h('div', { class: 'apps' }, apps.slice(0, 10).join(', ') + (apps.length > 10 ? ', and ' + (apps.length - 10) + ' more' : '')),
          h('div', { class: 'app-id' }, c.domains.slice(0, 5).join('  ') + (c.domains.length > 5 ? '  \u2026' : '')));
      }))
    );
  }

  function renderSensors() {
    var r = state.report, el = $('#tab-sensors');
    if (!r.sensors.length) {
      put(el, h('p', { class: 'muted' }, 'No app used your camera, microphone, location, contacts or photos in this report.'));
      return;
    }
    put(el, 
      h('p', { class: 'hint' }, 'Every time an app used a sensor or your personal data, from the Data & Sensor Access part of the report.'),
      r.sensors.map(function (s) {
        return h('div', { class: 'sensor-block' },
          h('h3', null, sensorLabel(s.category) + ' ', h('small', null, plural(s.uses, 'use') + ' by ' + plural(s.apps.length, 'app'))),
          h('table', { class: 'tbl' },
            h('thead', null, h('tr', null, h('th', null, 'App'), h('th', { class: 'num' }, 'Uses'), h('th', { class: 'num hide-sm' }, 'Total time'), h('th', { class: 'num' }, 'Last used'))),
            h('tbody', null, s.apps.map(function (a) {
              return h('tr', null,
                h('td', null, h('div', { class: 'app-name' }, name(a.id)), h('div', { class: 'app-id' }, a.id)),
                h('td', { class: 'num' }, n(a.count)),
                h('td', { class: 'num hide-sm' }, dur(a.durationMs) || '\u2014'),
                h('td', { class: 'num' }, when(a.last)));
            }))));
      })
    );
  }

  function renderDomainsTab() {
    var el = $('#tab-domains');
    var search = h('input', {
      type: 'search', placeholder: 'Search domains', 'aria-label': 'Search domains', value: state.domainQuery,
      oninput: function (e) { state.domainQuery = e.target.value; state.showAllDomains = false; renderDomainsTable(); }
    });
    var only = h('input', { type: 'checkbox', checked: state.trackersOnly, onchange: function (e) { state.trackersOnly = e.target.checked; state.showAllDomains = false; renderDomainsTable(); } });
    put(el, 
      h('div', { class: 'toolbar' }, search, h('label', { class: 'check' }, only, ' Only trackers and crash reporting')),
      h('div', { id: 'domains-table' })
    );
    renderDomainsTable();
  }

  function renderDomainsTable() {
    var r = state.report, q = state.domainQuery.trim().toLowerCase();
    var list = r.domains.filter(function (d) {
      if (state.trackersOnly && !d.tracker) return false;
      return !q || d.domain.indexOf(q) !== -1 || (d.tracker && d.tracker.company.toLowerCase().indexOf(q) !== -1);
    });
    var LIMIT = 300;
    var shown = state.showAllDomains ? list : list.slice(0, LIMIT);
    var table = h('table', { class: 'tbl' },
      h('thead', null, h('tr', null, h('th', null, 'Domain'), h('th', null, 'Company'), h('th', null, 'Apps'), h('th', { class: 'num' }, 'Hits'))),
      h('tbody', null, shown.map(function (d) {
        var t = d.tracker;
        var names = d.apps.map(name).sort();
        return h('tr', null,
          h('td', { class: 'app-id' }, d.domain),
          h('td', null, t ? chip(t.company + (t.product ? ' \u00b7 ' + t.product : ''), t.category) : h('span', { class: 'muted' }, '\u2014')),
          h('td', null, n(names.length) + ' ', h('span', { class: 'muted' }, '(' + names.slice(0, 3).join(', ') + (names.length > 3 ? ', \u2026' : '') + ')')),
          h('td', { class: 'num' }, n(d.hits)));
      })));
    var more = list.length > shown.length
      ? h('p', null, h('button', { type: 'button', class: 'linkish', onclick: function () { state.showAllDomains = true; renderDomainsTable(); } }, 'Show all ' + n(list.length) + ' domains'))
      : null;
    put($('#domains-table'), list.length ? [table, more] : h('p', { class: 'muted' }, 'No domains match.'));
  }

  function selectTab(tab) {
    document.querySelectorAll('.tabs button').forEach(function (b) {
      var on = b.getAttribute('data-tab') === tab;
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      $('#tab-' + b.getAttribute('data-tab')).hidden = !on;
    });
  }

  // ---------- blocklist ----------
  function blocklist() {
    var r = state.report, web = $('#block-web').checked, diag = $('#block-diag').checked;
    var set = new Set();
    r.apps.forEach(function (a) {
      a.trackers.forEach(function (d) { set.add(d.domain); });
      if (web) a.webTrackers.forEach(function (d) { set.add(d.domain); });
      if (diag) a.diagnostics.forEach(function (d) { set.add(d.domain); });
    });
    var domains = Array.from(set).sort();
    var fmt = $('#block-format').value;
    var c = fmt === 'adblock' ? '!' : '#';
    var head = [c + ' Tattle blocklist: tracker domains from an iPhone App Privacy Report', c + ' ' + plural(domains.length, 'domain') + ', made ' + new Date().toISOString().slice(0, 10)];
    var lines = domains.map(function (d) { return fmt === 'adblock' ? '||' + d + '^' : fmt === 'hosts' ? '0.0.0.0 ' + d : d; });
    return head.concat(lines).join('\n') + '\n';
  }
  function updateBlocklist() { $('#block-text').value = blocklist(); }

  function saveBlob(blob, filename) {
    var url = URL.createObjectURL(blob);
    var a = h('a', { href: url, download: filename });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
  }

  function flash(button, text) {
    var old = button.textContent;
    button.textContent = text;
    setTimeout(function () { button.textContent = old; }, 1400);
  }

  // ---------- share card ----------
  function shareUrl() {
    if (/^https?:$/.test(location.protocol) && !/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) {
      return (location.host + location.pathname).replace(/index\.html$/, '').replace(/\/$/, '');
    }
    return 'open-source iPhone privacy report viewer';
  }

  function drawCard() {
    var r = state.report, s = summary();
    var cv = $('#card'), x = cv.getContext('2d'), W = cv.width, H = cv.height;
    var FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
    var g = x.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#0d0f14');
    g.addColorStop(1, '#1d2233');
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);
    var glow = x.createRadialGradient(W - 120, 60, 10, W - 120, 60, 420);
    glow.addColorStop(0, 'rgba(255,90,54,0.35)');
    glow.addColorStop(1, 'rgba(255,90,54,0)');
    x.fillStyle = glow;
    x.fillRect(0, 0, W, H);

    x.fillStyle = '#ff5a36';
    x.font = '700 22px ' + FONT;
    x.fillText((state.sample ? 'SAMPLE ' : 'MY ') + 'IPHONE PRIVACY REPORT' + (s.days ? '  \u00b7  ' + s.days + ' DAYS' : ''), 64, 84);

    x.fillStyle = '#ffffff';
    x.font = '800 62px ' + FONT;
    var headline = s.tracked + ' of my ' + s.online + ' apps talk to trackers';
    var y = wrap(x, headline, 64, 158, W - 128, 70);

    x.fillStyle = '#9aa3b5';
    x.font = '500 26px ' + FONT;
    var worst = r.apps[0] && r.apps[0].companies.length ? r.apps[0] : null;
    x.fillText(plural(r.companies.length, 'tracking company', 'tracking companies') +
      (worst ? '  \u00b7  most: ' + name(worst.id) + ' (' + worst.companies.length + ')' : ''), 64, y + 18);

    var top = r.companies.slice(0, 4), max = top.length ? top[0].apps.length : 1;
    var by = y + 80;
    top.forEach(function (c, i) {
      var rowY = by + i * 62;
      x.fillStyle = '#e9ecf3';
      x.font = '650 28px ' + FONT;
      x.fillText(c.name, 64, rowY + 30);
      var bx = 380, bw = W - bx - 230;
      x.fillStyle = 'rgba(255,255,255,0.08)';
      roundRect(x, bx, rowY + 10, bw, 26, 13);
      var grad = x.createLinearGradient(bx, 0, bx + bw, 0);
      grad.addColorStop(0, '#ff8a3d');
      grad.addColorStop(1, '#ff5a36');
      x.fillStyle = grad;
      roundRect(x, bx, rowY + 10, Math.max(26, bw * c.apps.length / max), 26, 13);
      x.fillStyle = '#9aa3b5';
      x.font = '500 24px ' + FONT;
      x.fillText('in ' + plural(c.apps.length, 'app'), bx + bw + 24, rowY + 31);
    });

    x.fillStyle = '#6f7890';
    x.font = '500 20px ' + FONT;
    x.fillText('Made with Tattle  \u00b7  ' + shareUrl(), 64, H - 44);
  }

  function roundRect(x, px, py, w, hgt, rad) {
    x.beginPath();
    x.moveTo(px + rad, py);
    x.arcTo(px + w, py, px + w, py + hgt, rad);
    x.arcTo(px + w, py + hgt, px, py + hgt, rad);
    x.arcTo(px, py + hgt, px, py, rad);
    x.arcTo(px, py, px + w, py, rad);
    x.closePath();
    x.fill();
  }

  function wrap(x, text, px, py, maxW, lineH) {
    var words = text.split(' '), line = '', y = py;
    for (var i = 0; i < words.length; i++) {
      var test = line ? line + ' ' + words[i] : words[i];
      if (x.measureText(test).width > maxW && line) {
        x.fillText(line, px, y);
        line = words[i];
        y += lineH;
      } else line = test;
    }
    x.fillText(line, px, y);
    return y + lineH * 0.35;
  }

  // ---------- wiring ----------
  var input = $('#file'), drop = $('#drop');
  input.addEventListener('change', function () { readFile(input.files[0]); input.value = ''; });
  ['dragenter', 'dragover'].forEach(function (ev) {
    window.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add('over'); });
  });
  ['dragleave', 'drop'].forEach(function (ev) {
    window.addEventListener(ev, function (e) { e.preventDefault(); if (ev === 'drop' || e.target === document.documentElement) drop.classList.remove('over'); });
  });
  window.addEventListener('drop', function (e) {
    var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (f) readFile(f);
  });

  $('#try-sample').addEventListener('click', function () { load(T.sampleReport(), 'Sample', true); });
  $('#btn-new').addEventListener('click', function () {
    state.report = null;
    state.sample = false;
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* ignore */ }
    showLanding();
    window.scrollTo(0, 0);
  });
  document.querySelectorAll('.tabs button').forEach(function (b) {
    b.addEventListener('click', function () { selectTab(b.getAttribute('data-tab')); });
  });

  $('#btn-block').addEventListener('click', function () { updateBlocklist(); $('#dlg-block').showModal(); });
  ['block-format', 'block-web', 'block-diag'].forEach(function (id) { $('#' + id).addEventListener('change', updateBlocklist); });
  $('#block-copy').addEventListener('click', function (e) {
    var btn = e.currentTarget, text = $('#block-text').value;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { flash(btn, 'Copied'); }, function () { $('#block-text').select(); flash(btn, 'Press \u2318C'); });
    } else { $('#block-text').select(); flash(btn, 'Press Ctrl+C'); }
  });
  $('#block-download').addEventListener('click', function () {
    saveBlob(new Blob([$('#block-text').value], { type: 'text/plain' }), 'tattle-blocklist.txt');
  });

  function csvName(kind) {
    var r = state.report;
    var date = new Date(r && r.end != null ? r.end : Date.now()).toISOString().slice(0, 10);
    return 'tattle-' + (state.sample ? 'sample-' : '') + kind + '-' + date + '.csv';
  }
  function saveCsv(text, kind) {
    saveBlob(new Blob([text], { type: 'text/csv;charset=utf-8' }), csvName(kind));
  }
  $('#btn-csv').addEventListener('click', function () {
    var r = state.report;
    $('#csv-domains-count').textContent = plural(T.domainRows(r, T.appName).length, 'row') + ' \u00b7 ' + csvName('domains');
    $('#csv-sensors-count').textContent = plural(T.sensorRows(r, T.appName).length, 'row') + ' \u00b7 ' + csvName('sensors');
    $('#dlg-csv').showModal();
  });
  $('#csv-domains').addEventListener('click', function () { saveCsv(T.domainsCsv(state.report, T.appName), 'domains'); });
  $('#csv-sensors').addEventListener('click', function () { saveCsv(T.sensorsCsv(state.report, T.appName), 'sensors'); });

  $('#btn-card').addEventListener('click', function () { drawCard(); $('#dlg-card').showModal(); });
  $('#card-download').addEventListener('click', function () {
    $('#card').toBlob(function (b) { if (b) saveBlob(b, 'tattle-report.png'); }, 'image/png');
  });

  window.addEventListener('hashchange', function () {
    if (location.hash === '#sample' && ($('#report').hidden || !state.sample)) load(T.sampleReport(), 'Sample', true);
  });
  if (location.hash === '#sample') load(T.sampleReport(), 'Sample', true);
})();
