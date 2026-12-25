// Wales 3D tour v0.31.0 — institution NPCs, sub-storylines, spotlight ring, street-view mode.
// Additive: uses only the public hooks window.__w3d and window.__tl. Figures and flags are symbolic.
import { DATA_GZIP_B64 } from './institution-data.js?v=0.31.0';
const $ = s => document.querySelector(s);

async function loadData() {
  try {
    const bin = atob(DATA_GZIP_B64), bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    return JSON.parse(await new Response(stream).text());
  } catch (e) {
    console.warn('institution data decode', e);
    try { const r = await fetch(new URL('data/institution-events.json', import.meta.url)); if (r.ok) return r.json(); } catch (e2) {}
    return null;
  }
}

(async function () {
  const W = await new Promise(res => window.__w3d ? res(window.__w3d) : addEventListener('w3d:ready', () => res(window.__w3d), { once: true }));
  const { THREE, scene, camera, controls, hAt, world } = W;
  const root = $('#w3d'); if (!root) return;
  const data = await loadData();
  const INST = new Map(((data && data.institutions) || []).map(a => [a[0], { id: a[0], name: a[1], full: a[2], colour: a[3], domain: a[4] }]));
  const EVENT_INST = (data && data.eventInst) || {};
  const SUBSTORY = (data && data.substory) || {};
  const STORY = (data && data.story) || {};
  const anchors = world.anchors || {};
  const ah = anchors.tymawr || [0, 0];
  const ch = anchors.church || [ah[0] + 90, ah[1] - 60];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- styles injected here so index.html stays untouched ----------
  const css = document.createElement('style');
  css.textContent = `
#w3dstreetbar{position:absolute;top:calc(env(safe-area-inset-top) + 61px);left:50%;transform:translateX(-50%);z-index:48;display:flex;flex-direction:column;gap:8px;align-items:center;width:max-content;max-width:calc(100% - 18px)}
#w3d #w3dstreetbar .w3d-mode-toggle{position:static!important;inset:auto!important;transform:none!important;min-height:44px;margin:0}
#w3dstreetbtn{display:none;align-items:center;gap:6px;color:#fff;background:#131923e8;border:1px solid #ffffff55;border-radius:999px;padding:8px 12px;font:inherit;font-size:13px;cursor:pointer;box-shadow:0 3px 16px #0006;white-space:nowrap}
body.w3d-interactive #w3dstreetbtn{display:inline-flex}
#w3dstreetbtn[aria-pressed="true"]{background:#e8eef7!important;color:#141a22!important;border-color:#fff!important;font-weight:700}
#w3djoy{position:absolute;left:16px;bottom:calc(env(safe-area-inset-bottom) + 26px);z-index:49;display:flex;flex-direction:column;align-items:center;gap:6px;touch-action:none;user-select:none;-webkit-user-select:none}
#w3djoy[hidden]{display:none!important}
#w3djoy small{color:#fff;font-size:11px;text-shadow:0 1px 4px #000;background:rgba(0,0,0,.45);padding:2px 6px;border-radius:6px}
.w3djoy-base{width:124px;height:124px;border-radius:50%;background:radial-gradient(rgba(255,255,255,.22),rgba(20,26,34,.72));border:2px solid rgba(255,255,255,.75);position:relative;touch-action:none}
.w3djoy-knob{position:absolute;left:50%;top:50%;width:52px;height:52px;margin:-26px 0 0 -26px;border-radius:50%;background:#f2f2f2;box-shadow:0 2px 10px rgba(0,0,0,.6);pointer-events:none}
body.w3d-street #w3dtop{display:none!important}
body.w3d-interactive #w3d #w3dpersoncap{top:calc(env(safe-area-inset-top) + 113px)}
body.w3d-street #w3dpersoncap{display:none!important}
#w3dhud{position:absolute;right:10px;bottom:calc(env(safe-area-inset-bottom) + 26px);z-index:49;display:flex;flex-direction:column;gap:8px;align-items:stretch;max-width:46%}
#w3dhud[hidden],#w3dnear[hidden]{display:none!important}
#w3dhud button{min-height:44px;color:#fff;background:#131923e8;border:1px solid #ffffff55;border-radius:999px;padding:6px 12px;font:600 13px system-ui,sans-serif;cursor:pointer}
#w3dhud .row{display:flex;gap:8px}#w3dhud .row button{flex:1}
#w3dnear{position:absolute;left:10px;right:10px;margin:0 auto;max-width:440px;top:calc(env(safe-area-inset-top) + 116px);z-index:48;padding:8px 11px;border-radius:9px;border-left:3px solid #ffd479;background:rgba(10,14,20,.86);color:#fff;font:600 13px/1.4 system-ui,sans-serif;pointer-events:none}
#w3dnear small{display:block;font-weight:400;opacity:.8;margin-top:3px}
#w3d #tlsubtitle #tlsubstory{display:block;margin-top:4px;font:600 clamp(11px,1.4vw,14px)/1.3 system-ui,sans-serif;color:#ffe9b0}
#w3d #tlsubtitle #tlsubstory[hidden]{display:none!important}
#w3dInstitutions ol{padding-inline-start:22px;margin:6px 0 12px}#w3dInstitutions li{margin:0 0 8px}#w3dInstitutions summary{cursor:pointer;padding:4px 0;font-weight:600}`;
  document.head.append(css);

  // expose the restored Trees row in the minimal Settings panel, and add the Historic map selector
  document.querySelectorAll('#w3dctl .row').forEach(r => { if (/LiDAR trees/i.test(r.textContent)) r.classList.remove('w3d-hide'); });
  const eraRow = [...document.querySelectorAll('#w3dctl .row')].find(r => /^Era/.test(r.textContent.trim()));
  if (eraRow && !document.querySelector('input[name=map]')) {
    const row = document.createElement('div'); row.className = 'row';
    row.innerHTML = '<b>Historic map</b>' +
      '<label><input type="radio" name="map" value="today" checked> None (today)</label>' +
      '<label><input type="radio" name="map" value="1824"> 1824 Stewart survey plan 19</label>' +
      '<label><input type="radio" name="map" value="1841"> 1841 tithe</label>' +
      '<label><input type="radio" name="map" value="1766" disabled> 1766 Plymouth survey · not available (no georeferenced source)</label>' +
      '<label><input type="radio" name="map" value="1800" disabled> c.1800 Tŷ Mawr plan · not available (no georeferenced source)</label>' +
      '<label><input type="radio" name="map" value="1900" disabled> c.1900 OS · not available (no georeferenced source)</label>' +
      '<label><input type="radio" name="map" value="1974" disabled> 1974 measured survey · not available (no georeferenced source)</label>';
    eraRow.after(row);
  }

  // ---------- flag textures: institution colour, official-site logo where it loads, monogram fallback ----------
  function monogram(name) { return name.replace(/[^A-Za-z ]/g, ' ').split(/\s+/).filter(Boolean).slice(0, 3).map(w => w[0].toUpperCase()).join(''); }
  function makeFlag(inst) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 320;
    const g = c.getContext('2d');
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const draw = logo => {
      g.fillStyle = inst.colour || '#444'; g.fillRect(0, 0, 512, 320);
      const grad = g.createLinearGradient(0, 0, 512, 320); grad.addColorStop(0, 'rgba(255,255,255,.18)'); grad.addColorStop(1, 'rgba(0,0,0,.22)');
      g.fillStyle = grad; g.fillRect(0, 0, 512, 320);
      g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 10; g.strokeRect(5, 5, 502, 310);
      g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
      if (logo) {
        g.fillStyle = 'rgba(255,255,255,.94)'; g.beginPath(); g.roundRect(20, 52, 132, 132, 18); g.fill();
        try { g.drawImage(logo, 30, 62, 112, 112); } catch (e) { g.fillStyle = inst.colour || '#444'; g.font = '700 52px system-ui,sans-serif'; g.fillText(monogram(inst.name), 86, 120); }
      } else {
        g.beginPath(); g.arc(86, 118, 66, 0, Math.PI * 2); g.fillStyle = 'rgba(255,255,255,.18)'; g.fill();
        g.strokeStyle = '#fff'; g.lineWidth = 5; g.stroke();
        g.fillStyle = '#fff'; g.font = '700 52px system-ui,sans-serif'; g.fillText(monogram(inst.name), 86, 122);
      }
      g.fillStyle = '#fff'; g.font = '700 38px system-ui,sans-serif';
      const words = inst.name.split(/\s+/); const lines = []; let line = '';
      for (const w of words) { if ((line + ' ' + w).trim().length > 17) { lines.push(line.trim()); line = w; } else line += ' ' + w; }
      if (line.trim()) lines.push(line.trim());
      const ls = lines.slice(0, 3); const y0 = 160 - (ls.length - 1) * 23;
      ls.forEach((l, i) => g.fillText(l, 330, y0 + i * 46, 340));
      g.font = '600 17px system-ui,sans-serif'; g.fillStyle = 'rgba(255,255,255,.82)'; g.fillText('symbolic standard', 330, 292);
      tex.needsUpdate = true;
    };
    draw(null);
    if (inst.domain) {
      const im = new Image(); im.crossOrigin = 'anonymous';
      im.onload = () => { try { draw(im); } catch (e) {} };
      im.onerror = () => {};
      im.src = 'https://www.google.com/s2/favicons?domain=' + encodeURIComponent(inst.domain) + '&sz=128';
    }
    return tex;
  }

  // ---------- figures ----------
  const mats = {};
  const mat = (key, colour) => mats[key] || (mats[key] = new THREE.MeshStandardMaterial({ color: colour, roughness: 0.9 }));
  const geo = {
    boot: new THREE.BoxGeometry(0.9, 0.5, 1.3), leg: new THREE.CylinderGeometry(0.36, 0.44, 1.5, 7),
    torso: new THREE.CylinderGeometry(0.72, 0.95, 2.2, 8), head: new THREE.SphereGeometry(0.55, 10, 8),
    cap: new THREE.CylinderGeometry(0.62, 0.68, 0.3, 8), arm: new THREE.CylinderGeometry(0.24, 0.3, 1.6, 7),
    pole: new THREE.CylinderGeometry(0.055, 0.07, 3.0, 6)
  };
  function addMesh(g, geometry, material, x, y, z, rz) { const m = new THREE.Mesh(geometry, material); m.position.set(x || 0, y || 0, z || 0); if (rz) m.rotation.z = rz; g.add(m); return m; }
  function makeFigure(colour) {
    const g = new THREE.Group();
    const jacket = new THREE.MeshStandardMaterial({ color: colour || 0x555c66, roughness: 0.85 });
    const trousers = mat('trousers', 0x33363c), boots = mat('boots', 0x24201c), skin = mat('skin', 0xd5a17b);
    addMesh(g, geo.boot, boots, -0.35, 0.25, 0.1); addMesh(g, geo.boot, boots, 0.35, 0.25, 0.1);
    addMesh(g, geo.leg, trousers, -0.35, 1.15, 0); addMesh(g, geo.leg, trousers, 0.35, 1.15, 0);
    addMesh(g, geo.torso, jacket, 0, 2.9, 0);
    addMesh(g, geo.head, skin, 0, 4.45, 0.02);
    addMesh(g, geo.cap, jacket, 0, 4.95, 0);
    addMesh(g, geo.arm, jacket, -0.85, 3.1, 0, -0.15); addMesh(g, geo.arm, jacket, 0.85, 3.25, 0, 0.35);
    return g;
  }

  // ---------- institution NPCs walking with flags ----------
  const npcLayer = new THREE.Group(); npcLayer.name = 'Institution NPCs (symbolic)'; scene.add(npcLayer);
  const npcs = new Map();
  ['cadw', 'glamorgan-archives', 'cardiff-council', 'welshgov', 'land-registry', 'rcahmw', 'nlw', 'tna', 'ggat', 'bp'].forEach((id, i) => {
    const inst = INST.get(id); if (!inst) return;
    const group = makeFigure(parseInt((inst.colour || '#666').replace('#', ''), 16));
    addMesh(group, geo.pole, mat('pole', 0x2b2620), 0.8, 1.7, -0.05);
    const flag = new THREE.Sprite(new THREE.SpriteMaterial({ map: makeFlag(inst), transparent: true }));
    flag.position.set(1.95, 3.45, 0); flag.scale.set(3.4, 2.12, 1); group.add(flag);
    group.scale.setScalar(0.95);
    const radius = 26 + (i % 5) * 13, phase = i * 0.9, speed = (0.055 + (i % 3) * 0.012) * (i % 2 ? 1 : -1);
    const npc = { id, inst, group, flag, radius, phase, speed, visit: null, angle: phase };
    group.userData.institution = id; group.userData.symbolic = true;
    npcLayer.add(group); npcs.set(id, npc);
  });
  function placeNpc(npc, now) {
    if (npc.visit) {
      npc.group.position.x += (npc.visit[0] - npc.group.position.x) * 0.035;
      npc.group.position.z += (npc.visit[1] - npc.group.position.z) * 0.035;
    } else {
      const a = reduced ? npc.angle : npc.angle + now / 1000 * npc.speed;
      const wob = 1 + 0.12 * Math.sin(a * 3 + npc.phase);
      const cx = ah[0] * 0.7 + ch[0] * 0.3, cz = ah[1] * 0.7 + ch[1] * 0.3;
      npc.group.position.x = cx + Math.cos(a) * npc.radius * wob;
      npc.group.position.z = cz + Math.sin(a) * npc.radius * wob;
    }
    npc.group.position.y = hAt(npc.group.position.x, npc.group.position.z) + 0.2 + (reduced ? 0 : Math.abs(Math.sin(now / 420 + npc.phase)) * 0.25);
    if (!reduced) npc.flag.rotation.z = Math.sin(now / 700 + npc.phase) * 0.04;
  }

  // ---------- circle of light under the NPC the narrator is talking about ----------
  const rc = document.createElement('canvas'); rc.width = rc.height = 256;
  { const g = rc.getContext('2d'); const gr = g.createRadialGradient(128, 128, 10, 128, 128, 126);
    gr.addColorStop(0, 'rgba(255,238,170,0.55)'); gr.addColorStop(0.55, 'rgba(255,224,130,0.22)'); gr.addColorStop(0.86, 'rgba(255,214,110,0.10)'); gr.addColorStop(1, 'rgba(255,210,100,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    g.strokeStyle = 'rgba(255,236,170,0.95)'; g.lineWidth = 7; g.beginPath(); g.arc(128, 128, 112, 0, Math.PI * 2); g.stroke(); }
  const ringTex = new THREE.CanvasTexture(rc); ringTex.colorSpace = THREE.SRGBColorSpace;
  const ring = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: ringTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.95 }));
  ring.rotation.x = -Math.PI / 2; ring.visible = false; ring.renderOrder = 4; scene.add(ring);
  let activeInst = null;

  // ---------- activity effects (fire, lost papers) ----------
  const effects = [];
  const fireTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
    const gr = g.createRadialGradient(32, 42, 2, 32, 36, 30); gr.addColorStop(0, 'rgba(255,246,180,1)'); gr.addColorStop(0.35, 'rgba(255,170,40,0.95)');
    gr.addColorStop(0.7, 'rgba(220,70,20,0.6)'); gr.addColorStop(1, 'rgba(60,20,10,0)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(32, 2); g.bezierCurveTo(52, 24, 54, 44, 32, 62); g.bezierCurveTo(10, 44, 12, 24, 32, 2); g.fill();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  function makeTextSprite(text) {
    const c = document.createElement('canvas'); const g = c.getContext('2d'); g.font = '600 34px system-ui,sans-serif';
    const w = Math.ceil(g.measureText(text).width) + 36; c.width = w; c.height = 58; const x = c.getContext('2d');
    x.font = '600 34px system-ui,sans-serif'; x.fillStyle = 'rgba(12,16,24,.78)'; x.beginPath(); x.roundRect(0, 0, w, 58, 12); x.fill();
    x.fillStyle = '#fff'; x.textBaseline = 'middle'; x.fillText(text, 18, 31);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false })); sp.scale.set(w * 0.045, 58 * 0.045, 1); return sp;
  }
  function addFire(x, z) {
    const g = new THREE.Group(); g.position.set(x, hAt(x, z), z);
    const box = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.8, 2.2), mat('char', 0x2a211c)); box.position.y = 0.9; g.add(box);
    const flames = [];
    for (let i = 0; i < 12; i++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: fireTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
      s.position.set((Math.random() - 0.5) * 2.6, 1.5 + Math.random() * 2.4, (Math.random() - 0.5) * 1.6);
      s.scale.setScalar(2.2 + Math.random() * 2.4); s.userData.phase = Math.random() * 6.28; g.add(s); flames.push(s);
    }
    const label = makeTextSprite('GGAT store · fire, March 1983'); label.position.set(0, 7.5, 0); g.add(label);
    scene.add(g); effects.push({ type: 'fire', group: g, flames });
  }
  function addLost(x, z) {
    const g = new THREE.Group(); g.position.set(x, hAt(x, z), z);
    const label = makeTextSprite('RCAHMW correspondence · lost since 1986/87'); label.position.set(0, 7, 0); g.add(label);
    const papers = [];
    for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.2), new THREE.MeshBasicMaterial({ color: 0xf1ead8, side: THREE.DoubleSide, transparent: true, opacity: 0.9 }));
      m.position.set((Math.random() - 0.5) * 3, 2 + Math.random() * 2, (Math.random() - 0.5) * 2); m.userData = { ph: Math.random() * 6.28, y0: m.position.y }; g.add(m); papers.push(m); }
    scene.add(g); effects.push({ type: 'lost', group: g, papers });
  }
  function clearEffects() { while (effects.length) { const e = effects.pop(); scene.remove(e.group); } }

  // ---------- sub-storyline text in the banner ----------
  const banner = $('#tlsubtitle');
  let subEl = null;
  if (banner) { subEl = document.createElement('div'); subEl.id = 'tlsubstory'; subEl.hidden = true; banner.append(subEl); }
  function stopChanged(id) {
    clearEffects();
    npcs.forEach(n => { n.visit = null; });
    const subs = SUBSTORY[id] || [];
    const texts = subs.map(s => s.text);
    if (subEl) { subEl.textContent = texts.join(' '); subEl.hidden = !texts.length; }
    activeInst = subs.length ? subs[0].inst : (EVENT_INST[id] && EVENT_INST[id][0]) || null;
    for (const s of subs) {
      const npc = npcs.get(s.inst);
      let px, pz;
      if (Array.isArray(s.at)) { px = ah[0] + s.at[0]; pz = ah[1] + s.at[1]; }
      else if (s.at === 'church') { px = ch[0]; pz = ch[1]; }
      else { px = ah[0] + 26; pz = ah[1] + 22; }
      if (npc) npc.visit = [px, pz];
      if (s.kind === 'fire') addFire(px, pz);
      else if (s.kind === 'lost') addLost(px, pz);
    }
  }
  const tourOn = () => !!(window.__tl && window.__tl.on);

  // ---------- street-view first-person mode ----------
  // The world's own frame loop keeps the orbit camera at least 6 m above the terrain and calls controls.update().
  // In street view we quiet controls.update, lift the whole scene 4.3 m, and hold the camera at 1.7 m:
  // 6 - 4.3 = 1.7 m apparent eye height, without touching the world script.
  const LIFT = 4.3;
  const street = { active: false, yaw: 0, pitch: 0, x: 0, z: 0, jx: 0, jy: 0, keys: new Set(), saved: null, drag: null };
  const player = makeFigure(0x4f6f8f); player.scale.setScalar(0.58); player.visible = false; scene.add(player);

  const barTop = document.createElement('div'); barTop.id = 'w3dstreetbar';
  root.append(barTop);
  const modeWrap = root.querySelector('.w3d-mode-toggle');
  if (modeWrap) barTop.append(modeWrap);
  const streetBtn = document.createElement('button'); streetBtn.id = 'w3dstreetbtn'; streetBtn.type = 'button';
  streetBtn.className = 'w3d-mode-toggle'; streetBtn.innerHTML = '<span>Street view</span>'; streetBtn.setAttribute('aria-pressed', 'false');
  streetBtn.title = 'Walk the site at street level behind your own guide'; barTop.append(streetBtn);

  const joy = document.createElement('div'); joy.id = 'w3djoy'; joy.hidden = true;
  joy.innerHTML = '<div class="w3djoy-base"><div class="w3djoy-knob"></div></div><small>Drag to walk · drag the view to look</small>';
  root.append(joy);
  const joyBase = joy.querySelector('.w3djoy-base'), joyKnob = joy.querySelector('.w3djoy-knob');
  let joyId = null;
  function joyMove(ev) {
    const r = joyBase.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, R = r.width / 2;
    let dx = (ev.clientX - cx) / R, dy = (ev.clientY - cy) / R; const len = Math.hypot(dx, dy);
    if (len > 1) { dx /= len; dy /= len; }
    street.jx = dx; street.jy = dy; joyKnob.style.transform = `translate(${dx * R * 0.55}px, ${dy * R * 0.55}px)`;
  }
  joyBase.addEventListener('pointerdown', ev => { joyId = ev.pointerId; joyBase.setPointerCapture(ev.pointerId); joyMove(ev); ev.preventDefault(); ev.stopPropagation(); });
  joyBase.addEventListener('pointermove', ev => { if (joyId === ev.pointerId) joyMove(ev); });
  const joyEnd = ev => { if (joyId !== ev.pointerId) return; joyId = null; street.jx = street.jy = 0; joyKnob.style.transform = ''; };
  joyBase.addEventListener('pointerup', joyEnd); joyBase.addEventListener('pointercancel', joyEnd);

  // ---------- where to stand: in the crowd at the current stop, with a clear view ----------
  const hud = document.createElement('div'); hud.id = 'w3dhud'; hud.hidden = true;
  hud.innerHTML = '<button type="button" data-a="spot">Change viewpoint</button><button type="button" data-a="play">Play / pause</button><div class="row"><button type="button" data-a="prev" aria-label="Previous stop">‹ Stop</button><button type="button" data-a="next" aria-label="Next stop">Stop ›</button></div>';
  const near = document.createElement('div'); near.id = 'w3dnear'; near.hidden = true; near.setAttribute('role', 'status');
  root.append(hud, near);
  const ray = new THREE.Raycaster();
  const deployed = () => (window.__w3dPeople?.persons || []).filter(p => p.deployed && p.site);
  let solids = [];
  function collectSolids() {   // buildings, walls and stand-ins: not people, sprites, trees or ground overlays
    const people = new Set([npcLayer, player, scene.getObjectByName('Documented people (evidence counts)')]);
    solids = [];
    (function walk(o) {
      if (!o.visible || people.has(o)) return;
      if (o.isMesh && !o.isInstancedMesh && o.material && o.material.colorWrite !== false) {
        if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
        const bb = o.geometry.boundingBox;
        if (bb.max.y - bb.min.y > 1.5 && bb.max.x - bb.min.x < 400) solids.push(o);
      }
      o.children.forEach(walk);
    })(scene);
  }
  function blocked(x, z, tx, tz, reach) {   // is there a wall between (x,z) and (tx,tz)?
    const from = new THREE.Vector3(x, hAt(x, z) + LIFT + 1.4, z), dir = new THREE.Vector3(tx - x, 0, tz - z);
    const len = dir.length(); if (len < 0.01) return false;
    scene.updateMatrixWorld();
    ray.set(from, dir.normalize()); ray.far = reach == null ? len : reach; ray.camera = camera;
    return ray.intersectObjects(solids, false).length > 0;
  }
  const inside = (x, z) => [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(d => blocked(x, z, x + d[0], z + d[1], 3)).length >= 2;
  function standAt(tx, tz, dist, house) {
    const away = Math.atan2(tz + 0.01 - ah[1], tx + 0.01 - ah[0]);   // start on the far side from the house, looking back at it
    const folk = deployed().map(p => p.site), crowded = (x, z) => folk.some(f => Math.hypot(f[0] - x, f[1] - z) < 2.8);
    for (const r of [dist, dist + 2, dist + 4, dist + 7, dist + 11]) for (let k = 0; k < 16; k++) {
      const a = away + (k % 2 ? -1 : 1) * Math.ceil(k / 2) * Math.PI / 8, x = tx + Math.cos(a) * r, z = tz + Math.sin(a) * r;
      if (!crowded(x, z) && !inside(x, z) && !blocked(x, z, tx, tz, house ? Math.max(0.5, r - 11) : null)) return [x, z];
    }
    return [tx + Math.cos(away) * dist, tz + Math.sin(away) * dist];
  }
  function viewpoints() {
    const groups = new Map();
    for (const p of deployed()) { const k = p.siteKind; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(p); }
    const names = { 'police-line': 'With the police line', door: 'With the bailiffs', 'door-front': 'At the front door', gate: 'At the gate', yard: 'In the yard', watching: 'With the onlookers', church: 'At the church', green: 'On the green' };
    const list = [...groups].sort((a, b) => b[1].length - a[1].length).map(([k, m]) => ({ label: names[k] || 'With the people here',
      x: m.reduce((t, p) => t + p.site[0], 0) / m.length, z: m.reduce((t, p) => t + p.site[1], 0) / m.length, dist: m.length > 8 ? 11 : 6 }));
    const n = activeInst && npcs.get(activeInst);
    if (n) { const v = n.visit || [n.group.position.x, n.group.position.z]; list.push({ label: 'Beside ' + n.inst.name, x: v[0], z: v[1], dist: 7 }); }
    list.push({ label: 'Outside the house', x: ah[0], z: ah[1], dist: 18, house: true });
    return list;
  }
  let spot = 0;
  function goTo(i) {
    collectSolids();
    const list = viewpoints(); spot = ((i % list.length) + list.length) % list.length;
    const v = list[spot], [x, z] = standAt(v.x, v.z, v.dist, v.house);
    street.x = x; street.z = z; street.yaw = Math.atan2(-(v.x - x), -(v.z - z)); street.pitch = 0;
    hud.querySelector('[data-a=spot]').textContent = v.label + (list.length > 1 ? ' ⟳' : '');
  }
  hud.addEventListener('click', ev => {
    const a = ev.target.closest('button')?.dataset.a; if (!a) return;
    if (a === 'spot') goTo(spot + 1);
    else if (a === 'play') document.getElementById('tlplay')?.click();
    else { const E = window.__tl?.events || [], i = E.findIndex(e => e.id === window.__tl.currentEventId);
      window.__tl?.seekEvent(Math.max(0, Math.min(E.length - 1, i + (a === 'next' ? 1 : -1)))); }
  });
  // large map labels fill the screen at eye height, so they are put away while on foot
  let hiddenLabels = [];
  function hideLabels() {
    scene.traverse(o => { if (o.isSprite && o.visible && !o.material.map?.userData.keep && o.parent?.userData.institution == null && o.scale.x > 4) { o.visible = false; hiddenLabels.push(o); } });
  }
  function showLabels() { hiddenLabels.forEach(o => { o.visible = true; }); hiddenLabels = []; }
  // walk up to someone to see who the record says they are
  let nearTick = 0;
  function lookForPeople(now) {
    if (now < nearTick) return; nearTick = now + 250;
    hideLabels();
    let best = null, bd = 4.5;
    for (const p of deployed()) { const d = Math.hypot(p.group.position.x - street.x, p.group.position.z - street.z); if (d < bd) { bd = d; best = p; } }
    if (!best) { near.hidden = true; return; }
    const ev = window.__w3dPeople.EVENTS[best.event];
    near.textContent = best.name + ' · ' + (ev.date || '');
    near.append(Object.assign(document.createElement('small'), { textContent: 'Record: ' + ev.source }));
    near.hidden = false;
  }

  function enterStreet() {
    if (street.active) return;
    street.saved = { pos: camera.position.clone(), target: controls.target.clone() };
    window.__w3d.cancelFlight?.();
    street.saved.update = controls.update; street.saved.fov = camera.fov; camera.fov = 68; camera.updateProjectionMatrix();
    controls.enabled = false; controls.update = () => {};
    scene.position.y = LIFT;
    document.body.classList.add('w3d-street');
    street.active = true; streetBtn.setAttribute('aria-pressed', 'true'); joy.hidden = false; hud.hidden = false;
    camera.rotation.order = 'YXZ';
    goTo(0);
    streetUpdate(0, performance.now());
  }
  function exitStreet() {
    if (!street.active) return;
    street.active = false; streetBtn.setAttribute('aria-pressed', 'false'); joy.hidden = true; hud.hidden = true; near.hidden = true; showLabels();
    document.body.classList.remove('w3d-street');
    scene.position.y = 0; controls.update = street.saved.update; camera.fov = street.saved.fov; camera.updateProjectionMatrix(); controls.enabled = true;
    if (street.saved) { camera.position.copy(street.saved.pos); controls.target.copy(street.saved.target); }
    camera.rotation.set(0, 0, 0); controls.update(); controls.autoRotate = false;
  }
  streetBtn.addEventListener('click', () => street.active ? exitStreet() : enterStreet());
  root.addEventListener('pointerdown', ev => { if (!street.active || ev.target.closest('#w3djoy,button,label,input,dialog,.tlnf-stops')) return; street.drag = { id: ev.pointerId, x: ev.clientX, y: ev.clientY }; }, true);
  root.addEventListener('pointermove', ev => {
    if (!street.active || !street.drag || ev.pointerId !== street.drag.id) return;
    const dx = ev.clientX - street.drag.x, dy = ev.clientY - street.drag.y; street.drag.x = ev.clientX; street.drag.y = ev.clientY;
    street.yaw -= dx * 0.004; street.pitch = Math.max(-1.15, Math.min(1.15, street.pitch - dy * 0.004));
  }, true);
  const endDrag = ev => { if (street.drag && ev.pointerId === street.drag.id) street.drag = null; };
  root.addEventListener('pointerup', endDrag, true); root.addEventListener('pointercancel', endDrag, true);
  addEventListener('keydown', ev => { if (!street.active) return; if (ev.key === 'Escape') { exitStreet(); return; } if (['w', 'a', 's', 'd', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(ev.key)) { street.keys.add(ev.key.toLowerCase()); ev.preventDefault(); } });
  addEventListener('keyup', ev => street.keys.delete(ev.key.toLowerCase()));
  const modeInput = document.getElementById('w3dmode');
  if (modeInput) modeInput.addEventListener('change', () => { if (!modeInput.checked) exitStreet(); });

  function streetUpdate(dt, now) {
    if (!street.active) return;
    const k = street.keys;
    let fwd = -street.jy + (k.has('w') || k.has('arrowup') ? 1 : 0) - (k.has('s') || k.has('arrowdown') ? 1 : 0);
    let str = street.jx + (k.has('d') || k.has('arrowright') ? 1 : 0) - (k.has('a') || k.has('arrowleft') ? 1 : 0);
    const mag = Math.hypot(fwd, str); if (mag > 1) { fwd /= mag; str /= mag; }
    const sin = Math.sin(street.yaw), cos = Math.cos(street.yaw);
    const dx = -sin * fwd + cos * str, dz = -cos * fwd - sin * str;
    const nx = Math.max(-1900, Math.min(1900, street.x + dx * 4.5 * dt)), nz = Math.max(-1900, Math.min(1900, street.z + dz * 4.5 * dt));
    if (mag > 0.05 && !blocked(street.x, street.z, street.x + dx, street.z + dz, 1.1)) { street.x = nx; street.z = nz; }
    const bob = (mag > 0.05 && !reduced) ? Math.sin(now / 130) * 0.05 : 0;
    camera.position.set(street.x, hAt(street.x, street.z) + 1.72 + bob, street.z);
    camera.rotation.set(street.pitch, street.yaw, 0);
    lookForPeople(now);
  }
  window.__w3dStreet = { get active() { return street.active; }, update: streetUpdate, enter: enterStreet, exit: exitStreet };
  if (window.__tl && typeof window.__tl.updateGuideForRender === 'function') {
    const origGuide = window.__tl.updateGuideForRender;
    window.__tl.updateGuideForRender = now => { origGuide(now); if (street.active) { const g = scene.getObjectByName('Fictional illustrated tour guide'); if (g) g.visible = false; } };
  }

  // ---------- map selector wiring ----------
  const mapRadios = () => Array.from(document.querySelectorAll('input[name=map]'));
  const setEra = v => { const el = document.querySelector(`input[name=era][value="${v}"]`); if (el && !el.checked) { el.checked = true; el.dispatchEvent(new Event('change', { bubbles: true })); } };
  mapRadios().forEach(r => r.addEventListener('change', () => {
    if (!r.checked) return;
    setEra(r.value === '1841' ? '1841' : 'today');
    if (window.__tl?.setMap) { window.__tl.setMap(r.value); return; }
    const evs = window.__tl?.events || [];
    if (r.value === 'today') { document.querySelector('.tlnf-close')?.click(); }
    else { const idx = evs.findIndex(e => e.id === (r.value === '1841' ? 'e1841' : 'e1824')); if (idx >= 0) window.__tl?.seekEvent(idx); }
  }));
  function syncMapRadios() {
    let active = 'today';
    if (window.__tl && window.__tl.mapLayer) active = window.__tl.mapLayer;
    else if (window.__tl && window.__tl.on) {
      const evs = window.__tl.events || [], id = window.__tl.currentEventId, i = evs.findIndex(e => e.id === id);
      const i1824 = evs.findIndex(e => e.id === 'e1824'), i1841 = evs.findIndex(e => e.id === 'e1841'), i1877 = evs.findIndex(e => e.id === 'e1877');
      if (i1824 >= 0 && i < i1877) active = i >= i1841 ? '1841' : '1824';
    }
    mapRadios().forEach(r => { if (!r.disabled) r.checked = (r.value === active); });
  }

  // ---------- institutions panel: every institution's recorded events up to 2025 ----------
  const dlg = document.createElement('dialog'); dlg.id = 'w3dInstitutions'; dlg.className = 'tlrevival-sources';
  dlg.setAttribute('aria-label', 'Institution storylines up to 2025');
  { const close = document.createElement('button'); close.type = 'button'; close.textContent = 'Close'; close.onclick = () => dlg.close();
    dlg.append(close, Object.assign(document.createElement('h2'), { textContent: 'Institution storylines · every recorded event up to 2025' }));
    const p = document.createElement('p'); p.textContent = 'Compiled from the project timeline and the public catalogue. Events dated up to 2025 only; the 2024–2026 correspondence campaign is left out. Figures and flags on the map are symbolic.'; dlg.append(p);
    Object.keys(STORY).sort((a, b) => STORY[b].length - STORY[a].length).forEach(id => {
      const inst = INST.get(id), det = document.createElement('details');
      const sum = document.createElement('summary'); const items = STORY[id];
      sum.textContent = (inst ? inst.full : id) + ' · ' + items.length + ' events'; det.append(sum);
      const ol = document.createElement('ol');
      items.forEach(it => { const [t, date, text, code] = it; const li = document.createElement('li');
        li.textContent = date + ' — ' + text + (code ? ' [' + code.slice(2) + ']' : '');
        if (code && code.startsWith('E:') && window.__tl && window.__tl.events) { const i = window.__tl.events.findIndex(e => e.id === code.slice(2)); if (i >= 0) { li.style.cursor = 'pointer'; li.title = 'Show this stop'; li.onclick = () => { dlg.close(); window.__tl.seekEvent(i); }; } }
        else if (code && code.startsWith('R:')) { const a = document.createElement('a'); a.href = 'https://bucklerfamily.estate/catalogue/?id=' + encodeURIComponent(code.slice(2)); a.target = '_blank'; a.rel = 'noopener'; a.textContent = ' source'; a.style.color = '#b6d7ff'; li.append(a); }
        ol.append(li); });
      det.append(ol); dlg.append(det);
    });
  }
  root.append(dlg);
  let tries = 0;
  const btnTimer = setInterval(() => {
    const stops = document.querySelector('#tlbar .tlnf-stops');
    if (stops && !document.getElementById('w3dInstBtn')) {
      const b = document.createElement('button'); b.type = 'button'; b.id = 'w3dInstBtn'; b.className = 'tlnf-stop'; b.textContent = 'Institution storylines (up to 2025)';
      b.addEventListener('click', () => dlg.showModal());
      const first = stops.querySelector('.tlnf-stop'); if (first) first.after(b); else stops.append(b);
      clearInterval(btnTimer);
    } else if (++tries > 80) clearInterval(btnTimer);
  }, 500);
  const ctl = document.querySelector('#w3dctl .row.go');
  if (ctl && !document.getElementById('w3dInstBtn2')) { const b = document.createElement('button'); b.type = 'button'; b.id = 'w3dInstBtn2'; b.textContent = 'Institution stories'; b.onclick = () => dlg.showModal(); ctl.append(b); }
  const vp = [...document.querySelectorAll('#ghf-agent-footer p')].find(p => /Version 0\./.test(p.textContent)); if (vp) vp.textContent = 'Wales in 3D · Version 0.31.0';
  root.setAttribute('data-version', '0.31.0');

  // ---------- frame tick ----------
  let lastId = null, mapTick = 0, lastT = 0;
  function tick(now) {
    requestAnimationFrame(tick);
    const dt = lastT ? Math.min(0.1, (now - lastT) / 1000) : 0.016; lastT = now;
    if (street.active) window.__w3dStreet.update(dt, now);
    const id = window.__tl ? window.__tl.currentEventId : null;
    if (id !== lastId) { lastId = id; stopChanged(id); if (street.active) setTimeout(() => street.active && goTo(0), 700); }
    npcs.forEach(n => placeNpc(n, now));
    const npc = activeInst ? npcs.get(activeInst) : null;
    ring.visible = !!(tourOn() && npc);
    if (ring.visible) {
      const p = npc.group.position, pulse = reduced ? 1 : 1 + Math.sin(now / 360) * 0.06, size = 5.2 * pulse;
      ring.position.set(p.x, hAt(p.x, p.z) + 0.35, p.z); ring.scale.set(size, size, 1);
    }
    for (const e of effects) {
      if (e.type === 'fire') e.flames.forEach(f => { const s = 0.8 + 0.3 * Math.sin(now / 130 + f.userData.phase); f.scale.setScalar((2.0 + f.userData.phase * 0.25) * s); });
      if (e.type === 'lost') e.papers.forEach(m => { m.position.y = m.userData.y0 + Math.sin(now / 900 + m.userData.ph) * 0.4; m.rotation.y += 0.004; });
      e.group.visible = tourOn() || street.active;
    }
    if ((mapTick += 1) % 30 === 0) syncMapRadios();
  }
  requestAnimationFrame(tick);
  window.__w3dNpc = { npcs, street, get activeInstitution() { return activeInst; } };
})().catch(e => console.warn('npc layer:', e));
