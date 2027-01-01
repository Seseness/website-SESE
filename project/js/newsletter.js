// Newsletter opt-in is handled entirely by the native Shopify customer form.
// No customer data is collected or transferred by this frontend script.
(function () {
  'use strict';
  const selector = 'form.newsletter[onsubmit*="handleNewsletterSubmit"], #sese-welcome-popup form.sese-popup-form';
  const pages = {
    en: { href: 'https://checkout.sese.be/pages/sese-newsletter', label: 'Subscribe' },
    nl: { href: 'https://checkout.sese.be/nl/pages/sese-newsletter', label: 'Inschrijven' },
    fr: { href: 'https://checkout.sese.be/fr/pages/sese-newsletter', label: "S’inscrire" }
  };
  function destination() {
    const pathLanguage = window.location.pathname.split('/')[1];
    const htmlLanguage = document.documentElement.lang.toLowerCase().split('-')[0];
    return pages[pathLanguage] || pages[htmlLanguage] || pages.en;
  }
  function markPopupShown() {
    try { window.localStorage.setItem('sese_welcome_popup_v1', '1'); } catch (_) {}
  }
  function markPopup(form) {
    if (form && form.closest('#sese-welcome-popup')) markPopupShown();
  }
  // Existing inline callers and delayed popup handlers have a safe fallback.
  window.handleNewsletterSubmit = function (event) {
    event.preventDefault();
    markPopup(event.currentTarget || event.target);
    window.location.assign(destination().href);
    return false;
  };
  function replaceForm(form) {
    const page = destination();
    const popup = !!form.closest('#sese-welcome-popup');
    const container = document.createElement('div');
    container.className = form.className;
    if (form.id) container.id = form.id;
    const link = document.createElement('a');
    link.className = 'sese-newsletter-route';
    link.href = page.href;
    link.textContent = page.label;
    if (popup) link.addEventListener('click', markPopupShown);
    container.appendChild(link);
    form.replaceWith(container);
  }
  function mount() {
    const style = document.createElement('style');
    style.textContent =
      '.sese-newsletter-route{box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;min-height:44px;width:100%;padding:12px 20px;border-radius:4px;text-align:center;text-decoration:none;background:#3A7D94;color:#fff;font:inherit;line-height:1.35;transition:opacity .2s;}'+
      '.sese-newsletter-route:hover{opacity:.88;color:#fff;text-decoration:none;}'+
      '.sese-newsletter-route:focus-visible{outline:2px solid currentColor;outline-offset:3px;}'+
      '#sese-welcome-popup .sese-newsletter-route{background:#1A1A1A;border-radius:100px;}';
    document.head.appendChild(style);
    function scan() { document.querySelectorAll(selector).forEach(replaceForm); }
    scan();
    // Welcome popup and dynamically rendered product footers may be inserted later.
    new MutationObserver(records => {
      if (records.some(record => Array.from(record.addedNodes).some(node => node.nodeType === 1 &&
          (node.matches(selector) || node.querySelector(selector))))) scan();
    }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, { once: true });
  else mount();
})();
