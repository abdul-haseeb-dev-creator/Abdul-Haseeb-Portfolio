// Counts contact clicks in Google Analytics, on the homepage and the service pages.
// Each kind of contact is its own event, so it can be marked as a key event in GA4.
(function () {
  var kinds = [
    ['whatsapp_click', /^https:\/\/(wa\.me|api\.whatsapp\.com)\//],
    ['email_click', /^mailto:/],
    ['phone_click', /^tel:/],
    ['booking_click', /^https:\/\/calendly\.com\//],
    ['cv_click', /^https:\/\/drive\.google\.com\//],
  ];

  function onClick(e) {
    // auxclick also fires for the right button; only the middle one opens a link
    if (e.type === 'auxclick' && e.button !== 1) return;
    var link = e.target instanceof Element && e.target.closest('a[href]');
    if (!link || typeof window.gtag !== 'function') return;
    for (var i = 0; i < kinds.length; i++) {
      if (kinds[i][1].test(link.href)) {
        window.gtag('event', kinds[i][0], { page_path: location.pathname });
        return;
      }
    }
  }

  document.addEventListener('click', onClick, true);
  document.addEventListener('auxclick', onClick, true);
})();
