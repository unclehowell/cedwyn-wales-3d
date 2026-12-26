// Wales 3D v0.39.0 — exploded map sandwich (owner 26 Dec 2026).
// One terrain/map plane per identified map, stacked earliest (bottom) to
// latest (top), aligned on St Dochdwy's church with a virtual pole.
// Planes are schematic redraws from the owner's uploaded photographs,
// labelled estimate: they are NOT georeferenced scans and must not be
// measured. Alignment confidence: tithe geometry RMS 6.8 m on 7 control
// points, church residual 5.6 m (tour changelog v0.2.1). Church phases:
// medieval church immediately south of present church, demolished 1820;
// replacement church; present church consecrated 1866 east of former site
// (Heneb GGAT00075s / Coflein NPRN 227363). The pole therefore kinks:
// pre-1820 segment offset south (estimate), 1820+ segment through the
// present church anchor.
const MAPS = [
  { id:'stewart1824', year:1824, label:'1824 Stewart survey plan 19 · Cedfin/Tŷ Mawr', note:'Blue parcels, River Ely, Village of Landough. EV-0211/EV-2516.', col:'#7fb3d5', parcels:['8','10','11','16','20','21','22','25','28','35','40','45','54','55'] },
  { id:'tithe1841', year:1841, label:'c.1841 tithe copy D/D Xif 61/13/1 · Village of Landough, Great House Farm', note:'Blue west/south, pink north/east, red village plots, green woods. Pencil “of Tithe map 1812?” — tithe maps post-1836, so 1812 unproved/misread; Llandough tithe 1841, Llandough parish 1843. Parcels to 126, River Ely uncoloured.', col:'#8fb6d9', parcels:['30','42','70','76','78','83','95','102','108','122','124','126'] },
  { id:'glebe1890', year:1890, label:'1890 glebe indenture plan 27651 · OS 160/162/163', note:'ECE/6/3/372, 1 Mar 1890. 160 2a1r34p + 162 2a1r28p + 163 2a2r20p = 7.51 acres.', col:'#a9cce3', parcels:['160\n2.1.34','162\n2.1.28','163\n2.2.20'] },
  { id:'os25', year:1900, label:'OS 25-inch · Ty-mawr 70/71/72 (edition undated in screenshot)', note:'NLS 25-inch England & Wales 1841–1952. 70=1.334, 71=1.577, 72=.923 acres.', col:'#f5e6c8', parcels:['45\n1.670','70\n1.334','71\n1.577','72\n.923'] },
  { id:'os25k', year:1937, label:'OS 1:25,000 1937–1961 · NLS georeferenced', note:'Screenshot over ESRI World Image; exact sheet year unread.', col:'#e8dcc0', parcels:['Ty-mawr','Church','Leckwith Rd'] },
  { id:'pink1939', year:1939, label:'1939 DBDT/123/7 · pink 5.30 acres, John Williams', note:'EV-0023. Witness H. R. Homer, Lloyds Bank Cardiff (reading). House not included.', col:'#f2a7bb', parcels:['PINK\n5.30 ac','Ty-mawr','Church','Llandough Farm'] },
  { id:'redoutline', year:1970, label:'Red-outline plan · Ty mawr 70=.800, 46=2.500 (undated)', note:'Parcel 70 shrunk from 1.334 (OS 25-inch) to .800: later subdivision, date unproved.', col:'#f6c9c9', parcels:['46\n2.500','70\n.800','Ty mawr','St Dochdwy'] },
  { id:'lidar2022', year:2022, label:'2020–22 Welsh Government LiDAR · DataMapWales DTM/DSM (OGL)', note:'White polygon in owner screenshot = missing/unrendered LiDAR segments, base-map streets showing through — not a structure. Giant structures suspected/unproved; terrain is valleys, quarries, field boundaries. Settling: labelled DTM hillshade at fixed coordinates + Heneb HER search.', col:'#9ccc65', parcels:['DTM\nbare earth','DSM\n+buildings','WHITE =\nno-data','Ely valley','Dinas Powys','Llandough'] },
  { id:'wa231076', year:1989, label:'WA231076 title plan · subdivided plots', note:'Title first registered 30 Nov 1982; plan shows later plot titles WA74–WA81….', col:'#a9dfbf', parcels:['WA76722','WA76113','WA75670','WA764515','WA747028','WA748086'] },
];
const CHURCH_UV = [0.42, 0.62];
function texture(THREE, m, i) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 768;
  const g = c.getContext('2d');
  g.fillStyle = '#f7f1de'; g.fillRect(0,0,1024,768);
  g.strokeStyle = '#8a7a55'; g.lineWidth = 6; g.strokeRect(14,14,996,740);
  // River Ely along the north
  g.strokeStyle = '#5b8db8'; g.lineWidth = 34; g.beginPath();
  g.moveTo(60,150); g.bezierCurveTo(360,60,620,190,760,110); g.bezierCurveTo(860,55,940,150,970,260); g.stroke();
  g.fillStyle = '#33566e'; g.font = '700 26px Georgia,serif'; g.fillText('THE RIVER ELY', 430, 105);
  // roads
  g.strokeStyle = '#b09a6a'; g.lineWidth = 10; g.beginPath();
  g.moveTo(120,740); g.bezierCurveTo(300,560,430,500,1024,430); g.stroke();
  g.beginPath(); g.moveTo(430,768); g.lineTo(470,300); g.stroke();
  // parcels: deterministic field pattern, schematic only
  const cols = 4, rows = Math.ceil(m.parcels.length / cols);
  m.parcels.forEach((p, k) => {
    const x = 90 + (k % cols) * 215, y = 190 + Math.floor(k / cols) * (430 / Math.max(rows,1));
    const w = 195, h = 400 / Math.max(rows,1);
    g.fillStyle = m.col; g.globalAlpha = 0.55 + (k % 3) * 0.15;
    g.beginPath(); g.moveTo(x, y+18); g.lineTo(x+w-24, y); g.lineTo(x+w, y+h-20); g.lineTo(x+26, y+h); g.closePath(); g.fill();
    g.globalAlpha = 1; g.strokeStyle = '#5d5340'; g.lineWidth = 2; g.stroke();
    g.fillStyle = '#26303a'; g.font = '700 24px Georgia,serif'; g.textAlign = 'center';
    p.split('\n').forEach((line, li) => g.fillText(line, x + w/2, y + h/2 + li*28 - 8));
    g.textAlign = 'left';
  });
  if (m.id==='lidar2022') { g.fillStyle='#ffffff'; g.globalAlpha=.92; g.beginPath(); g.moveTo(430,300); g.lineTo(560,250); g.lineTo(640,360); g.lineTo(600,520); g.lineTo(470,560); g.lineTo(410,430); g.closePath(); g.fill(); g.globalAlpha=1; g.strokeStyle='#c0392b'; g.lineWidth=4; g.stroke(); g.fillStyle='#c0392b'; g.font='700 24px Georgia,serif'; g.fillText('WHITE = missing LiDAR / base map', 360, 610); }
  if (m.id==='tithe1841') { g.fillStyle='#2e5f8a'; g.globalAlpha=.45; g.fillRect(70,300,380,360); g.fillStyle='#d98c8c'; g.fillRect(560,180,400,300); g.fillStyle='#c0392b'; g.globalAlpha=.8; g.fillRect(600,430,90,70); g.globalAlpha=1; g.fillStyle='#26303a'; g.font='700 24px Georgia,serif'; g.fillText('BLUE west · PINK east · RED village', 300, 700); }
  // church cross at the alignment point
  const cx = CHURCH_UV[0]*1024, cy = (1-CHURCH_UV[1])*768;
  g.strokeStyle = '#7b241c'; g.lineWidth = 7; g.beginPath();
  g.moveTo(cx, cy-34); g.lineTo(cx, cy+34); g.moveTo(cx-24, cy-10); g.lineTo(cx+24, cy-10); g.stroke();
  g.fillStyle = '#7b241c'; g.font = '700 24px Georgia,serif'; g.fillText("St Dochdwy's", cx+34, cy+8);
  g.fillStyle = '#26303a'; g.font = '700 30px Georgia,serif'; g.fillText(m.label, 36, 52);
  g.font = 'italic 21px Georgia,serif'; g.fillText('Schematic redraw from photograph · estimate · not to be measured', 36, 728);
  g.font = '700 44px Georgia,serif'; g.fillText('N ↑', 920, 70);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
