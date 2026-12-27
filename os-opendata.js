// Wales 3D v0.42.0 — OS OpenData (Portolan mirror) current-day base map.
// Lazy: nothing here loads until the owner selects the OS map in the existing
// levels/maps selector, so default tour performance and the Cloudflare Worker
// quota are untouched. Tiles are range-read by the browser directly from
// Source Cooperative (CORS *), never through bucklerfamily.estate.
// Data: OS Open Zoomstack 2026-12 via Portolan mirror, OGL v3.0.
// Sources: https://source.coop/portolan-mirrors/os-opendata
//          https://github.com/portolan-mirrors/os-opendata
const PMTILES_URL = 'https://data.source.coop/portolan-mirrors/os-opendata/open-zoomstack/open-zoomstack.pmtiles';
const STYLE_URL = 'https://data.source.coop/portolan-mirrors/os-opendata/open-zoomstack/styles/basemap.json';
const ATTRIBUTION = 'Contains OS data © Crown copyright and database right 2026. OS OpenData via Portolan mirror, OGL v3.0.';
const CEDWYN = [-3.215, 51.446];

let overlay = null, map = null, loading = null;

function loadScript(src) {
  return new Promise((ok, no) => {
    const s = document.createElement('script'); s.src = src;
    s.onload = ok; s.onerror = () => no(new Error('failed to load ' + src));
    document.head.append(s);
  });
}
function loadCss(href) {
  if (document.querySelector(`link[href="${href}"]`)) return;
  const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href;
  document.head.append(l);
}

async function ensureMap(root) {
  if (map) return map;
  if (loading) return loading;
  loading = (async () => {
    loadCss('https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css');
    await loadScript('https://unpkg.com/pmtiles@3.2.0/dist/pmtiles.js');
    await loadScript('https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js');
    const protocol = new window.pmtiles.Protocol();
    window.maplibregl.addProtocol('pmtiles', protocol.tile);
    const style = await (await fetch(STYLE_URL)).json();
    // The published style points at a relative PMTiles path; pin the absolute
    // mirror URL and the OGL attribution MapLibre shows in its control.
    style.sources['open-zoomstack'].url = 'pmtiles://' + PMTILES_URL;
    style.sources['open-zoomstack'].attribution = ATTRIBUTION;
    map = new window.maplibregl.Map({
      container: overlay.querySelector('.w3dosmap'),
      style, center: CEDWYN, zoom: 14, pitch: 55, bearing: -18,
      maxZoom: 17, attributionControl: { compact: false },
    });
    map.addControl(new window.maplibregl.NavigationControl({ visualizePitch: true }), 'top-right');
    new window.maplibregl.Marker({ color: '#b3001b' }).setLngLat(CEDWYN)
      .setPopup(new window.maplibregl.Popup().setText('Great House Farm / Tŷ Mawr, Llandough'))
      .addTo(map);
    map.on('load', () => { overlay.dataset.osLoaded = '1'; });
    map.on('error', e => { overlay.querySelector('.w3doslabel').textContent =
      'OS OpenData tiles could not load (' + (e?.error?.message || 'network') + '). Historic map layers are unaffected; choose a level to return.'; });
    window.__w3dOS = { map, pmtiles: PMTILES_URL, attribution: ATTRIBUTION, show, hide };
    return map;
  })();
  return loading;
}

function ensureOverlay(root) {
  if (overlay) return overlay;
  const style = document.createElement('style');
  style.textContent = `#w3dos{position:absolute;inset:0;z-index:41;background:#eef2ea;display:none}
  #w3dos.on{display:block} #w3dos .w3dosmap{position:absolute;inset:0}
  #w3dos .w3doslabel{position:absolute;left:12px;bottom:calc(env(safe-area-inset-bottom) + 34px);z-index:2;
    color:#17301f;background:rgba(255,255,255,.92);border:1px solid #9db8a4;border-radius:10px;
    padding:8px 10px;font:600 13px system-ui,sans-serif;max-width:82vw}`;
  document.head.append(style);
  overlay = document.createElement('div'); overlay.id = 'w3dos';
  overlay.innerHTML = '<div class="w3dosmap" aria-label="OS OpenData current-day map of Llandough and Leckwith"></div>' +
    '<div class="w3doslabel">OS Open Zoomstack 2026-12 · current-day base map · drag, scroll/pinch, right-drag to tilt. ' +
    ATTRIBUTION + ' Choose a level or Llandough detail to return to the historic layers.</div>';
  root.append(overlay);
  return overlay;
}

async function show() {
  const root = document.getElementById('w3d'); if (!root) return;
  ensureOverlay(root).classList.add('on');
  try { const m = await ensureMap(root); m.resize(); }
  catch (e) {
    overlay.querySelector('.w3doslabel').textContent =
      'OS OpenData map could not load (' + e.message + '). Historic map layers are unaffected; choose a level to return.';
  }
}
function hide() { if (overlay) overlay.classList.remove('on'); }

window.__w3dOS = { show, hide, pmtiles: PMTILES_URL, attribution: ATTRIBUTION };
export { show, hide };
