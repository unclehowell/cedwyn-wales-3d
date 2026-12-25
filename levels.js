// Wales 3D v0.35.1 — Levels / maps dropdown (owner 25 Dec 2026).
// Level 1 = latest map, terrain and buildings; each higher level is the next
// earliest era, grouping major parcel redraws, demolition and development.
// Selecting a level seeks the tour to that era's first stop, so terrain,
// buildings and parcels follow the era (later buildings hidden earlier).
// The same dropdown holds the separate UK map: whole UK as Uber H3-style hex
// wireframe, unpopulated except Llandough/Leckwith (Cedwyn estate) highlighted.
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
const levelForYear = y => LEVELS.find(l => y >= l.from) || LEVELS[LEVELS.length - 1];

// Simplified UK coastline (lon,lat), Great Britain + Northern Ireland.
const GB = [[-5.7,50.1],[-4.2,50.3],[-3.5,50.7],[-1.8,50.7],[-0.9,50.8],[0.9,50.8],[1.4,51.2],[1.3,51.4],[0.5,51.5],[1.0,51.8],[1.7,52.6],[1.3,52.9],[0.5,52.9],[-0.2,53.6],[-0.1,54.5],[-1.3,54.9],[-1.6,55.8],[-2.0,55.8],[-2.2,56.0],[-2.6,56.5],[-2.0,57.6],[-3.0,58.5],[-4.0,58.6],[-5.1,58.6],[-5.7,58.2],[-6.2,57.5],[-5.8,56.8],[-5.6,56.2],[-4.8,55.3],[-4.7,54.9],[-3.5,54.9],[-3.0,54.4],[-3.1,53.4],[-3.8,53.3],[-4.6,53.4],[-4.6,52.9],[-4.1,52.8],[-4.2,52.4],[-5.3,51.9],[-5.1,51.7],[-4.0,51.6],[-3.2,51.4],[-2.7,51.4],[-2.9,51.2],[-3.5,51.2],[-4.2,50.7],[-5.0,50.3],[-5.7,50.1]];
const NI = [[-8.2,55.2],[-7.3,55.2],[-6.2,55.2],[-5.6,54.9],[-5.5,54.4],[-6.0,54.1],[-6.8,54.0],[-7.3,54.0],[-8.2,54.4],[-8.2,55.2]];
const CEDWYN = [-3.215, 51.446]; // Llandough / Leckwith

