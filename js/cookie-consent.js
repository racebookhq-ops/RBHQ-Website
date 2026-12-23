/* ==========================================================================
   Cookie banner, Google Tag Manager and LinkedIn Insight Tag
   --------------------------------------------------------------------------
   Used on every page. Google Tag Manager and the LinkedIn Insight Tag (and the
   cookies they set) only load AFTER a visitor clicks "Accept" on the cookie banner, as our
   privacy policy promises. Their choice is remembered in their browser.

   EASY EDITS:
   - Banner wording and button labels: see BANNER_TEXT below.
   - Google Tag Manager container ID: see GTM_ID below.
   - Any link or button with  data-cookie-settings  on it (e.g. on the
     privacy page) re-opens the banner so a visitor can change their mind.
   - LinkedIn Insight Tag partner ID: see LINKEDIN_PARTNER_ID below.
   ========================================================================== */

(function () {
  'use strict';

  var GTM_ID = 'GTM-WM99CWH8';
  var LINKEDIN_PARTNER_ID = '10591012';

  var BANNER_TEXT = {
    message: 'We use cookies from Google and LinkedIn to understand how visitors use our website and to measure our LinkedIn ads. They are only set if you accept.',
    privacyLink: 'Privacy policy',
    accept: 'Accept',
    decline: 'Decline'
  };

  var STORAGE_KEY = 'rbhq-cookie-consent';
  var gtmLoaded = false;
  var linkedinLoaded = false;

  // Work out the path to privacy.html from this script's own location,
  // so the link works from pages in sub-folders too.
  var scriptEl = document.currentScript;
  var siteRoot = scriptEl ? scriptEl.src.replace(/js\/cookie-consent\.js.*$/, '') : '/';

  function getChoice() {
    try { return window.localStorage.getItem(STORAGE_KEY); } catch (e) { return null; }
  }

  function saveChoice(value) {
    try { window.localStorage.setItem(STORAGE_KEY, value); } catch (e) { /* storage blocked: ask again next visit */ }
  }

  function clearChoice() {
    try { window.localStorage.removeItem(STORAGE_KEY); } catch (e) { /* ignore */ }
  }

  // Standard Google Tag Manager loader (same as Google's install snippet).
  function loadGtm() {
    if (gtmLoaded) return;
    gtmLoaded = true;
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(GTM_ID);
    document.head.appendChild(s);
  }

  // LinkedIn's standard Insight Tag loader, without its <noscript> picture,
  // because that picture would load without consent.
  function loadLinkedIn() {
    if (linkedinLoaded) return;
    linkedinLoaded = true;
    window._linkedin_partner_id = LINKEDIN_PARTNER_ID;
    window._linkedin_data_partner_ids = window._linkedin_data_partner_ids || [];
    window._linkedin_data_partner_ids.push(LINKEDIN_PARTNER_ID);
    if (!window.lintrk) {
      window.lintrk = function (a, b) { window.lintrk.q.push([a, b]); };
      window.lintrk.q = [];
    }
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://snap.licdn.com/li.lms-analytics/insight.min.js';
    document.head.appendChild(s);
  }

  // Remove Google analytics cookies if someone withdraws consent.
  function removeGoogleCookies() {
    var host = window.location.hostname;
    var parts = host.split('.');
    var domains = ['', host];
    for (var i = 1; i < parts.length - 1; i++) domains.push('.' + parts.slice(i).join('.'));
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (/^(_ga|_gid|_gat|_gcl)/.test(name)) {
        domains.forEach(function (d) {
          document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + (d ? '; domain=' + d : '');
        });
      }
    });
  }

  function addStyles() {
    if (document.getElementById('rbhq-cookie-styles')) return;
    var css =
      '.rbhq-cookie{position:fixed;left:16px;right:16px;bottom:16px;z-index:10000;max-width:960px;margin:0 auto;' +
      'background:#1C1E28;color:#D6D7DE;border:1px solid #3A3D4E;border-radius:14px;padding:16px 20px;' +
      'box-shadow:0 12px 40px rgba(0,0,0,.45);display:flex;flex-wrap:wrap;align-items:center;gap:12px 20px;' +
      'font-family:Inter,Montserrat,Arial,sans-serif;font-size:14px;line-height:1.5}' +
      '.rbhq-cookie p{margin:0;flex:1 1 320px}' +
      '.rbhq-cookie a{color:#9A9DFF;text-decoration:underline}' +
      '.rbhq-cookie-buttons{display:flex;gap:10px;flex-wrap:wrap}' +
      '.rbhq-cookie button{font:inherit;font-weight:600;border-radius:8px;padding:9px 18px;cursor:pointer;border:1px solid #9A9DFF}' +
      '.rbhq-cookie-accept{background:#9A9DFF;color:#0B0C10}' +
      '.rbhq-cookie-decline{background:transparent;color:#F4F4F1}' +
      '.rbhq-cookie button:focus-visible,.rbhq-cookie a:focus-visible{outline:2px solid #F4F4F1;outline-offset:2px}';
    var style = document.createElement('style');
    style.id = 'rbhq-cookie-styles';
    style.textContent = css;
    document.head.appendChild(style);
  }

  function hideBanner() {
    var el = document.getElementById('rbhq-cookie-banner');
    if (el) el.parentNode.removeChild(el);
  }

  function showBanner() {
    if (document.getElementById('rbhq-cookie-banner')) return;
    addStyles();
    var banner = document.createElement('div');
    banner.id = 'rbhq-cookie-banner';
    banner.className = 'rbhq-cookie';
    banner.setAttribute('role', 'region');
    banner.setAttribute('aria-label', 'Cookie choices');

    var p = document.createElement('p');
    p.appendChild(document.createTextNode(BANNER_TEXT.message + ' '));
    var link = document.createElement('a');
    link.href = siteRoot + 'privacy.html#cookies';
    link.textContent = BANNER_TEXT.privacyLink;
    p.appendChild(link);

    var buttons = document.createElement('div');
    buttons.className = 'rbhq-cookie-buttons';
    var decline = document.createElement('button');
    decline.type = 'button';
    decline.className = 'rbhq-cookie-decline';
    decline.textContent = BANNER_TEXT.decline;
    var accept = document.createElement('button');
    accept.type = 'button';
    accept.className = 'rbhq-cookie-accept';
    accept.textContent = BANNER_TEXT.accept;
    buttons.appendChild(decline);
    buttons.appendChild(accept);

    banner.appendChild(p);
    banner.appendChild(buttons);
    document.body.appendChild(banner);

    accept.addEventListener('click', function () {
      saveChoice('accepted');
      hideBanner();
      loadGtm();
      loadLinkedIn();
    });

    decline.addEventListener('click', function () {
      var wasLoaded = gtmLoaded || linkedinLoaded;
      saveChoice('declined');
      removeGoogleCookies();
      hideBanner();
      // If Google or LinkedIn tags were already running on this page, reload so they stop.
      if (wasLoaded) window.location.reload();
    });
  }

  function init() {
    var choice = getChoice();
    if (choice === 'accepted') {
      loadGtm();
      loadLinkedIn();
    } else if (choice !== 'declined') {
      showBanner();
    }

    // "Change cookie settings" links re-open the banner.
    document.addEventListener('click', function (e) {
      var trigger = e.target.closest && e.target.closest('[data-cookie-settings]');
      if (!trigger) return;
      e.preventDefault();
      clearChoice();
      showBanner();
      var firstButton = document.querySelector('#rbhq-cookie-banner button');
      if (firstButton) firstButton.focus();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
