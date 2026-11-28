import { readBlockConfig } from '../../scripts/aem.js';
import { t } from '../../scripts/i18n.js';

const UNITS = [['days', 86400000], ['hours', 3600000], ['minutes', 60000], ['seconds', 1000]];

/**
 * Splits a time left in milliseconds into days, hours, minutes and seconds.
 * @param {number} ms Milliseconds left
 * @returns {number[]} The four parts
 */
export function splitTime(ms) {
  let left = Math.max(0, ms);
  return UNITS.map(([, size]) => {
    const part = Math.floor(left / size);
    left -= part * size;
    return part;
  });
}

/**
 * Countdown to a date. Rows: `Ends` (an ISO date, e.g. 2026-12-14T18:00:00Z),
 * `Label` (text above the numbers) and `Ended` (text once the date has passed).
 * @param {Element} block The countdown block element
 */
export default function decorate(block) {
  const config = readBlockConfig(block);
  const end = Date.parse(config.ends || '');
  const label = config.label || t('Offer ends in');
  const ended = config.ended || t('This offer has ended.');

  const title = document.createElement('p');
  title.className = 'eyebrow countdown-label';
  title.textContent = label;
  const row = document.createElement('div');
  row.className = 'countdown-row';
  const values = UNITS.map(([unit]) => {
    const cell = document.createElement('div');
    const value = document.createElement('b');
    const name = document.createElement('span');
    name.textContent = t(unit);
    cell.append(value, name);
    row.append(cell);
    return value;
  });
  block.replaceChildren(title, row);

  if (Number.isNaN(end)) {
    title.textContent = t('Add an end date to the countdown');
    row.hidden = true;
    return;
  }

  let timer;
  const tick = () => {
    if (!block.isConnected) { clearInterval(timer); return; }
    const left = end - Date.now();
    if (left <= 0) {
      title.textContent = ended;
      row.hidden = true;
      clearInterval(timer);
      return;
    }
    splitTime(left).forEach((part, i) => { values[i].textContent = String(part).padStart(2, '0'); });
  };
  tick();
  timer = setInterval(tick, 1000);
}
