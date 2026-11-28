/** Shared, cached access to the vehicle catalogue and the published campaign list. */
const cache = {};
async function getJSON(path) {
  if (!cache[path]) {
    cache[path] = fetch(path).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  }
  return cache[path];
}

export const getCatalog = () => getJSON('/data/vehicles.json');

/** Live campaigns: published, not ended. */
export async function getCampaigns() {
  const sheet = await getJSON('/campaigns.json');
  const now = Date.now();
  return (sheet?.data ?? []).filter((c) => !c.endsAt || Date.parse(c.endsAt) > now);
}

export const formatDate = (iso) => new Date(iso).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
