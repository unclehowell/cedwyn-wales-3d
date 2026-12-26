// Wales 3D tour v0.34.0 — documented people as individual NPCs, and every NPC at its real building.
// Counts, names, roles and places come only from the records quoted in EVENTS and PLACES below.
// Each group member is its own figure. At home a person potters about the real place; at the stop that
// records them the group deploys to the site. Institution figures are driven here by setting their
// visit target, so npc.js and timelapse.js stay untouched. Narration is never touched.
const PLACES = {
  'swp-penarth': { name: 'South Wales Police · Penarth police station', address: 'Windsor Road, Penarth', lat: 51.4388, lon: -3.1755,
    basis: 'The force is named in the press of 29–30 April 1988 (South Wales Police said officers were there to prevent a breach of the peace). No record held names the station or division; Penarth (Windsor Road) is the nearest South Wales Police station to the farm. Llandough’s own station, 20 Penlan Road, closed around 1954.' },
  'bp': { name: 'BP Properties Ltd · Britannic House, London', address: 'Britannic House, Moor Lane, London', lat: 51.5185, lon: -0.0905,
    basis: 'The record names no employer, office or station for the bailiffs. BP Properties Ltd was the party enforcing possession (1987 judgment; press of 29–30 April 1988), so they are placed with BP’s headquarters building and labelled as such.' },
  cadw: { name: 'Cadw', address: 'Welsh Government offices, Cathays Park, Cardiff', lat: 51.4886, lon: -3.1780,
    basis: 'Cadw is the Welsh Government’s historic environment service, based at Cathays Park.' },
  welshgov: { name: 'Welsh Government', address: 'Cathays Park, Cardiff', lat: 51.4886, lon: -3.1776,
    basis: 'Welsh Government headquarters at Cathays Park.' },
  'cardiff-council': { name: 'Cardiff Council', address: 'County Hall, Atlantic Wharf, Cardiff Bay', lat: 51.4631, lon: -3.1647,
    basis: 'Cardiff County Council’s headquarters since 1988.' },
  'glamorgan-archives': { name: 'Glamorgan Archives', address: 'Clos Parc Morgannwg, Leckwith Road, Cardiff', lat: 51.4671, lon: -3.2053,
    basis: 'Glamorgan Archives, the record office holding the Glamorgan quarter sessions, tithe and estate records, at Leckwith.' },
  'land-registry': { name: 'HM Land Registry', address: 'Brunel House, Fitzalan Road, Cardiff', lat: 51.4818, lon: -3.1710,
    basis: 'HM Land Registry’s Cardiff office (the Wales office) at Brunel House.' },
  rcahmw: { name: 'RCAHMW', address: 'Crown Building, Plas Crug, Aberystwyth', lat: 52.4139, lon: -4.0818,
    basis: 'The Royal Commission on the Ancient and Historical Monuments of Wales, Aberystwyth.' },
  nlw: { name: 'National Library of Wales', address: 'Penglais Road, Aberystwyth', lat: 52.4098, lon: -4.0685,
    basis: 'The National Library of Wales, Aberystwyth.' },
  tna: { name: 'The National Archives', address: 'Bessant Drive, Kew, London', lat: 51.4806, lon: -0.2796,
    basis: 'The National Archives, Kew.' },
  ggat: { name: 'Heneb / GGAT', address: "St Helen's Road, Swansea", lat: 51.6138, lon: -3.9548,
    basis: 'The Glamorgan-Gwent Archaeological Trust (now Heneb), Swansea.' }
};
const EVENTS = {
  e1988attempt: { date: '29 April 1988',
    caption: '5 bailiffs and about 15 police (press) · William Buckler · Branwen · three children aged 2, 3 and 4',
    source: '“Chainsaw farmer vows to fight on” (N07 / EV-0089, c. 30 Apr 1988); South Wales Echo, 30 Apr 1988 (EV-0090); WIKI-0027.',
    groups: [['police', 'swp-penarth', 15, 'South Wales Police officer', 'police-line'], ['bailiff', 'bp', 5, 'Bailiff', 'door']],
    people: [['william', 'William (Bill) Buckler', 'door-front'], ['branwen', 'Branwen', 'gate'], ['child', 4, 'Child, aged 4', 'gate'], ['child', 3, 'Child, aged 3', 'gate'], ['child', 2, 'Child, aged 2', 'gate']] },
  e1988: { date: '6 December 1988',
    caption: 'a twenty-strong team with bulldozers (press) · Branwen and three children watching',
    source: 'WIKI-0027 quoting the South Wales Echo, “Bulldozed Before Breakfast” (N11), N08, N14, N15.',
    groups: [['demolition', 'bp', 20, 'Demolition team member', 'yard']],
    people: [['branwen', 'Branwen', 'watching'], ['child', 4, 'Child, aged 4', 'watching'], ['child', 3, 'Child, aged 3', 'watching'], ['child', 2, 'Child, aged 2', 'watching']] },
  e1988possession: { date: 'late November 1988', caption: 'bailiffs took possession · number not stated in the records held',
    source: 'South Wales Echo, 30 Nov 1988 (EV-0098); 3 Dec 1988; WIKI-0027.', groups: [], people: [] },
  e1988cadw: { date: '29 July 1988', caption: 'Cadw: 1 inspector (sent, per the press of 3 December 1988) · barn survey photograph dated 29 July 1988',
    source: 'EV-0094 (Cadw barn survey photo, 29 Jul 1988); WIKI-0027 quoting the South Wales Echo, 3 Dec 1988 (N08).',
    groups: [['cadw', 'cadw', 1, 'Cadw inspector', 'yard']], people: [] },
  e1982ggat: { date: '1 October 1982', caption: 'GGAT letter or note, 1 October 1982 · author not named in the record held',
    source: 'EV-0058 (catalogue entry; not held).', groups: [], people: [] },
  e1993ggatwarns: { date: '13–15 December 1993', caption: 'GGAT letters of 13 and 15 December 1993 · number of officers not stated in the records held',
    source: 'GGAT letters, 13–15 December 1993 (scan transcription).', groups: [], people: [] },
  e1994exc: { date: 'March–July 1994', caption: '1994 excavation · number of archaeologists on site not stated in the records held',
    source: 'EV-0293; Holbrook and Thomas, Medieval Archaeology 49 (2005).', groups: [], people: [] },
  e1955: { date: '4 July 1955', caption: 'writ of possession executed · number of officers or bailiffs not stated in the records held',
    source: 'BP Properties Ltd v Buckler [1987] EWCA Civ 2; EV-0032; EV-0034.', groups: [], people: [] },
  e1824: { date: '1824', caption: 'David Stewart, surveyor (1824 estate survey, plan 19)',
    source: 'EV-0211.', groups: [], people: [['surveyor', 'David Stewart', 'yard']] },
  e1902oak: { date: '9 August 1902', caption: 'John Williams, “the oldest inhabitant”, plants a coronation oak on Llandough village green',
    source: 'Timeline e1902oak and the press report it rests on.', groups: [], people: [['resident', 'John Williams', 'green']] },
  e1913marriage: { date: '25 March 1913', caption: 'Ellen Williams and Jenkin Williams married at Llandough Parish Church by the Rev F. E. Williams',
    source: 'Barry Dock News, 28 March 1913, p.3 (CE-2026-0051).', groups: [],
    people: [['bride', 'Ellen Williams', 'church'], ['groom', 'Jenkin Williams', 'church'], ['rector', 'Rev F. E. Williams (rector)', 'church']] },
  e1936wedding: { date: '5 August 1936', caption: 'Fred Buckler marries Mary Doreen (Nancy) Williams of Great House Farm',
    source: 'Timeline e1936wedding and the source it rests on.', groups: [],
    people: [['groom', 'Fred Buckler', 'church'], ['bride', 'Mary Doreen (Nancy) Williams', 'church']] }
};
const $ = s => document.querySelector(s);
const ready = () => window.__w3d ? Promise.resolve(window.__w3d) : new Promise(r => addEventListener('w3d:ready', () => r(window.__w3d), { once: true }));
const waitFor = (fn, ms = 30000) => new Promise(res => { if (fn()) return res(fn()); const t0 = performance.now(); const id = setInterval(() => { if (fn()) { clearInterval(id); res(fn()); } else if (performance.now() - t0 > ms) { clearInterval(id); res(null); } }, 120); });

