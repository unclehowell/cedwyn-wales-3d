// Wales 3D v0.43.0 — Levels / maps dropdown (owner 25 Dec 2026).
// v0.39.0 (owner 26 Dec): no settings gear on the loading screen. Hide it
// until the loader reports done (or the engine reports unavailable, so the
// error screen is not left gearless); it appears once the world is ready.
(function hideGearWhileLoading() {
  const style = document.createElement('style');
  style.textContent = `#w3d:not([data-engine="unavailable"]):has(#w3dload:not(.done)) #w3dsettingsbtn{display:none!important}
  #w3d.w3d-loading #w3dsettingsbtn{display:none!important}`;
  document.head.append(style);
  const sync = () => {
    const root = document.getElementById('w3d'), load = document.getElementById('w3dload');
    if (!root) return false;
    const loading = !!load && !load.classList.contains('done') && root.dataset.engine !== 'unavailable';
    root.classList.toggle('w3d-loading', loading);
    return !loading;
  };
  if (!sync()) {
    const iv = setInterval(() => { if (sync()) clearInterval(iv); }, 250);
    setTimeout(() => clearInterval(iv), 120000);
    new MutationObserver(sync).observe(document.documentElement,
      { subtree: true, attributes: true, attributeFilter: ['class', 'data-engine'] });
  }
})();
// Level 1 = latest map, terrain and buildings; each higher level is the next
// earliest era, grouping major parcel redraws, demolition and development.
// Selecting a level seeks the tour to that era's first stop, so terrain,
// buildings and parcels follow the era (later buildings hidden earlier).
// The UK overview draws genuine Uber H3 cells (h3-js), not a screen-pixel hex pattern.
const LEVELS = [
  { n: 1, label: 'Level 1 · Latest map & buildings (today)', from: 2026, last: true },
  { n: 2, label: 'Level 2 · Post-demolition development (1989– )', from: 1989 },
  { n: 3, label: 'Level 3 · Eviction & demolition (1988)', from: 1988 },
  { n: 4, label: 'Level 4 · BP / Ideal development (1974–1987)', from: 1974 },
  { n: 5, label: 'Level 5 · Post-war farm (1950–1973)', from: 1950 },
  { n: 6, label: 'Level 6 · Wartime & letting (1939–1949)', from: 1939 },
  { n: 7, label: 'Level 7 · Last rent payment era (1928–1938)', from: 1928 },
  { n: 8, label: 'Level 8 · 1877 severance (1877–1927)', from: 1877 },
  { n: 9, label: 'Level 9 · Tithe parcels (1800–1876)', from: 1800 },
  { n: 10, label: 'Level 10 · 1700s leases & surveys', from: 1700 },
  { n: 11, label: 'Level 11 · 1667 origin', from: 1667 },
  { n: 12, label: 'Level 12 · Before 1667 (earliest landscape)', from: -Infinity },
];
const UK_H3_RES = 4; // initial resolution; camera zoom changes it (3-9)
const UK_H3_MAX_CELLS = 900; // bounded count: resolution drops until under this
const levelForYear = y => LEVELS.find(l => y >= l.from) || LEVELS[LEVELS.length - 1];

// Simplified UK coastline (lon,lat), Great Britain + Northern Ireland.
const GB = [[-5.7,50.1],[-4.2,50.3],[-3.5,50.7],[-1.8,50.7],[-0.9,50.8],[0.9,50.8],[1.4,51.2],[1.3,51.4],[0.5,51.5],[1.0,51.8],[1.7,52.6],[1.3,52.9],[0.5,52.9],[-0.2,53.6],[-0.1,54.5],[-1.3,54.9],[-1.6,55.8],[-2.0,55.8],[-2.2,56.0],[-2.6,56.5],[-2.0,57.6],[-3.0,58.5],[-4.0,58.6],[-5.1,58.6],[-5.7,58.2],[-6.2,57.5],[-5.8,56.8],[-5.6,56.2],[-4.8,55.3],[-4.7,54.9],[-3.5,54.9],[-3.0,54.4],[-3.1,53.4],[-3.8,53.3],[-4.6,53.4],[-4.6,52.9],[-4.1,52.8],[-4.2,52.4],[-5.3,51.9],[-5.1,51.7],[-4.0,51.6],[-3.2,51.4],[-2.7,51.4],[-2.9,51.2],[-3.5,51.2],[-4.2,50.7],[-5.0,50.3],[-5.7,50.1]];
const NI = [[-8.2,55.2],[-7.3,55.2],[-6.2,55.2],[-5.6,54.9],[-5.5,54.4],[-6.0,54.1],[-6.8,54.0],[-7.3,54.0],[-8.2,54.4],[-8.2,55.2]];
const CEDWYN = [-3.215, 51.446]; // Llandough / Leckwith
const toLatLng = ring => ring.map(([lon, lat]) => [lat, lon]);

