// Interactive parts of the Racing Feeds home page (index.html):
// 0. Mobile menu button
// 1. Feed preview tabs in the hero
// 2. Simulated live odds ticker
// 3. "Build your racing stack" price calculator
// 4. Contact form (sends to the existing RacebookHQ contact API)
(function () {
  'use strict';

  // ---- Prices for the calculator (edit these if pricing changes) ----
  var FEED_PRICE = 4000;     // per feed, per month
  var BUNDLE_PRICE = 10000;  // all three feeds, per month
  var CURRENCY = '£';
  var CONTACT_API = 'https://contactapi.racebookhq.com/api/contact';  // email alert
  var PIPEDRIVE_API = '/.netlify/functions/pipedrive-lead';            // adds a lead in Pipedrive

  function money(n) { return CURRENCY + n.toLocaleString('en-GB'); }

  // ---- Analytics events (sent straight to the Google tag, only after a visitor accepts cookies) ----
  // get_started_click: someone clicked the pricing "Get started" button (interest only, not an enquiry)
  // generate_lead: the contact form was accepted by the site (an enquiry received, not yet qualified)
  // Events go to the Google tag (GA4 measurement ID below) that Google Tag Manager loads after the
  // visitor accepts cookies. If they have not accepted, nothing is sent or queued.
  // No names, emails or free text are ever sent. Tracking can never block the form.
  var GA4_ID = 'G-ELDBL5LJNB';
  function analyticsAccepted() {
    try { return window.localStorage.getItem('rbhq-cookie-consent') === 'accepted'; } catch (err) { return false; }
  }
  function track(eventName, params) {
    try {
      if (!analyticsAccepted()) return;
      window.dataLayer = window.dataLayer || [];
      var data = { send_to: GA4_ID };
      for (var k in params) { if (Object.prototype.hasOwnProperty.call(params, k)) data[k] = params[k]; }
      // Same format as Google's gtag('event', name, params) helper.
      (function () { window.dataLayer.push(arguments); })('event', eventName, data);
    } catch (err) { /* ignore: tracking must never break the page */ }
  }
  document.addEventListener('click', function (e) {
    var link = e.target.closest && e.target.closest('[data-track="get-started-pricing"]');
    if (link) track('get_started_click', { link_location: 'pricing_calculator' });
  });

  // ---- 0. Mobile menu button ----
  var navToggle = document.querySelector('.rf-nav-toggle');
  var navLinks = document.getElementById('rf-nav-links');
  if (navToggle && navLinks) {
    var setMenu = function (open) {
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      navLinks.classList.toggle('is-open', open);
    };
    navToggle.addEventListener('click', function () {
      setMenu(navToggle.getAttribute('aria-expanded') !== 'true');
    });
    navLinks.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && navLinks.classList.contains('is-open')) { setMenu(false); navToggle.focus(); }
    });
  }

  // ---- 1. Feed preview tabs ----
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.rf-tab'));
  function selectTab(tab) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      var panel = document.getElementById(t.getAttribute('aria-controls'));
      if (panel) panel.hidden = !on;
    });
  }
  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { selectTab(tab); });
    tab.addEventListener('keydown', function (e) {
      var next = null;
      if (e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
      if (e.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
      if (next) { e.preventDefault(); selectTab(next); next.focus(); }
    });
  });

  // ---- 2. Simulated live odds ----
  var rows = Array.prototype.slice.call(document.querySelectorAll('.rf-runner'));
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (rows.length && !reduceMotion) {
    setInterval(function () {
      rows.forEach(function (r) { r.classList.remove('is-up', 'is-down'); r.querySelector('.rf-arrow').textContent = ''; });
      var row = rows[Math.floor(Math.random() * rows.length)];
      var win = parseFloat(row.getAttribute('data-win'));
      var step = win < 4 ? 0.1 : (win < 10 ? 0.2 : 0.5);
      var dir = Math.random() < 0.5 ? -1 : 1;
      win = Math.max(1.6, Math.round((win + dir * step) * 100) / 100);
      row.setAttribute('data-win', win);
      row.querySelector('.rf-win').textContent = win.toFixed(2);
      row.querySelector('.rf-place').textContent = (1 + (win - 1) / 3.6).toFixed(2);
      row.querySelector('.rf-arrow').textContent = dir === -1 ? '▼' : '▲';
      row.classList.add(dir === -1 ? 'is-down' : 'is-up');
    }, 1100);
  }

  // ---- 3. Price calculator ----
  var picks = Array.prototype.slice.call(document.querySelectorAll('.rf-pick'));
  var totalEl = document.getElementById('rf-total');
  var noteEl = document.getElementById('rf-note');
  function updatePrice() {
    var count = picks.filter(function (b) { return b.getAttribute('aria-pressed') === 'true'; }).length;
    var total = count === 3 ? BUNDLE_PRICE : count * FEED_PRICE;
    var saving = 3 * FEED_PRICE - BUNDLE_PRICE;
    if (totalEl) totalEl.textContent = money(total);
    if (noteEl) {
      if (count === 0) noteEl.textContent = 'Pick at least one feed to get started.';
      else if (count === 3) noteEl.textContent = 'Bundle price applied: you save ' + money(saving) + ' a month.';
      else noteEl.textContent = 'Add all three for ' + money(BUNDLE_PRICE) + ' a month and save ' + money(saving) + '.';
      noteEl.classList.toggle('is-bundle', count === 3);
    }
  }
  picks.forEach(function (b) {
    b.addEventListener('click', function () {
      var on = b.getAttribute('aria-pressed') === 'true';
      b.setAttribute('aria-pressed', on ? 'false' : 'true');
      b.querySelector('.rf-box').textContent = on ? '' : '✓';
      updatePrice();
    });
  });
  if (picks.length) updatePrice();

  // ---- 4. Contact form ----
  var form = document.getElementById('contactForm');
  if (!form) return;
  var status = document.getElementById('contactStatus');

  function setStatus(text, kind) {
    status.textContent = text;
    status.className = 'rf-form-status' + (kind ? ' is-' + kind : '');
  }
  function field(name) { return form.querySelector('[name="' + name + '"]'); }

  function validate() {
    var errors = [];
    var checks = [
      ['first_name', function (v) { return v.length >= 2 && v.length <= 50; }, 'First name must be 2 to 50 characters'],
      ['last_name', function (v) { return v.length >= 2 && v.length <= 50; }, 'Last name must be 2 to 50 characters'],
      ['email', function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }, 'Please enter a valid work email']
    ];
    checks.forEach(function (c) {
      var el = field(c[0]);
      var ok = c[1](el.value.trim());
      el.setAttribute('aria-invalid', ok ? 'false' : 'true');
      if (!ok) errors.push(c[2]);
    });
    return errors;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (field('website').value) return; // honeypot filled: almost certainly a bot

    var errors = validate();
    if (errors.length) {
      setStatus(errors.join('. ') + '.', 'error');
      var firstBad = form.querySelector('[aria-invalid="true"]');
      if (firstBad) firstBad.focus();
      return;
    }

    var company = field('company').value.trim();
    var interest = field('interest').value;
    var source = form.getAttribute('data-source') || 'Get the feeds';
    var message = 'Website enquiry: ' + source + '.\n' +
      'Company: ' + (company || 'Not given') + '\n' +
      'Interested in: ' + interest;

    var button = form.querySelector('button[type="submit"]');
    var label = button.textContent;
    button.disabled = true;
    button.textContent = 'Sending…';
    setStatus('', '');

    var person = {
      first_name: field('first_name').value.trim(),
      last_name: field('last_name').value.trim(),
      email: field('email').value.trim()
    };

    function post(url, payload) {
      return fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }).then(function (res) {
        if (!res.ok) throw new Error('Request failed');
        return true;
      }).catch(function () { return false; });
    }

    // Send to the email alert and to Pipedrive at the same time.
    // The enquiry counts as received if either one succeeds.
    Promise.all([
      post(CONTACT_API, {
        first_name: person.first_name,
        last_name: person.last_name,
        email: person.email,
        phone: '',
        message: message
      }),
      post(PIPEDRIVE_API, {
        first_name: person.first_name,
        last_name: person.last_name,
        email: person.email,
        company: company,
        interest: interest,
        source: source
      })
    ]).then(function (results) {
      if (results[0] || results[1]) {
        track('generate_lead', { lead_source: source, feeds_interest: interest });
        form.reset();
        setStatus('Thanks, we’ve got your details and will be in touch shortly.', 'success');
      } else {
        setStatus('Sorry, your message didn’t send. Please try again, or email us directly.', 'error');
      }
    }).then(function () {
      button.disabled = false;
      button.textContent = label;
    });
  });
})();
