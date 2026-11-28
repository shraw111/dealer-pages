import { lang, market } from './i18n.js';

/** Shared, cached access to the vehicle catalogue and the published campaign list. */
const cache = {};
async function getJSON(path) {
  if (!cache[path]) {
    cache[path] = fetch(path).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  }
  return cache[path];
}

/** The catalogue for this page's market: its models and dealers only. */
export async function getCatalog() {
  const all = await getJSON('/data/vehicles.json');
  if (!all) return null;
  const m = market();
  const mine = (x) => (x.market || 'uk') === m;
  return { ...all, models: all.models.filter(mine), dealers: all.dealers.filter(mine) };
}

/** Live campaigns: published, not ended. */
export async function getCampaigns() {
  const sheet = await getJSON('/campaigns.json');
  const now = Date.now();
  const m = market();
  return (sheet?.data ?? [])
    .filter((c) => !c.endsAt || Date.parse(c.endsAt) > now)
    .filter((c) => (c.market || 'uk') === m);
}

export const formatDate = (iso) => (lang() === 'ja'
  ? new Date(iso).toLocaleDateString('ja-JP', { month: 'long', day: 'numeric', weekday: 'short' })
  : new Date(iso).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }));
export const money = (n) => (market() === 'jp'
  ? `${Number(n).toLocaleString('ja-JP')}円`
  : `£${Number(n).toLocaleString('en-GB')}`);

/** Distance in km between two points (haversine). */
export function distanceKm(a, b) {
  const r = (x) => (x * Math.PI) / 180;
  const dLat = r(b.lat - a.lat);
  const dLon = r(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2
    + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

/** The visitor's chosen dealership: from the address, else remembered on this device. */
export function preferredDealer() {
  const fromUrl = new URLSearchParams(window.location.search).get('dealer');
  if (fromUrl) return fromUrl;
  try { return localStorage.getItem('nearestDealer') || ''; } catch { return ''; }
}
export function rememberDealer(id) {
  try { localStorage.setItem('nearestDealer', id); } catch { /* private mode */ }
}

/** Campaign tracking carried from the address: campaign and utm_* values. */
export function tracking() {
  const q = new URLSearchParams(window.location.search);
  const out = {};
  ['campaign', 'utm_source', 'utm_medium', 'utm_campaign'].forEach((k) => { if (q.get(k)) out[k] = q.get(k); });
  return out;
}

/** Sends an enquiry to the configured endpoint. Returns true only once it has arrived. */
export async function sendEnquiry(to, data) {
  const ok = to && (to.startsWith('https://') || /^http:\/\/localhost(:\d+)?\//.test(to));
  if (!ok) return 'not-connected';
  const res = await fetch(to, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) });
  return res.ok ? 'sent' : 'failed';
}
