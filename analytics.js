/* PV Junk analytics: Google Analytics 4
   Used by every page on pvjunk.com and by the quote tool at quote.pvjunk.com.

   THE ONE SETTING: paste your GA4 measurement ID below (it starts with "G-").
   Until a real ID is there, nothing loads and nothing is sent.

   Both sites share the pvjunk.com cookie, so someone who goes from a page here
   to the quote tool and books counts as one visit, start to finish.

   Events sent:
     call_click            a phone link was tapped        (link_location, page)
     text_click            a text (sms) link was tapped    (link_location, page)
     quote_cta_click       a link to the quote tool was tapped (link_location)
     contact_form_submit   the "send us a message" form went through (form, service_type)
     quote_started         quote tool: "Get my instant price" (method, photo_count)
     quote_completed       quote tool: a price was shown   (tier, price, value, currency)
     quote_oversize        quote tool: job too big for an instant price
     booking_submitted     quote tool: a booking went through (tier, price, value, currency)
   No names, emails, phone numbers, addresses, quote numbers or photos are ever sent. */
(function () {
  var GA_MEASUREMENT_ID = 'G-XXXXXXXXXX';

  var noop = function () {};
  var validId = /^G-[A-Z0-9]{6,}$/.test(GA_MEASUREMENT_ID) && GA_MEASUREMENT_ID !== 'G-XXXXXXXXXX';
  // Only count real visits on our own domains (not previews or local copies).
  var ourSite = /(^|\.)pvjunk\.com$/.test(window.location.hostname);
  if (!validId || !ourSite) { window.pvTrack = noop; return; }

  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', GA_MEASUREMENT_ID, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false
  });

  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA_MEASUREMENT_ID);
  (document.head || document.documentElement).appendChild(s);

  window.pvTrack = function (name, params) {
    try { window.gtag('event', name, params || {}); } catch (e) { /* never break the page */ }
  };

  // Where on the page a link sits: header, mobile bar, footer, or the section's name.
  function linkLocation(el) {
    var tagged = el.closest('[data-track-location]');
    if (tagged) return tagged.getAttribute('data-track-location');
    if (el.closest('.mobile-cta-bar')) return 'mobile_bar';
    if (el.closest('nav')) return 'header';
    if (el.closest('footer, .site-footer')) return 'footer';
    if (el.closest('.modal, [role="dialog"]')) return 'message_form';
    var sec = el.parentElement && el.parentElement.closest('section, [id]');
    if (sec) return sec.id || (sec.className && String(sec.className).split(' ')[0]) || 'page';
    return 'page';
  }

  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    var where = linkLocation(a);
    if (/^tel:/i.test(href)) {
      window.pvTrack('call_click', { link_location: where });
    } else if (/^sms:/i.test(href)) {
      window.pvTrack('text_click', { link_location: where });
    } else if (/^https?:\/\/quote\.pvjunk\.com/i.test(href) && window.location.hostname !== 'quote.pvjunk.com') {
      window.pvTrack('quote_cta_click', { link_location: where });
    }
  }, true);
})();
