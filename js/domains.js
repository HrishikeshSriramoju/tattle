/* Search for domains.html. The list itself is plain HTML; this filters it and answers exact lookups. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else factory().start(root);
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // Accepts what people paste: a bare domain, a full link, or a domain with a port or path.
  function hostFrom(text) {
    return String(text).trim().toLowerCase()
      .replace(/^[a-z][a-z0-9+.-]*:\/\//, '')
      .replace(/^[^/@]*@/, '')
      .replace(/[/?#:\s].*$/, '')
      .replace(/\.$/, '');
  }
  function looksLikeDomain(host) {
    return /^([a-z0-9_]([a-z0-9_-]*[a-z0-9_])?\.)+[a-z]{2,}$/.test(host);
  }

  function start(window) {
    var document = window.document, T = window.Tattle;
    var input = document.getElementById('q'), answer = document.getElementById('answer');
    var groups = Array.from(document.querySelectorAll('.dom-group'));

    function show(tone, parts) {
      answer.className = 'answer ' + tone;
      answer.replaceChildren.apply(answer, parts);
      answer.hidden = false;
    }
    function bold(text) { var b = document.createElement('b'); b.textContent = text; return b; }

    function update() {
      var q = input.value.trim().toLowerCase();
      var host = hostFrom(q);
      var hit = looksLikeDomain(host) ? T.lookupTracker(host) : null;
      var needle = looksLikeDomain(host) ? host : q;
      answer.hidden = true;

      if (hit) {
        var about = document.querySelector('#' + hit.category.toLowerCase().replace(/\s+/g, '-') + ' > p').textContent;
        show('known', [bold(host), ' belongs to ', bold(hit.company), hit.product ? ' (' + hit.product + ')' : '', '. ', bold(hit.category + ': '), about]);
      }

      var shown = 0;
      groups.forEach(function (g) {
        var inGroup = 0;
        var wholeGroup = !hit && q && g.id.replace(/-/g, ' ').indexOf(q) === 0;
        g.querySelectorAll('tbody tr').forEach(function (tr) {
          var match = !q || wholeGroup || (hit ? tr.getAttribute('data-domain') === hit.match : tr.textContent.toLowerCase().indexOf(needle) !== -1);
          tr.hidden = !match;
          if (match) inGroup++;
        });
        g.hidden = !inGroup;
        shown += inGroup;
      });

      if (!hit && !shown && q) {
        show('unknown', looksLikeDomain(host)
          ? [bold(host), ' isn\u2019t on Tattle\u2019s list. It may be the app\u2019s own server, a hosting company, or a tracker nobody has added yet.']
          : ['Nothing matches \u201c' + input.value.trim() + '\u201d. Try a domain like app-measurement.com or a company like Google.']);
      }
    }

    function fromHash() {
      var h = '';
      try { h = decodeURIComponent(window.location.hash.slice(1)); } catch (e) { /* malformed link */ }
      if (looksLikeDomain(h)) { input.value = h; update(); window.scrollTo(0, 0); }
    }

    input.addEventListener('input', update);
    window.addEventListener('hashchange', fromHash);
    fromHash();
  }

  return { hostFrom: hostFrom, looksLikeDomain: looksLikeDomain, start: start };
});
