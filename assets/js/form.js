/* ============================================================
   Contact form
   ------------------------------------------------------------
   Checks the obvious things before anything is sent, says what
   is wrong next to the field rather than in a popup, and submits
   in the background so nobody is thrown onto a stranger's
   thank-you page.

   The browser's own validation is turned off (novalidate on the
   form) so that the messages are ours and read the way the rest
   of the site reads.
   ============================================================ */
(function () {
  'use strict';

  var form = document.getElementById('enquiry');
  if (!form) { return; }

  var note = document.getElementById('form-note');
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var PHONE = /^[0-9+()\s.-]{7,}$/;

  var RULES = {
    name: function (v) {
      if (!v.trim()) { return 'We need a name to reply to.'; }
      if (v.trim().length < 2) { return 'That looks a little short.'; }
      return '';
    },
    email: function (v) {
      if (!v.trim()) { return 'We need an email address to send the quote to.'; }
      if (!EMAIL.test(v.trim())) { return 'That does not look like an email address.'; }
      return '';
    },
    phone: function (v) {
      /* optional: only checked if they typed something */
      if (v.trim() && !PHONE.test(v.trim())) { return 'That does not look like a phone number.'; }
      return '';
    },
    'About the project': function (v) {
      if (!v.trim()) { return 'Tell us a little about the project.'; }
      if (v.trim().length < 20) { return 'A sentence or two more would help us price it.'; }
      return '';
    }
  };

  function fieldOf(input) { return input.closest('.field'); }

  function setError(input, msg) {
    var wrap = fieldOf(input);
    if (!wrap) { return; }
    var err = wrap.querySelector('.field-err');
    if (msg) {
      if (!err) {
        err = document.createElement('p');
        err.className = 'field-err';
        err.id = input.id + '-err';
        wrap.appendChild(err);
      }
      err.textContent = msg;
      wrap.classList.add('is-bad');
      input.setAttribute('aria-invalid', 'true');
      input.setAttribute('aria-describedby', err.id);
    } else {
      if (err) { err.remove(); }
      wrap.classList.remove('is-bad');
      input.removeAttribute('aria-invalid');
      input.removeAttribute('aria-describedby');
    }
  }

  function check(input) {
    var rule = RULES[input.name];
    if (!rule) { return true; }
    var msg = rule(input.value);
    setError(input, msg);
    return !msg;
  }

  /* validate as they leave a field, and clear the error as they fix it */
  Object.keys(RULES).forEach(function (n) {
    var el = form.elements[n];
    if (!el) { return; }
    el.addEventListener('blur', function () { check(el); });
    el.addEventListener('input', function () {
      if (fieldOf(el) && fieldOf(el).classList.contains('is-bad')) { check(el); }
    });
  });

  function say(text, kind) {
    if (!note) { return; }
    note.textContent = text;
    note.className = 'form-note' + (kind ? ' form-note--' + kind : '');
  }

  /* ----------------------------------------------------------
     Fallback delivery.

     If the form has no endpoint yet, or the endpoint is down,
     the enquiry is NOT thrown away. Everything the person typed
     is folded into a pre-addressed email and their mail client
     opens with it ready to send. One click and it still reaches
     us. The text stays in the fields either way, so nothing is
     lost if they would rather copy it somewhere else.
     ---------------------------------------------------------- */
  var INBOX = 'info@thetimberdesignstudio.com';
  var LABELS = {
    name: 'Name', company: 'Company', email: 'Email', phone: 'Phone',
    service: 'What they need designed', stage: 'Project stage',
    area: 'Approximate area', 'About the project': 'About the project'
  };

  function mailtoFallback(why) {
    var data = new FormData(form);
    var lines = [];
    Object.keys(LABELS).forEach(function (n) {
      var v = data.get(n);
      if (v && String(v).trim()) {
        lines.push(LABELS[n] + ': ' + String(v).trim());
      }
    });
    /* Anything else on the form that we have not named above.

       PLUMBING is the set of fields the form backend needs but a human
       should never see in an email. Under Formspree these all began with
       an underscore, so one check on the first character was enough.
       Web3Forms uses plain names, so they have to be listed: without this,
       the access key and the redirect URL end up pasted into the body of
       the enquiry. */
    var PLUMBING = {
      access_key: 1, subject: 1, from_name: 1, redirect: 1, botcheck: 1, replyto: 1
    };
    data.forEach(function (v, n) {
      if (n.charAt(0) === '_' || PLUMBING[n] || LABELS[n] || !String(v).trim()) { return; }
      lines.push(n + ': ' + String(v).trim());
    });

    var href = 'mailto:' + INBOX
      + '?subject=' + encodeURIComponent('Website enquiry — The Timber Design Studio')
      + '&body=' + encodeURIComponent(lines.join('\n\n'));

    say(why + ' Your email app is opening with everything you typed already in it — '
        + 'just press send. If nothing opens, email ' + INBOX + ' or ring 0116 3180463.', 'bad');

    window.location.href = href;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    /* A ticked honeypot means a bot filled the form in. It is a hidden
       checkbox now, which autofill cannot touch, so a real person tripping
       it is close to impossible — but still never discard an enquiry in
       silence. Hand over the mailto fallback so the message reaches the
       studio anyway. Bots do not open mail clients. */
    if (form.elements.botcheck && form.elements.botcheck.checked) {
      mailtoFallback('Our spam check caught this one by mistake.');
      return;
    }

    var firstBad = null;
    Object.keys(RULES).forEach(function (n) {
      var el = form.elements[n];
      if (el && !check(el) && !firstBad) { firstBad = el; }
    });

    if (firstBad) {
      say('Have a look at the highlighted fields.', 'bad');
      firstBad.focus();
      return;
    }

    /* The form is inert until the Web3Forms access key is pasted in.
       Rather than posting to an endpoint that will reject it, detect the
       placeholder and route the enquiry to email instead, so nothing is
       lost in the window between deploying this and adding the key. */
    var key = form.elements.access_key;
    if (!key || !key.value || /YOUR_ACCESS_KEY_HERE/.test(key.value)) {
      mailtoFallback('No enquiry is lost while the form is being connected.');
      return;
    }

    var btn = form.querySelector('[type="submit"]');
    if (btn) { btn.disabled = true; }
    say('Sending…');

    fetch(form.getAttribute('action'), {
      method: 'POST',
      body: new FormData(form),
      headers: { Accept: 'application/json' }
    }).then(function (res) {
      /* Web3Forms answers with JSON carrying its own success flag, and it
         can report a failure inside an otherwise fine HTTP response. Check
         both, or a rejected enquiry would be shown to the visitor as sent. */
      return res.json().catch(function () { return {}; }).then(function (json) {
        if (!res.ok || json.success === false) { throw new Error('rejected'); }
      });
    }).then(function () {
      form.reset();
      say('Thank you — that is with us.', 'good');
      /* Own thank-you page rather than the provider's.
         We redirect ourselves instead of using the provider's redirect
         setting: this works on any plan, keeps the visitor on our domain,
         and gives Ads and Search Console a real URL to count as a
         conversion. The inline message above covers the moment between
         the response and the page changing. */
      window.location.href = '/thanks';
    }).catch(function () {
      mailtoFallback('The form could not reach our server.');
      if (btn) { btn.disabled = false; }
    });
  });
})();
