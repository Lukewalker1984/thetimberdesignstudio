/* The Timber Design Studio — minimal site JS */
(function () {
  'use strict';

  /* Start every page at the top ---------------------------- */
  /* Browsers restore the previous scroll position on a back or a
     reload, and some embedded viewers keep it across a link too,
     which lands you halfway down a page you have just opened. */
  try {
    if ('scrollRestoration' in history) { history.scrollRestoration = 'manual'; }
  } catch (e) { /* not available, no harm */ }

  if (!location.hash) {
    window.scrollTo(0, 0);
    window.addEventListener('load', function () {
      if (!location.hash) { window.scrollTo(0, 0); }
    });
  }

  /* Mobile navigation ------------------------------------- */
  var burger = document.getElementById('burger');
  var nav = document.getElementById('nav');

  if (burger && nav) {
    burger.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        nav.classList.remove('is-open');
        burger.setAttribute('aria-expanded', 'false');
        /* leave from the top, so the next page opens at the top
           even where the viewer carries the scroll position over */
        if (!/#/.test(e.target.getAttribute('href') || '')) {
          window.scrollTo(0, 0);
        }
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        nav.classList.remove('is-open');
        burger.setAttribute('aria-expanded', 'false');
        burger.focus();
      }
    });
  }

  /* Google reviews — "Read more" on cards that overflow ---- */
  var cards = document.querySelectorAll('.grev');
  for (var c = 0; c < cards.length; c++) {
    (function (card) {
      var txt = card.querySelector('.grev-txt');
      if (!txt || txt.scrollHeight <= txt.clientHeight + 2) { return; }
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'grev-more';
      btn.textContent = 'Read more';
      btn.addEventListener('click', function () {
        var open = card.classList.toggle('is-open');
        btn.textContent = open ? 'Show less' : 'Read more';
      });
      txt.parentNode.appendChild(btn);
      card.classList.add('has-more');
    })(cards[c]);
  }

  /* In-page links ------------------------------------------ */
  /* Scroll the target clear of the sticky header. If this document
     is not the thing that scrolls — inside a preview frame, say —
     we do nothing and let the browser follow the link itself. */
  function headerGap() {
    var h = document.querySelector('.hdr');
    return (h ? h.getBoundingClientRect().height : 0) + 14;
  }

  function pageScrolls() {
    var de = document.documentElement;
    return de.scrollHeight > window.innerHeight + 4;
  }

  function goTo(target, smooth) {
    var y = target.getBoundingClientRect().top + window.pageYOffset - headerGap();
    try {
      window.scrollTo({ top: y, behavior: smooth ? 'smooth' : 'auto' });
    } catch (err) {
      window.scrollTo(0, y);
    }
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!a) { return; }
    var id = a.getAttribute('href').slice(1);
    var target = id && document.getElementById(id);
    if (!target || !pageScrolls()) { return; }
    e.preventDefault();
    goTo(target, !(window.matchMedia &&
                   window.matchMedia('(prefers-reduced-motion: reduce)').matches));
    try { history.replaceState(null, '', '#' + id); } catch (err) { /* sandboxed */ }
  });

  /* Arriving from another page with #something in the address:
     the browser has already jumped, usually leaving the target
     tucked under the header. Nudge it clear. */
  if (location.hash && location.hash.indexOf('/') === -1) {
    var landed = document.getElementById(location.hash.slice(1));
    if (landed) {
      window.addEventListener('load', function () {
        setTimeout(function () { if (pageScrolls()) { goTo(landed, false); } }, 60);
      });
    }
  }

  /* Lightbox ----------------------------------------------- */
  /* Click any project plate to see the model full screen.
     Built at runtime, so the markup stays clean and the page
     works normally if this never runs. */
  var plates = document.querySelectorAll('.plate');

  if (plates.length) {
    var shots = [];
    for (var pi = 0; pi < plates.length; pi++) {
      var pimg = plates[pi].querySelector('img');
      var pcap = plates[pi].querySelector('.plate-cap');
      if (!pimg) { continue; }
      shots.push({
        src: pimg.getAttribute('src'),
        alt: pimg.getAttribute('alt') || '',
        name: pcap && pcap.querySelector('b') ? pcap.querySelector('b').innerHTML : '',
        desc: pcap && pcap.querySelector('span') ? pcap.querySelector('span').innerHTML : ''
      });
      (function (el, idx) {
        el.setAttribute('tabindex', '0');
        el.setAttribute('role', 'button');
        el.setAttribute('aria-label', 'View ' + (shots[idx] ? shots[idx].name : 'project') + ' full screen');
        el.addEventListener('click', function () { openShot(idx); });
        el.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openShot(idx); }
        });
      })(plates[pi], shots.length - 1);
    }

    var lb = document.createElement('div');
    lb.className = 'lb';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-label', 'Project viewer');
    lb.innerHTML =
      '<div class="lb-stage">' +
        '<img alt="">' +
        '<button class="lb-btn lb-prev" type="button" aria-label="Previous project">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 4l-8 8 8 8"/></svg></button>' +
        '<button class="lb-btn lb-next" type="button" aria-label="Next project">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4l8 8-8 8"/></svg></button>' +
        '<button class="lb-btn lb-close" type="button" aria-label="Close">&times;</button>' +
      '</div>' +
      '<div class="lb-cap"><b></b><span></span><em></em></div>';
    document.body.appendChild(lb);

    var lbImg = lb.querySelector('.lb-stage img');
    var lbName = lb.querySelector('.lb-cap b');
    var lbDesc = lb.querySelector('.lb-cap span');
    var lbCount = lb.querySelector('.lb-cap em');
    var at = 0;
    var opener = null;

    function show(i) {
      at = (i + shots.length) % shots.length;
      var s = shots[at];
      lbImg.setAttribute('src', s.src);
      lbImg.setAttribute('alt', s.alt);
      lbName.innerHTML = s.name;
      lbDesc.innerHTML = s.desc;
      lbCount.textContent = (at + 1) + ' / ' + shots.length;
    }

    function openShot(i) {
      opener = document.activeElement;
      show(i);
      lb.classList.add('is-open');
      document.body.style.overflow = 'hidden';
      lb.querySelector('.lb-close').focus();
    }

    function closeShot() {
      lb.classList.remove('is-open');
      document.body.style.overflow = '';
      if (opener && opener.focus) { opener.focus(); }
    }

    lb.querySelector('.lb-close').addEventListener('click', closeShot);
    lb.querySelector('.lb-prev').addEventListener('click', function () { show(at - 1); });
    lb.querySelector('.lb-next').addEventListener('click', function () { show(at + 1); });
    /* clicking the backdrop closes; clicking the image or a button does not */
    lb.addEventListener('click', function (e) {
      if (e.target === lb || e.target.className === 'lb-stage') { closeShot(); }
    });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('is-open')) { return; }
      if (e.key === 'Escape') { closeShot(); }
      else if (e.key === 'ArrowLeft') { show(at - 1); }
      else if (e.key === 'ArrowRight') { show(at + 1); }
    });
  }

  /* Motion ------------------------------------------------- */
  /* None of this runs for a visitor who has asked their system for
     reduced motion, and the classes below are only ever added by
     this script — so with JavaScript off the page is complete. */
  var calm = window.matchMedia &&
             window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var pending = [];

  if (!calm) {
    document.documentElement.classList.add('js-motion');

    /* inner-page headers settle in on load (the home hero already
       has its own .rv animation in the stylesheet) */
    var hero = document.querySelectorAll('.phead > *');
    for (var h = 0; h < hero.length; h++) {
      hero[h].classList.add('hero-in');
      hero[h].style.setProperty('--d', (h * 70) + 'ms');
    }
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        for (var h2 = 0; h2 < hero.length; h2++) { hero[h2].classList.add('is-in'); }
      });
    });

    /* everything else rises as it scrolls into view */
    var groups = [
      '.shead', '.plate', '.moment', '.kstep', '.pstep', '.pstep-top',
      '.grev', '.cred', '.pack-item', '.cost-row', '.dim', '.sos-photo',
      '.sos-badge', '.svc', '.framed', '.faq details', '.band--tight img'
    ].join(',');

    var seen = document.querySelectorAll(groups);
    for (var s = 0; s < seen.length; s++) {
      var el = seen[s];
      if (el.closest('.phead, .hero-grid')) { continue; }
      el.classList.add('reveal');
      /* stagger siblings inside a grid, capped so nothing ever waits long */
      var sibs = el.parentNode ? el.parentNode.children : [];
      var idx = Array.prototype.indexOf.call(sibs, el);
      el.style.setProperty('--d', Math.min(idx, 5) * 65 + 'ms');
      pending.push(el);
    }
  }

  /* One throttled pass handles both the reveals and the header, so
     there is a single scroll listener on the page. */
  var hdr = document.querySelector('.hdr');
  var lastRun = 0;
  var queued = false;

  function sweep() {
    if (hdr) { hdr.classList.toggle('is-stuck', window.scrollY > 24); }
    if (!pending.length) { return; }
    var line = (window.innerHeight || 800) * 0.94;
    var left = [];
    for (var i = 0; i < pending.length; i++) {
      /* anything whose top edge has reached the trigger line is in —
         including anything a fast scroll or an anchor link jumped past */
      if (pending[i].getBoundingClientRect().top < line) {
        pending[i].classList.add('is-in');
      } else {
        left.push(pending[i]);
      }
    }
    pending = left;
  }

  /* Throttled on a clock rather than latched on requestAnimationFrame:
     a tab that is not painting still gets its sweeps, so nothing can be
     left stuck invisible. */
  function onScroll() {
    var now = Date.now();
    if (now - lastRun > 110) {
      lastRun = now;
      sweep();
      return;
    }
    if (queued) { return; }
    queued = true;
    setTimeout(function () {
      queued = false;
      lastRun = Date.now();
      sweep();
    }, 110);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  window.addEventListener('load', onScroll);
  sweep();

  /* Mark the current page in the nav -----------------------
     URLs are extensionless now, but a visitor can still arrive on the
     .html form from an old link or a bookmark, so normalise both sides
     rather than comparing the raw strings. */
  function samePage(p) {
    p = (p || '').split('#')[0].split('?')[0];
    p = p.replace(/^https?:\/\/[^/]+/, '');
    p = p.replace(/\.html$/, '');
    if (p.charAt(0) !== '/') p = '/' + p;
    p = p.replace(/\/index$/, '/');
    if (p.length > 1) p = p.replace(/\/+$/, '');
    return p || '/';
  }
  var here = samePage(location.pathname);
  var links = document.querySelectorAll('.nav a');
  for (var i = 0; i < links.length; i++) {
    if (samePage(links[i].getAttribute('href')) === here) {
      links[i].setAttribute('aria-current', 'page');
    }
  }
})();

/* ----------------------------------------------------------------------
   Before / after wipe.
   A range input does the dragging, the keyboard and the screen reader;
   this only paints the divider and lets a click anywhere jump the handle,
   which a bare range input does not do reliably when its thumb is the
   full height of the track.
   ---------------------------------------------------------------------- */
(function () {
  var stages = document.querySelectorAll('.ba-stage');
  Array.prototype.forEach.call(stages, function (stage) {
    var range = stage.querySelector('.ba-range');
    if (!range) { return; }

    function paint() { stage.style.setProperty('--pos', range.value + '%'); }
    range.addEventListener('input', paint);
    paint();

    function jump(e) {
      var r = stage.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width * 100;
      range.value = Math.max(0, Math.min(100, x));
      paint();
    }
    stage.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) { return; }
      jump(e);
      stage.setPointerCapture(e.pointerId);
    });
    stage.addEventListener('pointermove', function (e) {
      if (stage.hasPointerCapture(e.pointerId)) { jump(e); }
    });
    ['pointerup', 'pointercancel'].forEach(function (t) {
      stage.addEventListener(t, function (e) {
        if (stage.hasPointerCapture(e.pointerId)) { stage.releasePointerCapture(e.pointerId); }
      });
    });
  });
})();