(async function () {
  const W = await ready(), N = await waitFor(() => window.__w3dNpc);
  if (!W || !N) return;
  const { THREE, scene, hAt } = W, root = $('#w3d'); if (!root) return;
  const ah = (W.world && W.world.anchors && W.world.anchors.tymawr) || [0, 0];
  const ch = (W.world && W.world.anchors && W.world.anchors.church) || [ah[0] + 90, ah[1] - 60];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const EDGE = 1900, usedEdges = [];

  // ---------- real buildings, clamped to the 4 km edge when the building lies beyond it ----------
  function clampPlace(lat, lon) {
    const [x0, z0] = W.llToXZ(lat, lon), m = Math.max(Math.abs(x0), Math.abs(z0));
    let x = x0, z = z0, offKm = 0;
    if (m > EDGE) {
      const s = EDGE / m; x = x0 * s; z = z0 * s; offKm = Math.hypot(x0 - x, z0 - z) / 1000;
      for (let k = 0; k < 12; k++) {
        if (!usedEdges.some(e => Math.hypot(e[0] - x, e[1] - z) < 45)) break;
        const along = (k % 2 ? -1 : 1) * (50 + Math.floor(k / 2) * 45);
        if (Math.abs(x) >= Math.abs(z)) z = Math.max(-EDGE, Math.min(EDGE, z + along));
        else x = Math.max(-EDGE, Math.min(EDGE, x + along));
      }
    }
    usedEdges.push([x, z]);
    return { x, z, offKm, real: [x0, z0] };
  }
  const homes = new Map();
  for (const [k, sp] of Object.entries(PLACES)) {
    const c = clampPlace(sp.lat, sp.lon);
    homes.set(k, { x: c.x, z: c.z, offKm: c.offKm, address: sp.address, basis: sp.basis,
      label: sp.name + ' · ' + sp.address + (c.offKm > 0.05 ? ` (${c.offKm.toFixed(1)} km beyond the map edge)` : '') });
  }
  homes.set('farm', { x: ah[0], z: ah[1], offKm: 0, address: 'Great House Farm, Llandough', label: 'Great House Farm (Tŷ Mawr)' });
  const homeFor = k => homes.get(k) || homes.get('farm');

  // ---------- where each documented group stands at the site ----------
  function sitePoint(kind, i, n) {
    const ox = ah[0], oz = ah[1];
    if (kind === 'door') { const P = [[6.4, 2.4], [7.8, 4.0], [8.8, 1.0], [7.2, -0.4], [9.6, 2.8]][i % 5]; return [ox + P[0], oz + P[1]]; }
    if (kind === 'police-line') { const row = i % 2, k = Math.floor(i / 2); return [ox + 13.5 + row * 3.2 + k * 1.45, oz + 6.5 + row * 2.6 + (k % 2 ? 1.5 : 0) + k * 1.05]; }
    if (kind === 'door-front') return [ox + 5.0, oz + 2.2];
    if (kind === 'gate') { const P = [[26.4, 19.6], [28.2, 21.2], [24.8, 21.6], [27.4, 17.6], [29.6, 19.2]][i % 5]; return [ox + P[0], oz + P[1]]; }
    if (kind === 'yard') { const a = i / Math.max(1, n) * Math.PI * 2 + 0.35, r = 9.6 + (i % 3) * 1.9; return [ox + Math.cos(a) * r, oz + Math.sin(a) * r * 0.85]; }
    if (kind === 'watching') return [ox + 32.5 - i * 2.3, oz + 24.0 + i * 1.35];
    if (kind === 'green') return [ox + 2 + i * 2.2, oz + 30];
    if (kind === 'church') return [ch[0] + 5.5 + i * 2.1, ch[1] + 4.5 + (i % 2) * 1.8];
    return [ox + 18 + i * 1.6, oz + 12];
  }

  // ---------- figures ----------
  const geo = { boot: new THREE.BoxGeometry(0.55, 0.3, 0.85), leg: new THREE.CylinderGeometry(0.22, 0.28, 0.95, 6), torso: new THREE.CylinderGeometry(0.44, 0.58, 1.4, 7), head: new THREE.SphereGeometry(0.32, 8, 6), cap: new THREE.CylinderGeometry(0.36, 0.4, 0.22, 8), helmet: new THREE.SphereGeometry(0.4, 8, 6), hard: new THREE.CylinderGeometry(0.42, 0.46, 0.26, 8), arm: new THREE.CylinderGeometry(0.14, 0.18, 1.0, 6) };
  const mats = new Map(), mat = c => { if (!mats.has(c)) mats.set(c, new THREE.MeshStandardMaterial({ color: c, roughness: 0.88 })); return mats.get(c); };
  const LOOK = { police: [0x1b2740, 0x121826, 'helmet', 0x0e1320], bailiff: [0x2c2c32, 0x18181b, 'cap', 0x1c1c20], demolition: [0xe0a01e, 0x3a3a3e, 'hard', 0xf2f2ee], cadw: [0x4c5a3a, 0x2e3128, 'cap', 0x3a4230], surveyor: [0x6b5233, 0x3c3226, 'cap', 0x54422a], william: [0x3f6f4a, 0x2c3a30], branwen: [0x7a4f6a, 0x3a2f3a], child: [0x4f6fa0, 0x30343c], bride: [0xd8cfc4, 0x4a4450, 'cap', 0xe8e2d8], groom: [0x2f3d55, 0x1e2434, 'cap', 0x24304a], rector: [0x1d1d22, 0x16161a], resident: [0x4a4a4a, 0x2f2f33, 'cap', 0x303035], default: [0x5a6470, 0x33363c, 'cap', 0x3c4350] };
  function add(g, geometry, m, x, y, z, rz) { const o = new THREE.Mesh(geometry, m); o.position.set(x || 0, y || 0, z || 0); if (rz) o.rotation.z = rz; g.add(o); }
  function makeFigure(role, age) {
    const L = LOOK[role] || LOOK.default, g = new THREE.Group(), coat = mat(L[0]), legs = mat(L[1]), boots = mat(0x24201c), skin = mat(0xd5a17b);
    add(g, geo.boot, boots, -0.28, 0.15, 0.05); add(g, geo.boot, boots, 0.28, 0.15, 0.05);
    add(g, geo.leg, legs, -0.28, 0.78, 0); add(g, geo.leg, legs, 0.28, 0.78, 0);
    add(g, geo.torso, coat, 0, 1.95, 0); add(g, geo.head, skin, 0, 3.02, 0.02);
    if (L[2] === 'helmet') add(g, geo.helmet, mat(L[3]), 0, 3.32, 0);
    else if (L[2] === 'hard') add(g, geo.hard, mat(L[3]), 0, 3.3, 0);
    else if (L[2] === 'cap') add(g, geo.cap, mat(L[3]), 0, 3.3, 0);
    add(g, geo.arm, coat, -0.66, 2.05, 0, -0.12); add(g, geo.arm, coat, 0.66, 2.1, 0, 0.22);
    g.scale.setScalar(role === 'child' ? (age === 2 ? 0.26 : age === 3 ? 0.32 : 0.39) : 0.50); // human-scale
    return g;
  }
  function makeLabel(text) {
    const c = document.createElement('canvas'), g0 = c.getContext('2d'); g0.font = '600 30px system-ui,sans-serif';
    const w = Math.ceil(g0.measureText(text).width) + 32; c.width = w; c.height = 52;
    const g = c.getContext('2d'); g.font = '600 30px system-ui,sans-serif';
    g.fillStyle = 'rgba(12,16,24,.78)'; g.beginPath(); g.roundRect(0, 0, w, 52, 10); g.fill();
    g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.fillText(text, 16, 28);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
    sp.scale.set(w * 0.05, 52 * 0.05, 1); return sp;
  }

  // ---------- the documented people ----------
  const layer = new THREE.Group(); layer.name = 'Documented people (evidence counts)'; scene.add(layer);
  const persons = [], people = [];
  for (const [eid, ev] of Object.entries(EVENTS)) {
    (ev.groups || []).forEach(gr => { const n = Number(gr[2]) || 0; for (let i = 0; i < n; i++) people.push({ id: `${eid}-${gr[0]}-${i + 1}`, event: eid, role: gr[0], age: 0, name: `${gr[3]} ${i + 1} of ${n}`, home: gr[1], siteKind: gr[4], siteIndex: i, siteCount: n }); });
    const by = new Map();
    (ev.people || []).forEach(ind => { const named = typeof ind[1] === 'number' ? null : ind[1]; const role = ind[0], age = named ? 0 : ind[1], name = named || ind[2], kind = named ? ind[2] : ind[3]; const i = by.get(kind) || 0; by.set(kind, i + 1); people.push({ id: `${eid}-${role}-${i + 1}`, event: eid, role, age, name, home: ['william', 'branwen', 'child'].includes(role) ? 'farm' : null, siteKind: kind, siteIndex: i, siteCount: 1 }); });
  }
  const kindCounts = new Map();
  people.forEach(p => { if (!['police', 'bailiff', 'demolition'].includes(p.role)) { const k = p.event + '|' + p.siteKind; kindCounts.set(k, (kindCounts.get(k) || 0) + 1); } });
  people.forEach((p, idx) => {
    const home = p.home ? homeFor(p.home) : null, g = makeFigure(p.role, p.age);
    const total = ['police', 'bailiff', 'demolition'].includes(p.role) ? p.siteCount : (kindCounts.get(p.event + '|' + p.siteKind) || 1);
    const site = sitePoint(p.siteKind, p.siteIndex, total), ph = (idx * 1.618) % 6.283;
    const hx = home ? home.x : site[0], hz = home ? home.z : site[1];
    g.position.set(hx + Math.cos(ph) * (home ? 1.5 + (idx % 5) : 0), hAt(hx, hz) + 0.2, hz + Math.sin(ph) * (home ? 1.5 + (idx % 5) : 0));
    g.visible = false; // cast appears only for its own stop g.userData.person = p.id; g.userData.event = p.event; layer.add(g);
    persons.push({ ...p, group: g, home, site, phase: ph, deployed: false, walkingIn: 0, walkMs: 1, from: null, to: null, wander: { tx: hx, tz: hz, nextAt: 0, walking: false } });
  });

  // ---------- labels for the real buildings ----------
  homes.forEach(h => { if (!h.label) return; const sp = makeLabel(h.label); sp.position.set(h.x, hAt(h.x, h.z) + 5.2, h.z); scene.add(sp); });

  // ---------- institution figures: residence, pottering, and the visit to the site ----------
  const inst = [];
  N.npcs.forEach(npc => {
    const home = homes.get(npc.id); if (!home) return;
    npc.home = home;
    inst.push({ npc, home, wander: { tx: home.x, tz: home.z, nextAt: 0, walking: false, phase: Math.random() * 6.28 } });
  });
  function driveInstitution(entry, now, focal) {
    const { npc, home, wander: w } = entry;
    if (reduced) { npc.visit = [home.x, home.z]; return; }
    if (focal) {
      const ev = (window.__tl && window.__tl.events || []).find(e => e.id === (window.__tl && window.__tl.currentEventId));
      const churchStop = /church|baptis|marri|wedding|burial|grave/i.test(((ev && ev.title) || '') + ' ' + ((ev && ev.category) || ''));
      npc.visit = churchStop ? [ch[0] + 14, ch[1] + 12] : [ah[0] + 24, ah[1] + 20];
      w.walking = false; return;
    }
    // not focal: potter about the building — walk to a nearby point, pause, look about, walk again
    if (now >= w.nextAt) {
      if (w.walking) { w.walking = false; w.nextAt = now + 1800 + Math.random() * 4200; }
      else { const a = Math.random() * Math.PI * 2, r = 2.5 + Math.random() * 6.5; w.tx = home.x + Math.cos(a) * r; w.tz = home.z + Math.sin(a) * r; w.walking = true; }
    }
    npc.visit = [w.tx, w.tz];
  }

  // ---------- stop caption: the people the record gives for this stop ----------
  const cap = document.createElement('div'); cap.id = 'w3dpersoncap'; cap.hidden = true; cap.setAttribute('role', 'note'); root.append(cap);
  const style = document.createElement('style');
  style.textContent = '#w3dpersoncap{position:absolute;left:10px;top:calc(env(safe-area-inset-top) + 58px);z-index:23;max-width:min(430px,72vw);padding:6px 9px;border-radius:7px;border-left:3px solid #ffd479;background:rgba(10,14,20,.82);color:#fff;font:600 12px/1.35 system-ui,sans-serif;pointer-events:none;text-shadow:0 1px 3px #000}#w3dpersoncap small{display:block;margin-top:2px;font-weight:400;font-size:10.5px;color:#cfd8e6}#w3dPeopleDlg{box-sizing:border-box;width:min(94vw,680px);max-height:80dvh;overflow:auto;background:#151820;color:#f4f5f8;border:1px solid #8391a4;border-radius:12px;padding:16px;font:14px/1.45 system-ui,sans-serif}#w3dPeopleDlg::backdrop{background:#000a}#w3dPeopleDlg h2{margin:4px 0 8px;font-size:17px}#w3dPeopleDlg h3{margin:14px 0 4px;font-size:14px}#w3dPeopleDlg ul{padding-left:18px;margin:4px 0}#w3dPeopleDlg li{margin:0 0 6px}#w3dPeopleDlg .close{float:right;min-height:40px;background:#2b3442;color:#fff;border:1px solid #8391a4;border-radius:6px;padding:4px 10px;cursor:pointer}#w3dPeopleDlg table{border-collapse:collapse;width:100%;font-size:12px}#w3dPeopleDlg td,#w3dPeopleDlg th{border-bottom:1px solid #ffffff22;padding:4px 5px;vertical-align:top;text-align:left}';
  document.head.append(style);
  let current;
  function setCaption(id) {
    cap.hidden = true; cap.textContent = ''; return; // year + one line only; cast detail stays in Settings panel
    const ev = id && EVENTS[id];
    if (!ev) { cap.hidden = true; cap.textContent = ''; return; }
    const n = persons.filter(p => p.event === id).length;
    cap.hidden = false; cap.textContent = ev.caption + (n ? ` · ${n} figures` : ' · no figures added');
    const src = document.createElement('small'); src.textContent = 'Source: ' + ev.source; cap.append(src);
  }

  // ---------- people and residences panel ----------
  const dlg = document.createElement('dialog'); dlg.id = 'w3dPeopleDlg'; dlg.setAttribute('aria-label', 'Documented people and where the NPCs live');
  {
    const close = document.createElement('button'); close.type = 'button'; close.className = 'close'; close.textContent = 'Close'; close.onclick = () => dlg.close();
    dlg.append(close, Object.assign(document.createElement('h2'), { textContent: 'Documented people & where the NPCs live' }));
    dlg.append(Object.assign(document.createElement('p'), { textContent: 'Figures exist only where a record gives a count or names a person. People appear at the site only while the narrator is talking about their stop, then disappear. The map is 4 km × 4 km, so a real building outside it is marked at the nearest edge point in its true direction, with the distance beyond the edge.' }));
    dlg.append(Object.assign(document.createElement('h3'), { textContent: 'Residences (real buildings)' }));
    const ul = document.createElement('ul');
    N.npcs.forEach(n => { const h = homes.get(n.id); if (!h) return; ul.append(Object.assign(document.createElement('li'), { textContent: ((n.inst && (n.inst.full || n.inst.name)) || n.id) + ' — ' + h.address + (h.offKm > 0.05 ? ` · ${h.offKm.toFixed(1)} km beyond the map edge (marked at the edge point in its true direction)` : ' · on the map') })); });
    for (const [k, sp] of Object.entries(PLACES)) { const h = homes.get(k); ul.append(Object.assign(document.createElement('li'), { textContent: sp.name + ' — ' + sp.address + (h && h.offKm > 0.05 ? ` · ${h.offKm.toFixed(1)} km beyond the map edge` : ' · on the map') + '. ' + sp.basis })); }
    dlg.append(ul, Object.assign(document.createElement('h3'), { textContent: 'People by stop (evidence counts)' }));
    const tbl = document.createElement('table'), tr0 = document.createElement('tr');
    ['Stop', 'Date', 'People in the record', 'Source'].forEach(t => tr0.append(Object.assign(document.createElement('th'), { textContent: t })));
    tbl.append(tr0);
    for (const [id, ev] of Object.entries(EVENTS)) { const tr = document.createElement('tr'); [id, ev.date || '', ev.caption || '', ev.source || ''].forEach(t => tr.append(Object.assign(document.createElement('td'), { textContent: t }))); tbl.append(tr); }
    dlg.append(tbl);
  }
  root.append(dlg);
  const timer = setInterval(() => {
    const ctl = document.querySelector('#w3dctl .row.go');
    if (ctl && !document.getElementById('w3dPeopleBtn')) {
      const b = document.createElement('button'); b.type = 'button'; b.id = 'w3dPeopleBtn'; b.textContent = 'People & residences';
      b.onclick = () => { dlg.showModal(); }; ctl.append(b); clearInterval(timer);
    }
  }, 500);
  setTimeout(() => clearInterval(timer), 30000);
  const vp = [...document.querySelectorAll('#ghf-agent-footer p')].find(p => /Version 0\./.test(p.textContent));
  if (vp) vp.textContent = 'Wales in 3D · Version 0.37.1';
  root.setAttribute('data-version', '0.37.1');

  // ---------- per-person behaviour ----------
  function setDeployed(p, on) {
    if (p.deployed === on) return;
    p.deployed = on; p.group.visible = on; // disappears after its stop
    if (!on && !p.home) return;
    if (on) {
      const sx = p.site[0] + (p.phase % 1 - 0.5) * 3.5, sz = p.site[1] + ((p.phase * 0.7) % 1 - 0.5) * 3.5;
      p.from = new THREE.Vector3(sx, hAt(sx, sz) + 0.25, sz); p.to = new THREE.Vector3(p.site[0], hAt(p.site[0], p.site[1]) + 0.25, p.site[1]);
      p.group.position.copy(p.from); p.walkingIn = 1; p.walkMs = 900 + (p.phase % 1) * 1100; p.walkStart = performance.now(); p.wander.walking = false;
    } else {
      p.wander.tx = p.home.x; p.wander.tz = p.home.z; p.wander.walking = false; p.wander.nextAt = 0;
      p.group.position.set(p.home.x + Math.cos(p.phase) * 2, hAt(p.home.x, p.home.z) + 0.2, p.home.z + Math.sin(p.phase) * 2);
      p.walkingIn = 0;
    }
  }
  function stepPerson(p, now, dt) {
    const g = p.group;
    if (p.deployed) {
      if (p.walkingIn) {
        const t = Math.min(1, (now - p.walkStart) / p.walkMs), e = t * t * (3 - 2 * t);
        g.position.lerpVectors(p.from, p.to, e); g.position.y += Math.sin(t * Math.PI * 6) * (1 - t) * 0.18;
        g.rotation.y = Math.atan2(p.to.x - p.from.x, p.to.z - p.from.z);
        if (t >= 1) { p.walkingIn = 0; g.position.copy(p.to); }
      } else {
        g.position.x = p.site[0] + Math.sin(now / 2600 + p.phase) * 0.12;
        g.position.z = p.site[1] + Math.cos(now / 3100 + p.phase) * 0.12;
        g.position.y = hAt(g.position.x, g.position.z) + 0.25 + (reduced ? 0 : Math.sin(now / 800 + p.phase) * 0.03);
        const fx = ah[0] - g.position.x, fz = ah[1] - g.position.z;
        if (Math.hypot(fx, fz) > 1) g.rotation.y = Math.atan2(fx, fz);
      }
      return;
    }
    if (!p.home) return;
    if (reduced) { g.position.x = p.home.x; g.position.z = p.home.z; g.position.y = hAt(g.position.x, g.position.z) + 0.2; return; }
    const w = p.wander;
    if (now >= w.nextAt) {
      if (w.walking) { w.walking = false; w.nextAt = now + 1400 + Math.random() * 3600; }
      else { const a = Math.random() * Math.PI * 2, r = 2 + Math.random() * 6; w.tx = p.home.x + Math.cos(a) * r; w.tz = p.home.z + Math.sin(a) * r; w.walking = true; }
    }
    let moving = false;
    if (w.walking) {
      const dx = w.tx - g.position.x, dz = w.tz - g.position.z, d = Math.hypot(dx, dz);
      if (d < 0.22) { w.walking = false; w.nextAt = now + 1400 + Math.random() * 3600; }
      else { const step = Math.min(d, 0.95 * dt); g.position.x += dx / d * step; g.position.z += dz / d * step; g.rotation.y = Math.atan2(dx, dz); moving = true; }
    } else { g.rotation.y += Math.sin(now / 2300 + p.phase) * 0.0014; }
    g.position.y = hAt(g.position.x, g.position.z) + 0.2 + (moving ? Math.abs(Math.sin(now / 190 + p.phase)) * 0.1 : 0.02 + Math.sin(now / 900 + p.phase) * 0.025);
  }

  let lastT = 0;
  function tick(now) {
    requestAnimationFrame(tick);
    const dt = lastT ? Math.min(0.1, (now - lastT) / 1000) : 0.016; lastT = now;
    const id = (window.__tl && window.__tl.on) ? window.__tl.currentEventId : null;
    if (id !== current) { current = id; persons.forEach(p => setDeployed(p, p.event === current)); setCaption(current); }
    for (const p of persons) stepPerson(p, now, dt);
    const focal = (window.__tl && window.__tl.on) ? N.activeInstitution : null;
    for (const e of inst) driveInstitution(e, now, e.npc.id === focal);
  }
  requestAnimationFrame(tick);
  window.__w3dPeople = { persons, homes, EVENTS, PLACES, get current() { return current; } };
})().catch(e => console.warn('documented people layer:', e));
