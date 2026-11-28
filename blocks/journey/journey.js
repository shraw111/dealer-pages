import { readBlockConfig } from '../../scripts/aem.js';
import { getCatalog } from '../../scripts/catalog.js';

const TITLES = {
  'test-drive': 'Book a test drive',
  configure: 'Configure your car',
  stock: 'Cars in stock',
  servicing: 'Book a service',
};

function el(tag, className, text) {
  const e = document.createElement(tag);
  if (className) e.className = className;
  if (text) e.textContent = text;
  return e;
}

function field(name, label, value, type = 'text') {
  const wrap = el('label', 'journey-field');
  const input = el('input');
  Object.assign(input, { name, type, value: value || '' });
  wrap.append(el('span', '', label), input);
  return wrap;
}

/**
 * A deep-link destination. Rows: `Step` (test-drive, configure, stock or servicing).
 * It reads model, version, dealer and campaign from the address, so a campaign
 * can send people here with everything already filled in.
 * @param {Element} block The journey block element
 */
export default async function decorate(block) {
  const { step = 'test-drive' } = readBlockConfig(block);
  const q = new URLSearchParams(window.location.search);
  const catalog = await getCatalog();
  const model = catalog?.models.find((m) => m.id === q.get('model'));
  const dealer = catalog?.dealers.find((d) => d.id === q.get('dealer'));
  const version = model?.versions.find((v) => v === q.get('version'));

  const out = [el('h1', 'journey-title', TITLES[step] || 'Continue')];
  const facts = el('dl', 'journey-facts');
  const fact = (k, v) => { if (v) facts.append(el('dt', '', k), el('dd', '', v)); };
  fact('Car', model ? `${model.name}${version ? ` ${version}` : ''}` : '');
  fact('Dealership', dealer ? `${dealer.name}, ${dealer.address}` : '');
  fact('From offer', q.get('campaign') ? q.get('campaign').replace(/-/g, ' ') : '');
  if (facts.children.length) out.push(facts);

  if (step === 'configure' && model) {
    const group = el('fieldset', 'journey-versions');
    group.append(el('legend', '', 'Choose a version'));
    model.versions.forEach((v) => {
      const label = el('label', 'journey-version');
      const radio = el('input');
      Object.assign(radio, {
        type: 'radio', name: 'version', value: v, checked: v === (version || model.versions[0]),
      });
      label.append(radio, document.createTextNode(` ${v}`));
      group.append(label);
    });
    out.push(group, el('p', 'journey-note', `From £${model.fromPrice.toLocaleString('en-GB')}. Illustrative configurator.`));
  } else if (step === 'stock' && model) {
    const list = el('ul', 'journey-stock');
    model.versions.forEach((v, i) => {
      list.append(el('li', '', `${model.name} ${v} · ${['Pearl White', 'Gun Metallic', 'Ceramic Grey'][i % 3]} · ${dealer ? dealer.name : 'Nearest dealer'}`));
    });
    out.push(list, el('p', 'journey-note', 'Illustrative stock list.'));
  } else {
    const form = el('form', 'journey-form');
    if (step !== 'servicing') form.append(field('car', 'Car', model ? `${model.name}${version ? ` ${version}` : ''}` : ''));
    form.append(
      field('dealer', 'Dealership', dealer?.name),
      field('name', 'Your name', ''),
      field('phone', 'Phone', '', 'tel'),
      field('date', 'Preferred date', '', 'date'),
    );
    const submit = el('button', 'button primary', step === 'servicing' ? 'Request a service' : 'Request a test drive');
    submit.type = 'submit';
    form.append(submit);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      form.replaceWith(el('p', 'journey-thanks', 'Thanks. The dealership will call you to confirm.'));
    });
    out.push(form);
  }
  block.replaceChildren(...out);
}