function waitTl(cb, tries = 0) {
  if (window.__tl && window.__tl.events?.length) return cb(window.__tl);
  if (tries < 120) setTimeout(() => waitTl(cb, tries + 1), 250);
}
waitTl(tl => {
  const root = document.getElementById('w3d'); if (!root) return;
  const style = document.createElement('style');
  style.textContent = `
  #w3dlevelsWrap{position:absolute;top:calc(env(safe-area-inset-top) + 62px);left:9px;z-index:48}
  #w3dlevelsBtn{width:46px;height:46px;border-radius:50%;border:1px solid #ffffff55;background:#131923e8;color:#fff;cursor:pointer;box-shadow:0 3px 16px #0006;display:grid;place-items:center;padding:0}
  #w3dlevelsBtn svg{width:24px;height:24px;fill:currentColor}
  #w3dlevels{position:absolute;top:52px;left:0;max-width:min(340px,82vw);min-height:44px;
    background:#131923f2;color:#fff;border:1px solid #ffffff55;border-radius:10px;padding:6px 8px;font:600 13px system-ui,sans-serif;box-shadow:0 3px 16px #0006}
  #w3duk{position:absolute;inset:0;z-index:40;background:#0b1118;display:none}
  #w3duk.on{display:block} #w3duk canvas{width:100%;height:100%;display:block}
  #w3duk .uklabel{position:absolute;left:12px;bottom:calc(env(safe-area-inset-bottom) + 12px);color:#dfe9f7;
    background:rgba(10,16,26,.85);border:1px solid #3a4a61;border-radius:10px;padding:8px 10px;font:600 13px system-ui,sans-serif;max-width:82vw}`;
  document.head.append(style);

  const wrap = document.createElement('div'); wrap.id='w3dlevelsWrap';
  const gearBtn = document.createElement('button'); gearBtn.id='w3dlevelsBtn'; gearBtn.type='button';
  gearBtn.setAttribute('aria-label','Level / map'); gearBtn.title='Level / map';
  gearBtn.setAttribute('aria-haspopup','listbox'); gearBtn.setAttribute('aria-expanded','false');
  gearBtn.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.4 13a7.5 7.5 0 0 0 0-2l2-1.6-2-3.4-2.4 1a7.6 7.6 0 0 0-1.7-1L14.9 3h-4l-.4 3a7.6 7.6 0 0 0-1.7 1l-2.4-1-2 3.4L6.6 11a7.5 7.5 0 0 0 0 2l-2 1.6 2 3.4 2.4-1a7.6 7.6 0 0 0 1.7 1l.4 3h4l.4-3a7.6 7.6 0 0 0 1.7-1l2.4 1 2-3.4zM12 15.5A3.5 3.5 0 1 1 12 8.5a3.5 3.5 0 0 1 0 7z"/></svg>';
  const sel = document.createElement('select'); sel.hidden=true;
  sel.id = 'w3dlevels'; sel.setAttribute('aria-label', 'Tour level or map');
  gearBtn.addEventListener('click',()=>{ sel.hidden=!sel.hidden; gearBtn.setAttribute('aria-expanded',String(!sel.hidden)); if(!sel.hidden) sel.focus(); });
  document.addEventListener('pointerdown',e=>{ if(!wrap.contains(e.target)){ sel.hidden=true; gearBtn.setAttribute('aria-expanded','false'); } });
  const gMap = document.createElement('optgroup'); gMap.label = 'Maps';
  gMap.innerHTML = '<option value="detail">Map · Llandough / Leckwith detail</option><option value="uk">Map · UK Uber H3 wireframe</option>';
  const gLvl = document.createElement('optgroup'); gLvl.label = 'Levels (latest → earliest)';
  LEVELS.forEach(l => { const o = document.createElement('option'); o.value = 'level:' + l.n; o.textContent = l.label; gLvl.append(o); });
  sel.append(gMap, gLvl); wrap.append(gearBtn, sel); root.append(wrap);

  const uk = document.createElement('div'); uk.id = 'w3duk';
  uk.innerHTML = '<canvas aria-label="UK Uber H3 wireframe map, Cedwyn estate highlighted"></canvas><div class="uklabel">UK · Uber H3 wireframe — only Llandough / Leckwith (Cedwyn estate) highlighted, with landscape. Choose a level or Llandough detail to return.</div>';
  root.append(uk);
  const cv = uk.querySelector('canvas');

  function drawUK() {
    const r = root.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = r.width * dpr; cv.height = r.height * dpr;
    const g = cv.getContext('2d'); g.scale(dpr, dpr);
    g.fillStyle = '#0b1118'; g.fillRect(0, 0, r.width, r.height);
    // lon -8.6..2.0, lat 49.9..58.8, aspect-corrected
    const sx = r.width / 10.6, sy = r.height / 8.9, s = Math.min(sx, sy * 1.55);
    const ox = (r.width - 10.6 * s) / 2, oy = (r.height - 8.9 * s / 1.55) / 2;
    const X = lon => ox + (lon + 8.6) * s, Y = lat => oy + (58.8 - lat) * s / 1.55;
    const polys = [GB, NI].map(p => p.map(([lo, la]) => [X(lo), Y(la)]));
    const inPoly = (x, y, p) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [xi, yi] = p[i], [xj, yj] = p[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
    const R = Math.max(7, Math.min(15, r.width / 46)), w = Math.sqrt(3) * R;
    g.lineWidth = 1;
    for (let row = 0, y = oy; y < r.height; y += 1.5 * R, row++) {
      for (let x = ox + (row % 2 ? w / 2 : 0); x < r.width; x += w) {
        if (!polys.some(p => inPoly(x, y, p))) continue;
        g.beginPath();
        for (let k = 0; k < 6; k++) { const a = Math.PI / 3 * k + Math.PI / 6, px = x + R * Math.cos(a), py = y + R * Math.sin(a); k ? g.lineTo(px, py) : g.moveTo(px, py); }
        g.closePath(); g.strokeStyle = 'rgba(140,175,220,.45)'; g.stroke();
      }
    }
    // Cedwyn estate highlighted with landscape
    const cx = X(CEDWYN[0]), cy = Y(CEDWYN[1]);
    const grad = g.createRadialGradient(cx, cy, 2, cx, cy, R * 3.2);
    grad.addColorStop(0, 'rgba(120,220,140,.95)'); grad.addColorStop(.55, 'rgba(70,160,90,.75)'); grad.addColorStop(1, 'rgba(70,160,90,0)');
    g.fillStyle = grad; g.beginPath(); g.arc(cx, cy, R * 3.2, 0, 7); g.fill();
    g.strokeStyle = '#ffe9a8'; g.lineWidth = 2; g.beginPath();
    for (let k = 0; k < 6; k++) { const a = Math.PI / 3 * k + Math.PI / 6, px = cx + R * 1.15 * Math.cos(a), py = cy + R * 1.15 * Math.sin(a); k ? g.lineTo(px, py) : g.moveTo(px, py); }
    g.closePath(); g.stroke();
    g.fillStyle = '#fff'; g.font = '700 13px system-ui,sans-serif';
    g.fillText('Llandough / Leckwith', cx + R * 1.6, cy - 4);
    g.font = '600 12px system-ui,sans-serif'; g.fillText('Cedwyn estate', cx + R * 1.6, cy + 13);
  }

  let userSet = false;
  sel.addEventListener('change', () => {
    userSet = true; sel.hidden=true; gearBtn.setAttribute('aria-expanded','false');
    if (sel.value === 'uk') { uk.classList.add('on'); drawUK(); return; }
    uk.classList.remove('on');
    if (sel.value.startsWith('level:')) {
      const l = LEVELS.find(x => x.n === Number(sel.value.slice(6)));
      const ev = tl.events;
      const i = l.last ? ev.length - 1 : Math.max(0, ev.findIndex(e => e.t >= l.from));
      tl.seekEvent(i);
    }
  });
  addEventListener('resize', () => { if (uk.classList.contains('on')) drawUK(); });
  // Keep dropdown showing the level the tour is currently in (unless UK map open).
  setInterval(() => {
    if (uk.classList.contains('on') || document.activeElement === sel) return;
    const y = tl.currentYear; if (y == null) return;
    const v = 'level:' + levelForYear(y).n;
    if (sel.value !== v) sel.value = v;
  }, 800);
  window.__w3dLevels = { levels: LEVELS, select: sel, showUK: () => { sel.value = 'uk'; sel.dispatchEvent(new Event('change')); } };
});
