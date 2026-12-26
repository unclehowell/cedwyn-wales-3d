// Single-active historical map dropdown (#56, confirmed over the multi-stack in #69).
// Only one historical overlay is draped at a time. Missing scans stay labelled as unavailable.
const MAPS = [
  { id: 'today', label: 'None · present-day surface', available: true, year: null },
  { id: '1766', label: '1766 Earl of Plymouth survey (DPL/1) · not available (no georeferenced source)', available: false, year: 1766 },
  { id: 'coe1700', label: 'Early-1700s Church of England disclosure map (EV-0316) · awaiting archival scan', available: false, year: 1700, awaiting: 'scan' },
  { id: '1800', label: 'c.1800 Tŷ Mawr Farm plan (NLW BUTE B1 131/7/6) · not available (no georeferenced source)', available: false, year: 1800 },
  { id: '1824', label: '1824 David Stewart survey plan 19', available: true, year: 1824, eventId: 'e1824' },
  { id: '1841', label: '1841 tithe', available: true, year: 1841, eventId: 'e1841' },
  { id: 'coe1890', label: '1890 Church of England indenture plan 27651 (ECE/6/3/372) · awaiting geometry', available: false, year: 1890, awaiting: 'geometry' },
  { id: '1900', label: 'c.1900 OS · not available (no georeferenced source)', available: false, year: 1900 },
  { id: '1974', label: '1974 measured survey · not available (no georeferenced source)', available: false, year: 1974 },
];

const byId = id => MAPS.find(m => m.id === id) || MAPS[0];

function mapForYear(year, eventId) {
  if (eventId === 'e1890glebe') return 'coe1890';
  if (year == null) return 'today';
  if (year >= 1841 && year < 1877) return '1841';
  if (year >= 1824 && year < 1841) return '1824';
  if (year >= 1890 && year < 1900) return 'coe1890';
  if (year >= 1700 && year < 1766) return 'coe1700';
  return 'today';
}

function ensureHost() {
  let host = document.getElementById('w3dHistoricMaps');
  if (host) return host;
  const settings = document.querySelector('#w3dsettings .w3d-settings-scroll') || document.getElementById('w3dctl');
  if (!settings) return null;
  host = document.createElement('div');
  host.id = 'w3dHistoricMaps';
  host.className = 'row w3d-map-switch';
  host.innerHTML = '<b>Historical map</b><select id="w3dMapSelect" aria-label="Historical map overlay"></select><p class="small" id="w3dMapNote">Only one historical map is draped at a time. Unavailable sources stay listed and are never invented.</p>';
  const sel = host.querySelector('select');
  MAPS.forEach(m => {
    const o = document.createElement('option');
    o.value = m.id; o.textContent = m.label; o.disabled = !m.available && m.id !== 'coe1700' && m.id !== 'coe1890';
    if (!m.available) o.dataset.awaiting = m.awaiting || 'source';
    sel.append(o);
  });
  const first = settings.querySelector('#w3dctl') || settings.firstChild;
  settings.insertBefore(host, first);
  return host;
}

function illuminate(id) {
  const host = document.getElementById('w3dHistoricMaps');
  const sel = document.getElementById('w3dMapSelect');
  if (sel && sel.value !== id) sel.value = id;
  if (host) {
    host.classList.toggle('is-active', id !== 'today');
    host.dataset.activeMap = id;
  }
  document.getElementById('w3d')?.setAttribute('data-active-map', id);
}

function applyMap(id, { fromTour = false } = {}) {
  const map = byId(id);
  illuminate(map.id);
  const note = document.getElementById('w3dMapNote');
  if (note) {
    if (map.id === 'coe1700') note.textContent = 'EV-0316 is catalogued as an early-1700s Church of England disclosure map. The archival scan is not in this repository, so no parcel geometry is drawn.';
    else if (map.id === 'coe1890') note.textContent = 'ECE/6/3/372 plan 27651 is catalogued separately from the 1824 Stewart plan. Verified parcel geometry is not yet in this repository, so the overlay stays empty rather than invented. OS parcels 160/162/163 are not treated as tithe or Cedwyn IDs.';
    else if (!map.available) note.textContent = map.label;
    else if (map.id === 'today') note.textContent = 'Present-day surface. No historical map overlay.';
    else note.textContent = map.label + ' is the active historical overlay.';
  }
  const era1841 = document.querySelector('input[name=era][value="1841"]');
  const eraToday = document.querySelector('input[name=era][value="today"]');
  if (map.id === '1841' && era1841 && !era1841.checked) { era1841.checked = true; era1841.dispatchEvent(new Event('change', { bubbles: true })); }
  if (map.id !== '1841' && eraToday && window.__w3d?.state?.era === '1841') { eraToday.checked = true; eraToday.dispatchEvent(new Event('change', { bubbles: true })); }
  if (window.__tl) window.__tl.mapLayer = map.id;
  if (!fromTour && map.eventId && window.__tl?.events) {
    const idx = window.__tl.events.findIndex(e => e.id === map.eventId);
    if (idx >= 0) window.__tl.seekEvent(idx);
  }
  window.dispatchEvent(new CustomEvent('w3d:map', { detail: { id: map.id, available: map.available } }));
}

let userLocked = false;
function sync() {
  if (userLocked) { illuminate(window.__tl?.mapLayer || document.getElementById('w3dMapSelect')?.value || 'today'); return; }
  const year = window.__tl?.currentYear;
  const id = mapForYear(year, window.__tl?.currentEventId);
  if ((window.__tl?.mapLayer || 'today') !== id) applyMap(id, { fromTour: true });
  else illuminate(id);
}

function boot() {
  const host = ensureHost();
  if (!host) { setTimeout(boot, 300); return; }
  const sel = host.querySelector('select');
  sel.addEventListener('change', () => { userLocked = true; applyMap(sel.value); });
  applyMap('today', { fromTour: true });
  setInterval(sync, 700);
  window.__w3dMaps = { maps: MAPS, select: sel, apply: applyMap, sync, get active() { return sel.value; }, unlock: () => { userLocked = false; } };
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
