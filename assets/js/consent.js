/* ============================================================
   Cookie consent
   ------------------------------------------------------------
   The site sets no cookies of its own. This exists so that
   analytics and advertising tags can be added later WITHOUT
   firing before the visitor has agreed to them — which is what
   UK PECR and the GDPR actually require.

   To switch tracking on, put your IDs in TAGS below. Nothing
   loads until someone presses Accept, and pressing Reject keeps
   it that way.

   The choice is kept in localStorage, not in a cookie, so an
   empty answer here still leaves the site cookie-free.
   ============================================================ */
(function () {
  'use strict';

  var TAGS = {
    ga4:   'G-8CGK49ENBV',      // Google Analytics 4, property "The Timber Design Studio – website"
    meta:  '113881087250862',   // Meta pixel, TTDS business portfolio
    gads:  ''    // e.g. 'AW-XXXXXXXXX'   Google Ads conversion tag
  };

  var KEY = 'ttds-consent';
  var MONTHS = 12;            // ask again after a year, as the ICO expects

  /* ---- storage, defensively ------------------------------ */
  function read() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) { return null; }
      var v = JSON.parse(raw);
      var age = (Date.now() - (v.at || 0)) / 86400000;
      if (age > MONTHS * 30.4) { return null; }
      return v.state === 'granted' ? 'granted' : 'denied';
    } catch (e) { return null; }
  }

  function write(state) {
    try {
      localStorage.setItem(KEY, JSON.stringify({ state: state, at: Date.now() }));
    } catch (e) { /* private window, blocked storage — the banner still works */ }
  }

  /* ---- the tags themselves ------------------------------- */
  var loaded = false;

  function loadTags() {
    if (loaded) { return; }
    loaded = true;

    if (TAGS.ga4 || TAGS.gads) {
      var id = TAGS.ga4 || TAGS.gads;
      var s = document.createElement('script');
      s.async = true;
      s.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
      document.head.appendChild(s);
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('js', new Date());
      if (TAGS.ga4)  { window.gtag('config', TAGS.ga4,  { anonymize_ip: true }); }
      if (TAGS.gads) { window.gtag('config', TAGS.gads); }
    }

    if (TAGS.meta) {
      /* eslint-disable */
      !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
      n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
      n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
      t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}
      (window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
      /* eslint-enable */
      window.fbq('init', TAGS.meta);
      window.fbq('track', 'PageView');
    }

    /* The thank-you page is only reached after an enquiry has gone
       through, so count it as a lead in both tools. */
    if (/^\/thanks(\.html)?\/?$/.test(window.location.pathname)) {
      if (TAGS.ga4 && window.gtag) { window.gtag('event', 'generate_lead'); }
      if (TAGS.meta && window.fbq) { window.fbq('track', 'Lead'); }
    }
  }

  function anyTags() { return !!(TAGS.ga4 || TAGS.meta || TAGS.gads); }

  /* ---- the banner ---------------------------------------- */
  var bar = null;

  function build() {
    if (bar) { return bar; }
    bar = document.createElement('div');
    bar.className = 'cc';
    bar.setAttribute('role', 'dialog');
    bar.setAttribute('aria-label', 'Cookies');
    bar.innerHTML =
      '<div class="cc-in">' +
        '<p class="cc-txt"><b>Cookies.</b> This site needs none to work, and sets none ' +
        'unless you say yes. With your agreement we would use them to see which pages ' +
        'people read and whether our ads bring anyone here. ' +
        '<a href="/privacy#cookies">What we would store</a>.</p>' +
        '<div class="cc-btns">' +
          '<button type="button" class="btn btn--line cc-no">Reject</button>' +
          '<button type="button" class="btn btn--ink cc-yes">Accept</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(bar);

    bar.querySelector('.cc-yes').addEventListener('click', function () {
      write('granted'); loadTags(); hide();
    });
    bar.querySelector('.cc-no').addEventListener('click', function () {
      write('denied'); hide();
    });
    return bar;
  }

  function show() { build().classList.add('is-up'); }
  function hide() { if (bar) { bar.classList.remove('is-up'); } }

  /* ---- decide what to do on load ------------------------- */
  var choice = read();
  if (choice === 'granted') {
    loadTags();
  } else if (choice === null && anyTags()) {
    /* only ask when there is actually something to ask about */
    show();
  }

  /* footer link, so a choice can always be changed */
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('[data-cookie-settings]') : null;
    if (!a) { return; }
    e.preventDefault();
    if (!anyTags()) {
      window.location.href = '/privacy#cookies';
      return;
    }
    try { localStorage.removeItem(KEY); } catch (err) { /* nothing to clear */ }
    show();
  });
})();
