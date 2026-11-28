import { readBlockConfig } from '../../scripts/aem.js';
import { formatDate, getCampaigns, getCatalog } from '../../scripts/catalog.js';

function el(tag, className, text) {
  const e = document.createElement(tag);
  if (className) e.className = className;
  if (text) e.textContent = text;
  return e;
}

/**
 * Current dealer offers for a model, from the published campaign list.
 * Rows: `Model` (catalogue id, e.g. ariya) and optional `Heading`.
 * A `?dealer=` in the address shows that dealer's offers first.
 * @param {Element} block The offers block element
 */
export default async function decorate(block) {
  const config = readBlockConfig(block);
  const modelId = (config.model || '').toLowerCase();
  const [catalog, campaigns] = await Promise.all([getCatalog(), getCampaigns()]);
  const model = catalog?.models.find((m) => m.id === modelId);
  const heading = el('h2', 'offers-heading', config.heading || `Offers on the ${model?.short ?? 'car'} near you`);
  const list = el('ul', 'offers-list');
  const preferred = new URLSearchParams(window.location.search).get('dealer');
  const mine = campaigns
    .filter((c) => String(c.vehicles || '').split(',').map((s) => s.trim()).includes(modelId))
    .sort((a, b) => (b.dealer === preferred) - (a.dealer === preferred)
      || Date.parse(a.endsAt) - Date.parse(b.endsAt));

  mine.forEach((c) => {
    const li = el('li', 'offers-item');
    const a = el('a', 'offers-link');
    a.href = c.path;
    a.append(el('span', 'offers-dealer', c.dealerName), el('strong', 'offers-title', c.title));
    if (c.endsAt) a.append(el('span', 'offers-ends', `Ends ${formatDate(c.endsAt)}`));
    li.append(a);
    list.append(li);
  });
  if (!mine.length) {
    const li = el('li', 'offers-empty', `No dealer offers on the ${model?.short ?? 'car'} right now.`);
    list.append(li);
  }
  block.replaceChildren(heading, list);
}
