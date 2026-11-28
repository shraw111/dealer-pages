import { readBlockConfig } from '../../scripts/aem.js';
import { t, tf } from '../../scripts/i18n.js';

function el(tag, className, text) {
  const e = document.createElement(tag);
  if (className) e.className = className;
  if (text) e.textContent = text;
  return e;
}

/**
 * Dealership contact card. Rows: `Dealer`, `Phone`, `Address`, `Hours`.
 * Adds a tap-to-call button and a directions link built from the address.
 * @param {Element} block The contact block element
 */
export default function decorate(block) {
  const c = readBlockConfig(block);
  const out = [];
  out.push(el('p', 'eyebrow', t('Visit or call')));
  if (c.dealer) out.push(el('h2', 'contact-name', c.dealer));
  const details = el('dl', 'contact-details');
  const add = (k, v) => { if (v) details.append(el('dt', '', t(k)), el('dd', '', v)); };
  add('Address', c.address);
  add('Opening hours', c.hours);
  add('Phone', c.phone);
  out.push(details);
  const actions = el('p', 'contact-actions');
  if (c.phone) {
    const call = el('a', 'button primary', tf.call(c.phone));
    call.href = `tel:${c.phone.replace(/\s+/g, '')}`;
    actions.append(call);
  }
  if (c.address) {
    const dir = el('a', 'button secondary', t('Get directions'));
    dir.href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${c.dealer || ''} ${c.address}`)}`;
    dir.target = '_blank';
    dir.rel = 'noopener';
    actions.append(dir);
  }
  out.push(actions);
  block.replaceChildren(...out);
}