function boot() {
  const W = window.__w3d, root = document.getElementById('w3d');
  if (!W || !root || !W.world?.anchors?.church) return false;
  const { THREE, scene, camera, hAt } = W;
  const [chx, chz] = W.world.anchors.church;
  const baseY = (hAt ? hAt(chx, chz) : 0) + 8;
  const group = new THREE.Group(); group.name = 'map-sandwich'; scene.add(group);
  const PW = 1150, PH = 860;
  const centreX = chx - (CHURCH_UV[0]-0.5)*PW, centreZ = chz + (CHURCH_UV[1]-0.5)*PH;
  const planes = [...MAPS].sort((a,b)=>a.year-b.year).map((m, i) => {
    const mat = new THREE.MeshBasicMaterial({ map: texture(THREE, m, i), transparent: true, opacity: 0.4, side: THREE.DoubleSide, depthWrite: false });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), mat);
    mesh.rotation.x = -Math.PI/2;
    mesh.position.set(centreX, baseY + i*30, centreZ);
    mesh.renderOrder = 20 + i; mesh.name = 'map-layer-' + m.id;
    group.add(mesh);
    return { ...m, mesh, i };
  });
  // virtual pole: 1820+ through present church; pre-1820 offset south (estimate)
  const poleMat = new THREE.MeshBasicMaterial({ color: 0xffe9a8 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 260, 10), poleMat);
  pole.position.set(chx, baseY + 110, chz); pole.name = 'church-pole-1820-plus'; group.add(pole);
  const oldMat = new THREE.MeshBasicMaterial({ color: 0xe67e22 });
  const oldPole = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 90, 10), oldMat);
  oldPole.position.set(chx - 4, baseY - 30, chz + 20); oldPole.name = 'church-pole-pre-1820-estimate'; group.add(oldPole);
  const kink = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 30, 8), oldMat);
  kink.position.set(chx - 2, baseY + 4, chz + 10); kink.rotation.x = 0.7; group.add(kink);

  // multiselector
  const style = document.createElement('style');
  style.textContent = `#w3dSandwich{position:absolute;left:10px;top:64px;z-index:45;background:rgba(10,16,26,.88);color:#eef;border:1px solid #3a4a61;border-radius:12px;padding:10px 12px;font:600 12px system-ui,sans-serif;max-width:min(340px,86vw)}
  #w3dSandwich[hidden]{display:none!important}
  #w3dSandwich .w3dSandwichHead{display:flex;align-items:center;gap:8px;margin:0 0 6px}
  #w3dSandwich h3{margin:0;font-size:13px;flex:1}
  #w3dSandwichClose{flex:none;width:52px;height:52px;min-width:52px;min-height:52px;font-size:26px;line-height:1;border-radius:12px;background:#2b3648;color:#fff;border:1px solid #6a7a94;cursor:pointer;-webkit-tap-highlight-color:transparent}
  #w3dSandwichClose:focus-visible,#w3dSandwichOpen:focus-visible{outline:3px solid #ffe9a8;outline-offset:2px}
  #w3dSandwichOpen{position:absolute;left:10px;top:64px;z-index:45;min-width:48px;min-height:48px;padding:12px 16px;border-radius:999px;background:rgba(10,16,26,.88);color:#eef;border:1px solid #3a4a61;font:600 13px system-ui,sans-serif;cursor:pointer}
  #w3dSandwichOpen[hidden]{display:none!important}
  #w3dSandwich label{display:flex;gap:6px;align-items:flex-start;margin:5px 0;cursor:pointer}
  #w3dSandwich .note{font-weight:400;opacity:.85;margin:6px 0 0} #w3dSandwich button{background:#2b3648;color:#eef;border:1px solid #4a5870;border-radius:6px;padding:2px 7px;cursor:pointer}
  #w3dSandwich .w3dSandwichHead button{background:#2b3648}
  #w3dSandwich .active{color:#ffe9a8}`;
  document.head.append(style);
  const panel = document.createElement('div'); panel.id = 'w3dSandwich';
  panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Map layers');
  const head = document.createElement('div'); head.className = 'w3dSandwichHead';
  const title = document.createElement('h3'); title.textContent = 'Map layers · exploded sandwich (earliest ↓)';
  const closeBtn = document.createElement('button');
  closeBtn.id = 'w3dSandwichClose'; closeBtn.type = 'button'; closeBtn.textContent = '✕';
  closeBtn.title = 'Close map layers'; closeBtn.setAttribute('aria-label', 'Close map layers');
  head.append(title, closeBtn); panel.append(head);
  const openBtn = document.createElement('button');
  openBtn.id = 'w3dSandwichOpen'; openBtn.type = 'button'; openBtn.textContent = 'Map layers';
  openBtn.title = 'Open map layers'; openBtn.setAttribute('aria-label', 'Open map layers');
  openBtn.hidden = true;
  function setPanelOpen(open) {
    panel.hidden = !open; openBtn.hidden = open;
    root.dataset.mapPanel = open ? 'open' : 'closed';
    if (open) closeBtn.focus({ preventScroll: true });
  }
  closeBtn.addEventListener('click', () => setPanelOpen(false));
  openBtn.addEventListener('click', () => setPanelOpen(true));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !panel.hidden) setPanelOpen(false);
  });
  // Backdrop equivalent: a tap/click anywhere outside the panel closes it.
  document.addEventListener('pointerdown', e => {
    if (!panel.hidden && !panel.contains(e.target) && e.target !== openBtn) setPanelOpen(false);
  }, true);
  root.dataset.mapPanel = 'open';
  const boxes = planes.map(p => {
    const lab = document.createElement('label');
    const box = document.createElement('input'); box.type = 'checkbox'; box.checked = true; box.dataset.map = p.id;
    const span = document.createElement('span'); span.textContent = p.label;
    const go = document.createElement('button'); go.type = 'button'; go.textContent = 'Go';
    go.title = 'Seek tour to ' + p.year;
    go.addEventListener('click', () => {
      const tl = window.__tl; if (!tl?.events) return;
      const idx = Math.max(0, tl.events.findIndex(e => e.t >= p.year));
      tl.seekEvent(idx);
    });
    lab.append(box, span, go); panel.append(lab);
    return { box, lab, p };
  });
  const followLab = document.createElement('label');
  const follow = document.createElement('input'); follow.type = 'checkbox'; follow.checked = true;
  followLab.append(follow, document.createTextNode('Follow tour year (climb the layers)')); panel.append(followLab);
  const note = document.createElement('p'); note.className = 'note';
  note.textContent = 'Pole = St Dochdwy\u2019s. Orange kink: medieval church south of present church, demolished 1820; present church 1866. Planes are schematic estimates, not scans.';
  panel.append(note); root.append(panel, openBtn);

  let activeId = planes[0].id;
  function apply() {
    const dist = camera.position.distanceTo(new THREE.Vector3(chx, baseY, chz));
    const exploded = dist > 650;
    planes.forEach(p => {
      const checked = boxes[p.i].box.checked;
      const isActive = p.id === activeId;
      p.mesh.visible = checked && (exploded || isActive || !follow.checked);
      p.mesh.material.opacity = isActive ? 0.94 : 0.38;
      p.mesh.position.y = baseY + (exploded ? p.i*30 : (isActive ? 4 : p.i*30));
      boxes[p.i].lab.classList.toggle('active', isActive);
    });
    pole.visible = oldPole.visible = kink.visible = true;
    root.dataset.mapSandwich = planes.filter(p => p.mesh.visible).map(p => p.id).join(',');
    root.dataset.mapActive = activeId;
    root.dataset.mapExploded = exploded ? '1' : '0';
  }
  boxes.forEach(({ box }) => box.addEventListener('change', apply));
  follow.addEventListener('change', apply);
  setInterval(() => {
    if (follow.checked) {
      const y = window.__tl?.currentYear;
      if (y != null) {
        let cur = planes[0];
        planes.forEach(p => { if (y >= p.year) cur = p; });
        activeId = cur.id;
      }
    }
    apply();
  }, 700);
  const vp = [...document.querySelectorAll('#ghf-agent-footer p')].find(p => /Version 0\./.test(p.textContent));
  if (vp) vp.textContent = 'Wales in 3D · Version 0.39.0';
  root.setAttribute('data-version', '0.39.0');
  window.__w3dSandwich = { maps: MAPS, planes, panel, close: () => setPanelOpen(false),
    open: () => setPanelOpen(true), get active() { return activeId; },
    setActive(id) { activeId = id; follow.checked = false; apply(); } };
  apply();
  return true;
}
const iv = setInterval(() => { try { if (boot()) clearInterval(iv); } catch (e) { clearInterval(iv); console.warn('map sandwich:', e); } }, 300);
setTimeout(() => clearInterval(iv), 60000);
