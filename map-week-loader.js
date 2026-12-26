// Flywheel loader for century-repo / decade-branch / year-folder / ISO-week map-week.xml.
// Runs alongside weekly-tour-data.js; a missing manifest is ignored so the weekly-content pilot stays intact.
const MANIFEST = document.querySelector('meta[name=wales-map-week-index]')?.content || './map-weeks/manifest.json';

function centuryRepo(year) {
  const start = Math.floor(Number(year) / 100) * 100;
  return `wales-maps-${String(start).padStart(4, '0')}-${String(start + 99).padStart(4, '0')}`;
}
function decadeBranch(year) {
  const dec = Math.floor(Number(year) / 10) * 10;
  return `decade-${String(dec).padStart(4, '0')}`;
}
function slotPath({ year, week }) {
  const y = String(year).padStart(4, '0');
  if (week == null) return `${y}/map-week.xml`;
  return `${y}/W${String(week).padStart(2, '0')}/map-week.xml`;
}
export function flywheelSlot(year, week) {
  return { repo: centuryRepo(year), branch: decadeBranch(year), path: slotPath({ year, week }) };
}

function parseMapWeek(xmlText) {
  const doc = new DOMParser().parseFromString(xmlText, 'application/xml');
  if (doc.querySelector('parsererror')) throw new Error('Invalid map-week.xml');
  const root = doc.documentElement;
  return {
    schema: root.getAttribute('schema') || 'wales-map-week/1',
    year: root.getAttribute('year'),
    week: root.getAttribute('week'),
    maps: [...root.querySelectorAll('map')].map(n => ({
      id: n.getAttribute('id'),
      title: n.getAttribute('title') || n.textContent.trim(),
      status: n.getAttribute('status') || 'listed',
    })),
  };
}

async function loadManifest() {
  const res = await fetch(MANIFEST, { credentials: 'omit', redirect: 'error' });
  if (!res.ok) return null;
  const mf = await res.json();
  if (mf?.schema !== 'wales-map-week-index/1' || !Array.isArray(mf.slots)) throw new Error('Invalid map-week manifest');
  return mf;
}

async function loadSlot(slot) {
  const local = `./map-weeks/${slot.repo}/${slot.branch}/${slot.path}`;
  const res = await fetch(local, { credentials: 'omit', redirect: 'error' });
  if (!res.ok) return { ...slot, status: 'awaiting', maps: [] };
  return { ...slot, status: 'loaded', ...(parseMapWeek(await res.text())) };
}

async function boot() {
  try {
    const mf = await loadManifest();
    if (!mf) { window.__w3dMapWeeks = { schema: 'wales-map-week-index/1', slots: [], fallback: 'weekly-content' }; return; }
    const loaded = [];
    for (const slot of mf.slots) loaded.push(await loadSlot(slot));
    window.__w3dMapWeeks = { schema: mf.schema, slots: loaded, fallback: 'weekly-content' };
  } catch (err) {
    console.warn('map-week flywheel:', err);
    window.__w3dMapWeeks = { schema: 'wales-map-week-index/1', slots: [], fallback: 'weekly-content', error: String(err.message || err) };
  }
}
boot();
