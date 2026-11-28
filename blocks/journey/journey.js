import { readBlockConfig } from '../../scripts/aem.js';
import {
  distanceKm, getCatalog, money, sendEnquiry, tracking,
} from '../../scripts/catalog.js';

const TITLES = {
  'test-drive': 'Book a test drive',
  configure: 'Configure your car',
  stock: 'Cars in stock',
  servicing: 'Book a service',
  'finance-calculator': 'Work out your payments',
  valuation: 'Value your car',
  brochure: 'Brochure',
  dealers: 'Find a dealership',
};

function el(tag, className, text) {
  const e = document.createElement(tag);
  if (className) e.className = className;
  if (text) e.textContent = text;
  return e;
}

function field(name, label, value, type = 'text', required = false) {
  const wrap = el('label', 'journey-field');
  const input = el('input');
  Object.assign(input, {
    name, type, value: value || '', required,
  });
  wrap.append(el('span', '', label), input);
  return wrap;
}

/** A request form that sends an enquiry with the car, dealer and campaign it came from. */
function enquiryForm({
  step, sendTo, model, version, dealer, extraFields = [], button,
}) {
  const form = el('form', 'journey-form');
  if (model) form.append(field('car', 'Car', `${model.name}${version ? ` ${version}` : ''}`));
  form.append(
    field('dealerName', 'Dealership', dealer?.name),
    ...extraFields,
    field('name', 'Your name', '', 'text', true),
    field('phone', 'Phone', '', 'tel', true),
    field('email', 'Email', '', 'email'),
  );
  const consent = el('label', 'journey-consent');
  const tick = el('input');
  Object.assign(tick, { type: 'checkbox', name: 'consent', required: true });
  consent.append(tick, document.createTextNode(' I agree to be contacted about this.'));
  const error = el('p', 'journey-error');
  error.setAttribute('role', 'alert');
  const submit = el('button', 'button primary', button);
  submit.type = 'submit';
  form.append(consent, error, submit);
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    error.textContent = '';
    if (!tick.checked) { error.textContent = 'Tick the box so the dealership can contact you.'; return; }
    const data = Object.fromEntries(new FormData(form));
    Object.assign(data, tracking(), {
      consent: true,
      consentAt: new Date().toISOString(),
      page: window.location.pathname,
      kind: step,
      model: model?.id,
      version,
      dealer: dealer?.id,
    });
    submit.disabled = true;
    try {
      const result = await sendEnquiry(sendTo, data);
      if (result === 'sent') {
        form.replaceWith(el('p', 'journey-thanks', 'Thanks. The dealership will call you to confirm.'));
        return;
      }
      error.textContent = result === 'not-connected'
        ? 'This form is not connected yet, so your details were not sent. Please call the dealership.'
        : 'That didn’t send. Try again in a moment.';
    } catch {
      error.textContent = 'That didn’t send. Check your connection and try again.';
    }
    submit.disabled = false;
  });
  return form;
}

function monthlyPayment(principal, aprPct, months) {
  const r = aprPct / 100 / 12;
  if (r === 0) return principal / months;
  return (principal * r) / (1 - (1 + r) ** -months);
}

/**
 * A deep-link destination. Rows: `Step` (test-drive, configure, stock, servicing,
 * finance-calculator, valuation, brochure or dealers) and `Send to` (enquiry endpoint).
 * It reads model, version, dealer and campaign from the address.
 * @param {Element} block The journey block element
 */
export default async function decorate(block) {
  const config = readBlockConfig(block);
  const step = config.step || 'test-drive';
  const sendTo = config['send-to'] || '';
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
      const price = model.versionPrices?.[v];
      label.append(radio, document.createTextNode(` ${v}${price ? ` · from ${money(price)}` : ''}`));
      group.append(label);
    });
    out.push(group, el('p', 'journey-note', 'Illustrative configurator and prices.'));
  } else if (step === 'stock' && model) {
    const list = el('ul', 'journey-stock');
    model.versions.forEach((v, i) => {
      list.append(el('li', '', `${model.name} ${v} · ${['Pearl White', 'Gun Metallic', 'Ceramic Grey'][i % 3]} · ${dealer ? dealer.name : 'Nearest dealer'}`));
    });
    out.push(list, el('p', 'journey-note', 'Illustrative stock list.'));
  } else if (step === 'finance-calculator') {
    const price = (version && model?.versionPrices?.[version]) || model?.fromPrice || 30000;
    const calc = el('form', 'journey-form journey-calc');
    const priceF = field('price', 'Cash price (£)', String(price), 'number');
    const depositF = field('deposit', 'Deposit (£)', String(Math.round(price * 0.1)), 'number');
    const aprF = field('apr', 'APR (%)', '', 'number');
    const termF = el('label', 'journey-field');
    const term = el('select');
    [24, 36, 48].forEach((m) => term.append(Object.assign(el('option', '', `${m} months`), { value: m, selected: m === 36 })));
    termF.append(el('span', '', 'Term'), term);
    const result = el('p', 'journey-result', 'Enter the APR from your quote to see a monthly figure.');
    calc.append(priceF, depositF, aprF, termF, result);
    const update = () => {
      const p = Number(priceF.querySelector('input').value) - Number(depositF.querySelector('input').value);
      const a = aprF.querySelector('input').value;
      if (p > 0 && a !== '') result.textContent = `About ${money(Math.round(monthlyPayment(p, Number(a), Number(term.value))))} a month over ${term.value} months.`;
    };
    calc.addEventListener('input', update);
    calc.addEventListener('submit', (e) => e.preventDefault());
    out.push(calc, el('p', 'journey-note', 'An illustration only, not a quote or an offer of finance. Finance is subject to status; your dealership gives you the representative example.'));
  } else if (step === 'brochure') {
    out.push(el('p', 'journey-note', model
      ? `The ${model.name} brochure goes here. It is a placeholder in this prototype.`
      : 'Brochures go here. They are placeholders in this prototype.'));
  } else if (step === 'dealers') {
    const list = el('ul', 'journey-dealers');
    const locate = el('button', 'button secondary', 'Sort by distance from me');
    locate.type = 'button';
    const draw = (origin) => {
      const rows = [...(catalog?.dealers ?? [])]
        .sort((a, b) => (origin
          ? distanceKm(origin, a) - distanceKm(origin, b)
          : a.name.localeCompare(b.name)));
      list.replaceChildren(...rows.map((d) => {
        const li = el('li');
        const a = el('a', 'journey-dealer', d.name);
        a.href = model ? `${model.page}?dealer=${d.id}` : `tel:${d.phone.replace(/\s+/g, '')}`;
        li.append(a, el('span', '', ` ${d.address} · ${d.phone}${origin ? ` · ${Math.round(distanceKm(origin, d))} km` : ''}`));
        return li;
      }));
    };
    locate.addEventListener('click', () => navigator.geolocation?.getCurrentPosition(
      (p) => draw({ lat: p.coords.latitude, lon: p.coords.longitude }),
      () => { locate.textContent = 'Location not available'; },
    ));
    draw(null);
    out.push(locate, list);
  } else if (step === 'valuation') {
    out.push(enquiryForm({
      step,
      sendTo,
      model,
      version,
      dealer,
      button: 'Value my car',
      extraFields: [field('registration', 'Your car’s registration', '', 'text', true), field('mileage', 'Mileage', '', 'number')],
    }));
  } else {
    out.push(enquiryForm({
      step, sendTo, model, version, dealer, button: step === 'servicing' ? 'Request a service' : 'Request a test drive',
    }));
  }
  block.replaceChildren(...out);
}
