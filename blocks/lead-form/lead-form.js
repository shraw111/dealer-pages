import { readBlockConfig } from '../../scripts/aem.js';
import { t } from '../../scripts/i18n.js';

function field(name, label, type, autocomplete) {
  const wrap = document.createElement('label');
  wrap.className = 'lead-form-field';
  const text = document.createElement('span');
  text.textContent = t(label);
  const input = document.createElement('input');
  Object.assign(input, {
    name, type, autocomplete, required: true,
  });
  wrap.append(text, input);
  return wrap;
}

/**
 * Lead form with explicit consent. Rows: `Heading`, `Button`, `Consent`, and an
 * `Send to` (an https URL that accepts a JSON POST). Without it the form says it is
 * not connected rather than pretending to send.
 * @param {Element} block The lead-form block element
 */
export default function decorate(block) {
  if (!document.getElementById('book')) block.id = 'book';
  const config = readBlockConfig(block);
  const heading = document.createElement('h2');
  heading.textContent = config.heading || t('Book a test drive');

  const form = document.createElement('form');
  form.noValidate = false;
  const consentLabel = document.createElement('label');
  consentLabel.className = 'lead-form-consent';
  const consent = document.createElement('input');
  Object.assign(consent, { type: 'checkbox', name: 'consent', required: true });
  consentLabel.append(consent, document.createTextNode(` ${config.consent || t('I agree to be contacted about this.')}`));
  const error = document.createElement('p');
  error.className = 'lead-form-error';
  error.setAttribute('role', 'alert');
  const submit = document.createElement('button');
  submit.type = 'submit';
  submit.className = 'button primary';
  submit.textContent = config.button || t('Request a call back');
  form.append(
    field('name', 'Name', 'text', 'name'),
    field('phone', 'Phone', 'tel', 'tel'),
    field('email', 'Email', 'email', 'email'),
    consentLabel,
    error,
    submit,
  );

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    error.textContent = '';
    if (!consent.checked) {
      error.textContent = t('Tick the box so the dealership can contact you.');
      return;
    }
    const data = Object.fromEntries(new FormData(form));
    data.consent = true;
    data.page = window.location.pathname;
    data.consentAt = new Date().toISOString();
    submit.disabled = true;
    const to = config['send-to'] || '';
    const allowed = to.startsWith('https://') || /^http:\/\/localhost(:\d+)?\//.test(to);
    if (!allowed) {
      error.textContent = t('This form is not connected yet, so your details were not sent. Please call the dealership.');
      submit.disabled = false;
      return;
    }
    try {
      const res = await fetch(to, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const thanks = document.createElement('p');
      thanks.className = 'lead-form-thanks';
      thanks.textContent = t('Thanks. The dealership will call you within one working day.');
      form.replaceWith(thanks);
    } catch {
      error.textContent = t('That didn’t send. Check your connection and try again.');
      submit.disabled = false;
    }
  });

  const intro = document.createElement('div');
  intro.className = 'lead-form-intro';
  intro.append(heading);
  block.replaceChildren(intro, form);
}