function loadH3() {
  if (window.h3 && window.h3.polygonToCells) return Promise.resolve(window.h3);
  return new Promise((ok, no) => {
    const s = document.createElement('script');
    s.src = new URL('vendor/h3-js.umd.js?v=4.1.0', import.meta.url).href;
    s.onload = () => (window.h3 && window.h3.polygonToCells) ? ok(window.h3) : no(new Error('h3-js did not load'));
    s.onerror = () => no(new Error('h3-js did not load'));
    document.head.appendChild(s);
  });
}

function waitTl(cb, tries = 0) {
  if (window.__tl && window.__tl.events?.length) return cb(window.__tl);
  if (tries < 120) setTimeout(() => waitTl(cb, tries + 1), 250);
}
waitTl(tl => {
  const root = document.getElementById('w3d'); if (!root) return;
  const style = document.createElement('style');
  style.textContent = `
  #w3dlevelsWrap{display:none}
  #w3dlevels{width:100%;min-height:44px;background:#3c4043;color:#fff;border:1px solid #5f6368;border-radius:8px;padding:6px 8px;font:600 13px system-ui,sans-serif}
  #w3duk{position:absolute;inset:0;z-index:40;background:#0b1118;display:none}
  #w3duk.on{display:block} #w3duk canvas{width:100%;height:100%;display:block}
  #w3duk .uklabel{position:absolute;left:12px;bottom:calc(env(safe-area-inset-bottom) + 12px);color:#dfe9f7;
    background:rgba(10,16,26,.85);border:1px solid #3a4a61;border-radius:10px;padding:8px 10px;font:600 13px system-ui,sans-serif;max-width:82vw}`;
  document.head.append(style);

  const wrap = document.createElement('div'); wrap.id='w3dlevelsWrap';
  const sel = document.createElement('select');
  sel.id = 'w3dlevels'; sel.setAttribute('aria-label', 'Tour level or map');
  const gMap = document.createElement('optgroup'); gMap.label = 'Maps';
  gMap.innerHTML = '<option value="detail">Map · Llandough / Leckwith detail</option><option value="uk">Map · UK Uber H3 cells (camera)</option><option value="os">Map · OS OpenData today (PMTiles)</option><option value="lidar:dtm">LiDAR · DTM terrain (DataMapWales)</option><option value="lidar:dsm">LiDAR · DSM surface (DataMapWales)</option><option value="lidar:hillshade">LiDAR · Hillshade (DataMapWales)</option>';
  const gLvl = document.createElement('optgroup'); gLvl.label = 'Levels (latest → earliest)';
  LEVELS.forEach(l => { const o = document.createElement('option'); o.value = 'level:' + l.n; o.textContent = l.label; gLvl.append(o); });
  sel.append(gMap, gLvl);
  const host = document.getElementById('w3dLevelsHost');
  if (host) host.append(sel); else wrap.append(sel);
  root.append(wrap);

  const uk = document.createElement('div'); uk.id = 'w3duk';
  uk.innerHTML = '<canvas aria-label="UK Uber H3 cells, drag to move, scroll or pinch to zoom, Cedwyn estate highlighted"></canvas><div class="uklabel"></div>';
  root.append(uk);
  const cv = uk.querySelector('canvas');

  // Camera-following computed H3: centre + pixels-per-degree scale.
  // Resolution follows zoom; cells are real h3-js indexes for the viewport,
  // bounded by UK_H3_MAX_CELLS (resolution drops until the count fits).
  const cam = { lon: -3.4, lat: 54.4, scale: null }; // scale set on first draw to fit UK
  const resForScale = sc => sc < 55 ? 3 : sc < 110 ? 4 : sc < 220 ? 5 : sc < 440 ? 6 : sc < 900 ? 7 : sc < 1800 ? 8 : 9;
  let drawSeq = 0;
  async function drawUK() {
    const seq = ++drawSeq;
    const r = root.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = r.width * dpr; cv.height = r.height * dpr;
    const g = cv.getContext('2d'); g.scale(dpr, dpr);
    g.fillStyle = '#0b1118'; g.fillRect(0, 0, r.width, r.height);
    if (!cam.scale) cam.scale = Math.min(r.width / 10.6, r.height / 8.9 * 1.55);
    const s = cam.scale, kx = s, ky = s / 1.55;
    const X = lon => r.width / 2 + (lon - cam.lon) * kx, Y = lat => r.height / 2 - (lat - cam.lat) * ky;
    let h3lib;
    try { h3lib = await loadH3(); } catch (e) {
      g.fillStyle = '#f2c14e'; g.font = '600 14px system-ui,sans-serif';
      g.fillText('Uber H3 library could not load; UK cells are unavailable.', 16, 32);
      return;
    }
    if (seq !== drawSeq) return; // a newer camera move superseded this draw
    // Viewport polygon (lat,lng), padded; intersect with land by testing cell centres in GB/NI at low res only via polygonToCells on land clipped to viewport bbox.
    const lon0 = cam.lon - r.width / 2 / kx - .5, lon1 = cam.lon + r.width / 2 / kx + .5;
    const lat0 = cam.lat - r.height / 2 / ky - .5, lat1 = cam.lat + r.height / 2 / ky + .5;
    const clip = ring => ring.filter(([lon, lat]) => lon >= lon0 - 2 && lon <= lon1 + 2 && lat >= lat0 - 2 && lat <= lat1 + 2);
    let res = resForScale(s), cells = [];
    for (; res >= 2; res--) {
      const seen = new Set(); cells = [];
      for (const ring of [GB, NI]) {
        const part = clip(ring); if (part.length < 3) continue;
        for (const c of h3lib.polygonToCells(toLatLng(part), res)) {
          if (seen.has(c)) continue; seen.add(c);
          const [clat, clon] = h3lib.cellToLatLng(c);
          if (clon >= lon0 && clon <= lon1 && clat >= lat0 && clat <= lat1) cells.push(c);
        }
      }
      // Zoomed in past the simplified coastline: fall back to viewport cells so grid still follows camera.
      if (!cells.length) cells = h3lib.polygonToCells([[lat0, lon0], [lat0, lon1], [lat1, lon1], [lat1, lon0]], res);
      if (cells.length <= UK_H3_MAX_CELLS) break;
    }
    const home = h3lib.latLngToCell(CEDWYN[1], CEDWYN[0], res);
    g.lineWidth = 1;
    for (const cell of cells) {
      const ring = h3lib.cellToBoundary(cell);
      g.beginPath();
      ring.forEach(([lat, lon], i) => { const px = X(lon), py = Y(lat); i ? g.lineTo(px, py) : g.moveTo(px, py); });
      g.closePath();
      if (cell === home) { g.fillStyle = 'rgba(70,160,90,.55)'; g.fill(); }
      g.strokeStyle = cell === home ? '#ffe9a8' : 'rgba(140,175,220,.55)';
      g.stroke();
    }
    if (CEDWYN[0] >= lon0 && CEDWYN[0] <= lon1 && CEDWYN[1] >= lat0 && CEDWYN[1] <= lat1) {
      const cx = X(CEDWYN[0]), cy = Y(CEDWYN[1]);
      g.fillStyle = '#fff'; g.font = '700 13px system-ui,sans-serif';
      g.fillText('Llandough / Leckwith', cx + 18, cy - 4);
      g.font = '600 12px system-ui,sans-serif'; g.fillText('Cedwyn estate · H3 res ' + res, cx + 18, cy + 13);
    }
    uk.querySelector('.uklabel').textContent =
      'UK · computed Uber H3 cells, resolution ' + res + ' · ' + cells.length + ' cells · drag to move, scroll/pinch to zoom. ' +
      'Cedwyn home cell ' + home + '. Choose a level or Llandough detail to return.';
    uk.dataset.h3res = String(res);
    uk.dataset.h3count = String(cells.length);
    uk.dataset.h3home = home;
    window.__w3dH3 = { res, count: cells.length, home, centre: [cam.lat, cam.lon], scale: s,
      cellAt: (lat, lon, r2 = res) => h3lib.latLngToCell(lat, lon, r2),
      boundary: c => h3lib.cellToBoundary(c), camera: cam, redraw: drawUK };
  }
  // Camera controls: drag pan, wheel zoom, pinch zoom. Playback is untouched.
  let drag = null; const pointers = new Map();
  cv.style.touchAction = 'none';
  cv.addEventListener('pointerdown', e => { pointers.set(e.pointerId, [e.clientX, e.clientY]); drag = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => {
    if (!pointers.has(e.pointerId)) return;
    const prev = [...pointers.values()];
    pointers.set(e.pointerId, [e.clientX, e.clientY]);
    if (pointers.size === 2 && prev.length === 2) {
      const now = [...pointers.values()];
      const d0 = Math.hypot(prev[0][0] - prev[1][0], prev[0][1] - prev[1][1]);
      const d1 = Math.hypot(now[0][0] - now[1][0], now[0][1] - now[1][1]);
      if (d0) cam.scale = Math.max(25, Math.min(6000, (cam.scale || 60) * d1 / d0));
    } else if (drag && cam.scale) {
      cam.lon -= (e.clientX - drag[0]) / cam.scale;
      cam.lat += (e.clientY - drag[1]) / (cam.scale / 1.55);
    }
    drag = [e.clientX, e.clientY]; drawUK();
  });
  const endP = e => { pointers.delete(e.pointerId); drag = null; };
  cv.addEventListener('pointerup', endP); cv.addEventListener('pointercancel', endP);
  cv.addEventListener('wheel', e => { e.preventDefault(); cam.scale = Math.max(25, Math.min(6000, (cam.scale || 60) * (e.deltaY < 0 ? 1.18 : 1 / 1.18))); drawUK(); }, { passive: false });

  sel.addEventListener('change', () => {
    if (sel.value === 'uk') { window.__w3dOS?.hide(); window.__w3dLiDAR?.hide(); uk.classList.add('on'); drawUK(); return; }
    uk.classList.remove('on');
    if (sel.value === 'os') { window.__w3dLiDAR?.hide(); window.__w3dOS?.show(); return; }
    window.__w3dOS?.hide();
    if (sel.value.startsWith('lidar:')) { window.__w3dLiDAR?.show(sel.value.slice(6)); return; }
    window.__w3dLiDAR?.hide();
    if (sel.value.startsWith('level:')) {
      const l = LEVELS.find(x => x.n === Number(sel.value.slice(6)));
      const ev = tl.events;
      const i = l.last ? ev.length - 1 : Math.max(0, ev.findIndex(e => e.t >= l.from));
      tl.seekEvent(i);
    }
  });
  addEventListener('resize', () => { if (uk.classList.contains('on')) drawUK(); });
  setInterval(() => {
    if (uk.classList.contains('on') || sel.value === 'os' || sel.value.startsWith('lidar:') || document.activeElement === sel) return;
    const y = tl.currentYear; if (y == null) return;
    const v = 'level:' + levelForYear(y).n;
    if (sel.value !== v) sel.value = v;
  }, 800);
  window.__w3dLevels = { levels: LEVELS, select: sel, h3res: UK_H3_RES, showUK: () => { sel.value = 'uk'; sel.dispatchEvent(new Event('change')); } };
});

// v0.43.0: exploded sandwich of per-map terrain levels, house pole, opacity
// peel to 0, contours on all levels, fit-to-content panel with close button.
import('./map-sandwich.js?v=0.68.0').catch(e => console.warn('map sandwich failed to load:', e));

// v0.62.0 (owner 27 Dec): one standard big year size in playback, interactive
// and map-preset modes, top-left, fades after 10s; description as subtitle.
// Top toggle fades after 3s untouched; description reveals
// word-by-word bottom-middle as narrated (timing estimate, current highlighted).
(function narrationChrome() {
  const style = document.createElement('style');
  style.textContent = `
  .w3d-mode-toggle{transition:opacity .6s ease}
  .w3d-mode-toggle.w3d-idle-fade{opacity:0!important;pointer-events:none!important}
  :root{--w3d-year-size:clamp(34px,7vw,64px)}
  #w3dyearflash{position:absolute;inset:calc(env(safe-area-inset-top) + 58px) auto auto 12px;z-index:48;
    font-size:var(--w3d-year-size);line-height:1;font-weight:800;color:#fff;text-shadow:0 2px 14px rgba(0,0,0,.75);
    opacity:0;transition:opacity .45s ease;pointer-events:none}
  #w3dyearflash.on{opacity:1}
  #w3dmapsubtitle{position:absolute;left:50%;transform:translateX(-50%);bottom:env(safe-area-inset-bottom,0px);z-index:60;border-radius:8px 8px 0 0;
    max-width:min(660px,92vw);padding:5px 9px;background:#0b1118ed;border-radius:5px;color:#fff;text-align:center;
    font:600 clamp(14px,1.8vw,19px)/1.32 system-ui,sans-serif;opacity:0;transition:opacity .45s ease;pointer-events:none}
  #w3dmapsubtitle.on{opacity:1}
  #w3d #tlsubtitle{text-align:center}
  #w3d #tlsubtitle .w3d-word{opacity:0;transition:opacity .18s ease}
  #w3d #tlsubtitle .w3d-word.shown{opacity:.82}
  #w3d #tlsubtitle .w3d-word.current{opacity:1;font-weight:800;text-decoration:underline;text-underline-offset:3px}`;
  document.head.append(style);
  const root = () => document.getElementById('w3d') || document.body;
  let yearEl = null, subEl = null, idleTimer = null, yearTimer = null, wordTimer = null, lastText = '', lastYear = '';
  function ensureYear() {
    if (!yearEl || !yearEl.isConnected) {
      yearEl = document.createElement('div'); yearEl.id = 'w3dyearflash'; yearEl.setAttribute('aria-hidden', 'true');
      root().append(yearEl);
    }
    return yearEl;
  }
  function flashYear(y, subtitle) {
    if (!y) return;
    const el = ensureYear(); el.textContent = y; el.classList.add('on');
    if (!subEl || !subEl.isConnected) {
      subEl = document.createElement('div'); subEl.id = 'w3dmapsubtitle'; subEl.setAttribute('aria-live', 'polite');
      root().append(subEl);
    }
    if (subtitle) { subEl.textContent = subtitle; subEl.classList.add('on'); }
    else subEl.classList.remove('on');
    clearTimeout(yearTimer);
    yearTimer = setTimeout(() => { el.classList.remove('on'); subEl?.classList.remove('on'); }, 10000);
  }
  function revealWords(summary) {
    const text = (summary.dataset.w3dText || summary.textContent || '').trim();
    if (!text || text === lastText) return;
    lastText = text;
    const words = text.split(/\s+/);
    summary.dataset.w3dText = text;
    summary.replaceChildren(...words.flatMap((w, i) => {
      const s = document.createElement('span'); s.className = 'w3d-word'; s.textContent = w;
      return i ? [document.createTextNode(' '), s] : [s];
    }));
    const spans = [...summary.querySelectorAll('.w3d-word')];
    let i = 0; clearInterval(wordTimer);
    const step = () => {
      if (i > 0) spans[i - 1].classList.remove('current');
      if (i >= spans.length) { clearInterval(wordTimer); return; }
      spans[i].classList.add('shown', 'current'); i++;
      if (i >= spans.length) setTimeout(() => spans[spans.length - 1].classList.remove('current'), 420);
    };
    step();
    // ~2.7 words/sec narration estimate; boundary events are not exposed
    // to this overlay, so timing is the fallback sync.
    wordTimer = setInterval(step, 370);
  }
  function narrationStart() {
    const y = document.getElementById('tlyear')?.textContent?.trim()
      || document.querySelector('#tlsubtitle .tl-subtitle-date')?.textContent?.trim();
    if (y && y !== '—') { flashYear(y); lastYear = y; }
    const summary = document.querySelector('#tlsubtitle .tl-subtitle-summary');
    if (summary) revealWords(summary);
  }
  function armIdle() {
    // Owner 28 Dec: playback/interactive, street view and the left year
    // buttons all disappear together when nothing is being selected.
    const els = () => document.querySelectorAll(
      '.w3d-mode-toggle, #w3dstreetbar');
    els().forEach(t => t.classList.remove('w3d-idle-fade'));
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => {
      if (document.querySelector('#w3drailslider:not([hidden])')) return;
      els().forEach(t => {
        if (!t.matches(':focus-within') && !t.matches(':hover'))
          t.classList.add('w3d-idle-fade');
      });
    }, 3000);
  }
  for (const ev of ['pointerdown', 'pointermove', 'touchstart', 'keydown', 'wheel'])
    addEventListener(ev, armIdle, { passive: true });
  armIdle();
  // Owner 28 Dec: left year buttons only in interactive mode, and only for
  // up to 5 seconds after the screen is touched.
  let railTimer = null;
  function armRail() {
    const rail = document.getElementById('w3dmaprail');
    if (!rail) return;
    if (!document.body.classList.contains('w3d-interactive')) {
      rail.classList.add('w3d-idle-fade'); return;
    }
    rail.classList.remove('w3d-idle-fade');
    clearTimeout(railTimer);
    railTimer = setTimeout(() => {
      if (document.querySelector('#w3drailslider:not([hidden])')) { armRail(); return; }
      if (!rail.matches(':focus-within') && !rail.matches(':hover'))
        rail.classList.add('w3d-idle-fade');
    }, 5000);
  }
  for (const ev of ['pointerdown', 'pointermove', 'touchstart', 'touchmove', 'keydown', 'wheel'])
    addEventListener(ev, () => setTimeout(armRail, 0), { passive: true }); // any touch/move re-arms; rail never unmounts mid-interaction
  // Any touch/move on the rail itself re-arms the 5 seconds.
  for (const ev of ['pointermove', 'touchmove', 'pointerover'])
    addEventListener(ev, e => { if (e.target?.closest?.('#w3dmaprail,#w3drailslider')) armRail(); }, { passive: true });
  new MutationObserver(armRail).observe(document.body,
    { attributes: true, attributeFilter: ['class'] });
  armRail();
  // Narration start signals: status text, voice audio playing, subtitle change.
  const seen = new WeakSet();
  function watch() {
    document.querySelectorAll('.tlnarrationstatus').forEach(el => {
      if (seen.has(el)) return; seen.add(el);
      new MutationObserver(() => { if (/playing/i.test(el.textContent)) narrationStart(); })
        .observe(el, { childList: true, characterData: true, subtree: true });
    });
    document.querySelectorAll('#tlvoiceaudio').forEach(el => {
      if (seen.has(el)) return; seen.add(el);
      el.addEventListener('playing', narrationStart);
    });
    const summary = document.querySelector('#tlsubtitle .tl-subtitle-summary');
    if (summary && !seen.has(summary)) {
      seen.add(summary);
      new MutationObserver(() => {
        const text = summary.textContent.trim();
        // Ignore our own span rewrites (same text); real change = new stop.
        if (text && text !== lastText) narrationStart();
      }).observe(summary, { childList: true, characterData: true, subtree: true });
    }
  }
  watch();
  new MutationObserver(watch).observe(document.documentElement, { childList: true, subtree: true });
  window.__w3dNarrationChrome = { flashYear, narrationStart, armIdle };
})();

// v0.42.0: OS OpenData current-day PMTiles base map, lazy-loaded on selection only.
import('./os-opendata.js?v=0.42.0').catch(e => console.warn('OS OpenData map failed to load:', e));

// v0.45.0: DataMapWales LiDAR DTM/DSM/hillshade test layers in the same selector.
import('./lidar.js?v=0.62.0').catch(e => console.warn('LiDAR layers failed to load:', e));
