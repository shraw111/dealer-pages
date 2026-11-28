import { readBlockConfig } from '../../scripts/aem.js';
import { getCatalog, money } from '../../scripts/catalog.js';
import { market, t, tf } from '../../scripts/i18n.js';

function el(tag, className, text) {
  const e = document.createElement(tag);
  if (className) e.className = className;
  if (text) e.textContent = text;
  return e;
}

/**
 * The cars a dealership sells, straight from the shared catalogue, so every dealer site
 * always shows current models, prices and photos. Rows (optional): `Dealer` (adds the
 * dealership to test-drive links), `Heading`, `Limit` (how many cars to show).
 * @param {Element} block The models block element
 */
export default async function decorate(block) {
  const config = readBlockConfig(block);
  if (!document.getElementById('models')) block.id = 'models';
  const catalog = await getCatalog();
  const dealer = config.dealer || '';
  const testDrive = catalog?.destinations.find((d) => d.id === 'test-drive');
  const tdPath = (market() !== 'uk' && testDrive?.paths?.[market()]) || testDrive?.path || '/test-drive';
  const models = (catalog?.models ?? []).slice(0, Number(config.limit) || 99);

  const out = [];
  if (config.heading) out.push(el('h2', 'models-heading', config.heading));
  const list = el('ul', 'models-list');
  models.forEach((m) => {
    const li = el('li', 'models-item');
    const img = m.images?.find((i) => i.id.endsWith('exterior')) ?? m.images?.[0];
    if (img) {
      const pic = el('img');
      Object.assign(pic, { src: img.src, alt: img.alt, loading: 'lazy' });
      const photo = el('div', 'models-photo');
      photo.append(pic);
      li.append(photo);
    }
    const body = el('div', 'models-body');
    body.append(el('h3', 'models-name', m.name), el('p', 'models-price', tf.fromPrice(money(m.fromPrice))));
    const actions = el('p', 'models-actions');
    const view = el('a', 'button secondary', t('Explore'));
    view.href = `${m.page}${dealer ? `?dealer=${dealer}` : ''}`;
    const book = el('a', 'button primary', t('Book a test drive'));
    book.href = `${tdPath}?model=${m.id}${dealer ? `&dealer=${dealer}` : ''}`;
    actions.append(book, view);
    body.append(actions);
    li.append(body);
    list.append(li);
  });
  out.push(list);
  block.replaceChildren(...out);
}
