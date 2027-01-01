// Newsletter subscription via dedicated same-origin Vercel endpoint.
// No API token, generated password or customer record in browser code.
const NL_MSG = (function() {
  const lang = (location.pathname.match(/^\/(nl|fr)\//) || [])[1] || 'en';
  return {
    en: { sending: 'Sending…', ok: 'Subscribed ✓', retry: 'Try again', error: 'We could not confirm your subscription. Please try again or contact info@sese.be.' },
    nl: { sending: 'Bezig…', ok: 'Ingeschreven ✓', retry: 'Probeer opnieuw', error: 'We konden je inschrijving niet bevestigen. Probeer opnieuw of contacteer info@sese.be.' },
    fr: { sending: 'Envoi…', ok: 'Inscription confirmée ✓', retry: 'Réessayer', error: 'Nous n’avons pas pu confirmer votre inscription. Réessayez ou contactez info@sese.be.' }
  }[lang];
})();

async function handleNewsletterSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const input = form.querySelector('input[type="email"]');
  const button = form.querySelector('button');
  if (!input || !button || button.disabled) return;
  const email = input.value.trim();
  if (!email || !input.checkValidity()) return;
  let status = form.nextElementSibling;
  if (!status || !status.classList.contains('sese-newsletter-status')) {
    status = document.createElement('p');
    status.className = 'sese-newsletter-status';
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    status.style.cssText = 'font-size:0.875rem;line-height:1.5;margin:0.5rem 0 0;color:inherit;';
    status.hidden = true;
    form.insertAdjacentElement('afterend', status);
  }
  status.hidden = true;
  status.textContent = '';
  button.textContent = NL_MSG.sending;
  button.disabled = true;
  input.disabled = true;
  try {
    const response = await fetch('/api/newsletter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
      signal: AbortSignal.timeout(12000),
    });
    const data = await response.json();
    if (!response.ok || data?.ok !== true) throw new Error('Unconfirmed subscription');
    input.value = '';
    button.textContent = NL_MSG.ok;
    button.style.color = '#4E7A4E';
    status.textContent = NL_MSG.ok;
    status.hidden = false;
  } catch {
    button.textContent = NL_MSG.retry;
    button.disabled = false;
    input.disabled = false;
    status.textContent = NL_MSG.error;
    status.hidden = false;
  }
}
