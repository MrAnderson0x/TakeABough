/* Take a Bough landing pages: tracking hooks. Built by build_lps.py. */
(function () {
  // Set the GA4 Measurement ID when the property exists, e.g. 'G-ABC123XYZ'.
  var GA4_ID = 'G-FHCHH7WE27';  // Brock's GA4, Take a Bough Tree Service, 2026-11-13
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;
  if (GA4_ID) {
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA4_ID;
    document.head.appendChild(s);
    gtag('js', new Date());
    gtag('config', GA4_ID);
  }
  var page = document.body.getAttribute('data-lp') || '';

  // Click-to-call, on any tel: link (WhatConverts swaps the number; the event still fires).
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[href^="tel:"]') : null;
    if (!a) return;
    window.dataLayer.push({ event: 'phone_click', lp: page });
    if (GA4_ID) gtag('event', 'phone_click', { lp: page });
  });

  // Form submit. FormSubmit takes 30 to 90 seconds to answer (measured 2026-12-17), so the
  // browser does not wait on it: the post goes out as a keepalive request, which the browser
  // finishes in the background, and the visitor lands on /thank-you/ right away. WhatConverts
  // reads the form from its own capture-phase listener and a beacon, so it is unaffected.
  // A photo is too large for a keepalive request; those forms post normally, with a wait message.
  // The conversion itself fires on /thank-you/.
  function quickSubmit(form) {
    if (!window.fetch || !window.URLSearchParams || !window.FormData) return false;
    var fd = new FormData(form), body = new URLSearchParams(), next = '', hasFile = false;
    fd.forEach(function (v, k) {
      if (typeof v !== 'string') { if (v && v.size > 0) hasFile = true; return; }
      if (k === '_next') next = v;
      body.append(k, v);
    });
    if (hasFile || !next || body.toString().length > 60000) return false;
    try {
      fetch(form.action, { method: 'POST', body: body, mode: 'no-cors', keepalive: true,
                           credentials: 'omit' });
    } catch (err) { return false; }
    setTimeout(function () { location.href = next; }, 800);
    return true;
  }
  var forms = document.querySelectorAll('form.lp-form');
  for (var i = 0; i < forms.length; i++) {
    forms[i].addEventListener('submit', function (e) {
      var form = this, btn = form.querySelector('button[type="submit"]');
      if (form.getAttribute('data-sending')) { e.preventDefault(); return; }
      form.setAttribute('data-sending', '1');
      window.dataLayer.push({ event: 'form_submit_attempt', lp: page });
      if (quickSubmit(form)) {
        e.preventDefault();
        if (btn) { btn.disabled = true; btn.textContent = 'Sending...'; }
      } else if (btn) {
        btn.disabled = true;
        btn.textContent = 'Uploading your photo, this can take a minute...';
      }
    });
  }

  // Thank-you page: one lead per page load.
  if (page === 'thank-you') {
    var m = /[?&]s=([a-z-]+)/.exec(location.search);
    var src = m ? m[1] : '';
    window.dataLayer.push({ event: 'lead_form_submit', lp: src });
    if (GA4_ID) gtag('event', 'generate_lead', { lp: src });
  }
})();
