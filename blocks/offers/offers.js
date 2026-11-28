import { readBlockConfig } from '../../scripts/aem.js';
import { t, tf } from '../../scripts/i18n.js';
import {
  distanceKm, formatDate, getCampaigns, getCatalog, preferredDealer, rememberDealer,
} from '../../scripts/catalog.js';

function el(tag, className, text) {
  const e = document.createElement(tag);
  if (className) e.className = className;
  if (text) e.textContent = text;
  return e;
}

/**
 * Live dealer offers from the published campaign list.
 * Rows (all optional): `Model` (catalogue id; empty = the `model` in the address),
 * `Dealer` (only that dealership's offers), `Heading`, `Picker` (yes = let visitors choose
 * their dealership or use their location). The current page is never listed.
 * @param {Element} block The offers block element
 */
export default async function decorate(block) {
  const config = readBlockConfig(block);
  if (!document.getElementById('offers')) block.id = 'offers';
  const q = new URLSearchParams(window.location.search);
  const modelId = (config.model || q.get('model') || '').toLowerCase();
  const onlyDealer = config.dealer || '';
  const [catalog, campaigns] = await Promise.all([getCatalog(), getCampaigns()]);
  const model = catalog?.models.find((m) => m.id === modelId);
  const dealers = catalog?.dealers ?? [];
  const here = window.location.pathname.replace(/\/$/, '');

  let preferred = preferredDealer();
  let origin = null;

  const heading = el('h2', 'offers-heading', config.heading
    || (onlyDealer ? t('More offers from this dealership') : tf.offersOn(model?.short ?? tf.car())));
  const list = el('ul', 'offers-list');
  const out = [heading];

  if (/^y/i.test(config.picker || '') && !onlyDealer && dealers.length) {
    const bar = el('div', 'offers-picker');
    const label = el('label', 'offers-picker-label');
    const select = el('select');
    select.append(Object.assign(el('option', '', t('Any dealership')), { value: '' }));
    dealers.forEach((d) => select.append(Object.assign(el('option', '', d.name), { value: d.id, selected: d.id === preferred })));
    label.append(el('span', '', t('Show offers near')), select);
    const locate = el('button', 'button secondary', t('Use my location'));
    locate.type = 'button';
    bar.append(label, locate);
    out.push(bar);
    select.addEventListener('change', () => {
      preferred = select.value; origin = null;
      if (preferred) rememberDealer(preferred);
      // eslint-disable-next-line no-use-before-define
      render();
    });
    locate.addEventListener('click', () => {
      if (!navigator.geolocation) return;
      locate.disabled = true;
      navigator.geolocation.getCurrentPosition((pos) => {
        origin = { lat: pos.coords.latitude, lon: pos.coords.longitude };
        locate.disabled = false;
        // eslint-disable-next-line no-use-before-define
        render();
      }, () => { locate.disabled = false; locate.textContent = t('Location not available'); });
    });
  }
  out.push(list);

  function rank(c) {
    if (origin) {
      const d = dealers.find((x) => x.id === c.dealer);
      return d ? distanceKm(origin, d) : 0; // market-wide offers apply everywhere
    }
    return c.dealer === preferred ? -1 : 0;
  }

  function render() {
    const items = campaigns
      .filter((c) => c.path !== here)
      .filter((c) => !modelId || String(c.vehicles || '').split(',').map((s) => s.trim()).includes(modelId))
      .filter((c) => !onlyDealer || c.dealer === onlyDealer)
      .sort((a, b) => rank(a) - rank(b) || Date.parse(a.endsAt || 0) - Date.parse(b.endsAt || 0))
      .slice(0, 6);
    list.replaceChildren();
    items.forEach((c) => {
      const li = el('li', 'offers-item');
      const a = el('a', 'offers-link');
      a.href = `${c.path}?utm_source=dealer-pages&utm_medium=offers-list&utm_campaign=${encodeURIComponent(c.path.split('/').pop())}`;
      const dist = origin && dealers.find((x) => x.id === c.dealer);
      a.append(el('span', 'offers-dealer', `${c.dealerName}${dist ? ` · ${Math.round(distanceKm(origin, dist))} km` : ''}`), el('strong', 'offers-title', c.title));
      if (c.endsAt) a.append(el('span', 'offers-ends', tf.ends(formatDate(c.endsAt))));
      li.append(a);
      list.append(li);
    });
    if (!items.length) list.append(el('li', 'offers-empty', onlyDealer ? t('No other offers right now.') : tf.noOffersOn(model?.short ?? tf.car())));
  }
  render();
  block.replaceChildren(...out);
}
