// Wales 3D v0.40.0 — real map layers on the terrain (owner 26 Dec 2026).
// The green contoured terrain is the base level. Every layer above it is
// the owner's actual uploaded map photograph (cropped of phone/browser
// chrome), draped over the terrain and aligned on St Dochdwy's church,
// with each parcel picked out in a different fluorescent colour.
// Zooming out explodes the stack so every map is visible at once.
// Selecting a layer (top-left map icon dropdown) drops it onto the
// terrain stack and pushes every layer above it far up out of sight.
// Alignment is by church anchor + estimated scale: photographs, not
// georeferenced scans — do not measure from them.
import { MAP_IMAGES } from './maps-data.js?v=0.40.0';

const FLUORO = [0x39ff14,0xff10f0,0x00e5ff,0xffe600,0xff6d00,0x7c4dff,0x00ffa3,0xff1744,0x76ff03,0x18ffff,0xffea00,0xd500f9,0x64dd17,0x00b0ff,0xff3d00,0xaeea00];
// parcels: [u,v] polygons in cropped-image space (v from top), traced
// approximately from the visible parcel boundaries in each photograph.
const MAPS = [
 { id:'stewart1824', year:1824, label:'1824 Stewart survey plan 19 · Cedfin/Tŷ Mawr', width:1500, church:[.63,.68], parcels:[
   [[.06,.38],[.17,.34],[.18,.48],[.08,.52]],[[.17,.34],[.30,.30],[.31,.45],[.18,.48]],
   [[.30,.30],[.42,.30],[.42,.44],[.31,.45]],[[.42,.30],[.54,.33],[.53,.46],[.42,.44]],
   [[.18,.48],[.31,.45],[.32,.58],[.20,.60]],[[.31,.45],[.42,.44],[.43,.57],[.32,.58]],
   [[.42,.44],[.53,.46],[.52,.58],[.43,.57]],[[.53,.46],[.72,.40],[.74,.55],[.52,.58]],
   [[.08,.52],[.20,.60],[.19,.72],[.09,.68]],[[.20,.60],[.32,.58],[.33,.72],[.19,.72]],
   [[.32,.58],[.43,.57],[.44,.73],[.33,.72]],[[.43,.57],[.52,.58],[.52,.72],[.44,.73]],
   [[.74,.28],[.90,.30],[.88,.48],[.74,.55]],[[.52,.58],[.64,.60],[.63,.72],[.52,.72]] ]},
 { id:'tithe1841', year:1841, label:'c.1841 tithe copy D/D Xif 61/13/1 · Great House Farm', width:1700, church:[.68,.39], parcels:[
   [[.38,.10],[.52,.08],[.55,.20],[.42,.24]],[[.52,.08],[.66,.12],[.64,.24],[.55,.20]],
   [[.30,.24],[.42,.24],[.44,.36],[.32,.38]],[[.42,.24],[.55,.20],[.58,.34],[.44,.36]],
   [[.55,.20],[.64,.24],[.66,.36],[.58,.34]],[[.10,.38],[.30,.36],[.32,.52],[.14,.56]],
   [[.30,.36],[.44,.36],[.45,.52],[.32,.52]],[[.44,.36],[.58,.34],[.60,.50],[.45,.52]],
   [[.14,.56],[.32,.52],[.34,.66],[.20,.68]],[[.32,.52],[.45,.52],[.46,.66],[.34,.66]],
   [[.45,.52],[.60,.50],[.62,.64],[.46,.66]],[[.60,.50],[.72,.48],[.74,.62],[.62,.64]],
   [[.34,.70],[.58,.68],[.60,.84],[.40,.86]],[[.72,.48],[.84,.56],[.92,.72],[.78,.70]] ]},
 { id:'glebe1890', year:1890, label:'1890 glebe plan 27651 · OS 160/162/163 = 7.51 acres', width:750, church:[1.18,.42], parcels:[
   [[.16,.46],[.33,.45],[.40,.72],[.27,.78]],[[.33,.45],[.46,.38],[.52,.62],[.40,.72]],
   [[.46,.38],[.55,.30],[.68,.45],[.52,.62]] ]},
 { id:'os25', year:1900, label:'OS 25-inch · Ty-mawr 70/71/72', width:480, church:[.59,.40], parcels:[
   [[.28,.04],[.58,.02],[.60,.30],[.30,.34]],[[.10,.34],[.34,.30],[.36,.58],[.12,.62]],
   [[.60,.28],[.92,.24],[.94,.54],[.62,.58]],[[.12,.62],[.36,.58],[.38,.86],[.14,.90]] ]},
 { id:'os25k', year:1937, label:'OS 1:25,000 1937–1961 · NLS', width:520, church:[.37,.40], parcels:[
   [[.06,.10],[.34,.04],[.40,.34],[.12,.42]],[[.40,.04],[.70,.10],[.66,.40],[.40,.34]],
   [[.12,.42],[.40,.34],[.44,.66],[.16,.74]],[[.40,.34],[.66,.40],[.62,.70],[.44,.66]],
   [[.16,.74],[.44,.66],[.48,.96],[.20,.98]],[[.44,.66],[.62,.70],[.60,.98],[.48,.96]] ]},
 { id:'pink1939', year:1939, label:'1939 DBDT/123/7 · pink 5.30 acres', width:950, church:[.36,.50], parcels:[
   [[.42,.16],[.66,.10],[.86,.34],[.62,.46],[.44,.38]],[[.20,.30],[.42,.26],[.44,.48],[.24,.54]],
   [[.44,.48],[.62,.46],[.66,.62],[.46,.66]],[[.06,.46],[.24,.54],[.22,.74],[.04,.68]] ]},
 { id:'redoutline', year:1970, label:'Red-outline plan · Ty mawr 70=.800, 46=2.500', width:480, church:[.55,.71], parcels:[
   [[.34,.34],[.62,.30],[.78,.44],[.60,.60],[.38,.58]],[[.55,.02],[.92,.10],[.80,.34],[.52,.26]],
   [[.04,.40],[.34,.34],[.38,.58],[.10,.66]] ]},
 { id:'wa231076', year:1989, label:'WA231076 title plan · subdivided plots', width:560, church:[.67,.48], parcels:[
   [[.34,.16],[.52,.12],[.54,.24],[.36,.27]],[[.52,.12],[.72,.16],[.70,.28],[.54,.24]],
   [[.34,.27],[.54,.24],[.54,.34],[.35,.37]],[[.35,.37],[.54,.34],[.53,.44],[.36,.47]],
   [[.36,.47],[.53,.44],[.52,.54],[.37,.57]],[[.37,.57],[.52,.54],[.51,.64],[.38,.67]],
   [[.30,.64],[.46,.60],[.48,.72],[.33,.77]],[[.18,.74],[.36,.70],[.38,.82],[.22,.87]],
   [[.10,.84],[.30,.80],[.32,.92],[.14,.95]],[[.46,.60],[.60,.62],[.58,.76],[.48,.72]],
   [[.32,.90],[.52,.86],[.54,.97],[.36,.99]],[[.52,.76],[.66,.78],[.64,.90],[.54,.88]] ]},
 { id:'lidar2022', year:2022, label:'2020–22 LiDAR · DataMapWales DTM/DSM', width:3600, church:[.31,.39], parcels:[
   [[.04,.08],[.36,.04],[.40,.34],[.08,.40]],[[.36,.04],[.70,.08],[.66,.38],[.40,.34]],
   [[.08,.40],[.40,.34],[.44,.66],[.12,.72]],[[.40,.34],[.66,.38],[.62,.70],[.44,.66]],
   [[.12,.72],[.44,.66],[.48,.96],[.16,.98]],[[.44,.66],[.62,.70],[.60,.98],[.48,.96]] ]},
];

function boot() {
  const W = window.__w3d, root = document.getElementById('w3d');
  if (!W || !root || !W.world?.anchors?.church) return false;
  const { THREE, scene, camera, hAt } = W;
  const [chx, chz] = W.world.anchors.church;
  const terrainY = hAt ? hAt(chx, chz) : 0;
  const group = new THREE.Group(); group.name = 'map-layers'; scene.add(group);
  const loader = new THREE.TextureLoader();

  const planes = [...MAPS].sort((a,b)=>a.year-b.year).map((m, i) => {
    const img = MAP_IMAGES[m.id], PW = m.width, PH = PW * img.aspect;
    const cx = chx - (m.church[0]-0.5)*PW, cz = chz + (m.church[1]-0.5)*PH;
    const layer = new THREE.Group(); layer.position.set(cx, terrainY, cz);
    layer.name = 'map-layer-' + m.id;
    // Draped plane: segmented, vertices follow the terrain heightfield.
    const geo = new THREE.PlaneGeometry(PW, PH, 40, 30);
    geo.rotateX(-Math.PI/2);
    const pos = geo.attributes.position;
    for (let k = 0; k < pos.count; k++) {
      const wx = cx + pos.getX(k), wz = cz + pos.getZ(k);
      pos.setY(k, (hAt ? hAt(wx, wz) : terrainY) - terrainY);
    }
    geo.computeVertexNormals();
    const tex = loader.load(img.data);
    tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({
      map: tex, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 }));
    mesh.renderOrder = 20 + i; layer.add(mesh);
    // Fluorescent parcels, each a different colour, just above the map.
    const parcelGroup = new THREE.Group();
    m.parcels.forEach((poly, pi) => {
      const shape = new THREE.Shape(poly.map(([u,v]) =>
        new THREE.Vector2((u-0.5)*PW, (0.5-v)*PH)));
      const pg = new THREE.ShapeGeometry(shape); pg.rotateX(-Math.PI/2);
      const pp = pg.attributes.position;
      for (let k = 0; k < pp.count; k++) {
        const wx = cx + pp.getX(k), wz = cz + pp.getZ(k);
        pp.setY(k, (hAt ? hAt(wx, wz) : terrainY) - terrainY + 2.2);
      }
      const col = FLUORO[pi % FLUORO.length];
      const fill = new THREE.Mesh(pg, new THREE.MeshBasicMaterial({
        color: col, transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false }));
      fill.renderOrder = 40 + i; parcelGroup.add(fill);
      const pts = poly.map(([u,v]) => {
        const x = (u-0.5)*PW, z = (v-0.5)*PH;
        return new THREE.Vector3(x, (hAt ? hAt(cx+x, cz+z) : terrainY) - terrainY + 3.2, z);
      });
      pts.push(pts[0].clone());
      const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),
        new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.95 }));
      line.renderOrder = 41 + i; parcelGroup.add(line);
    });
    layer.add(parcelGroup);
    // Fluorescent edge frame so each exploded layer reads as its own map.
    const edge = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(PW, PH)),
      new THREE.LineBasicMaterial({ color: FLUORO[i % FLUORO.length] }));
    edge.rotation.x = -Math.PI/2; edge.position.y = 3; layer.add(edge);
    group.add(layer);
    return { ...m, layer, parcelGroup, i, y: 0, targetY: 0 };
  });

  // Church pole through the stack (orange kink = pre-1820 church, estimate).
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(1.4,1.4,1400,10),
    new THREE.MeshBasicMaterial({ color: 0xffe9a8 }));
  pole.position.set(chx, terrainY + 700, chz); group.add(pole);
  const oldPole = new THREE.Mesh(new THREE.CylinderGeometry(1.4,1.4,90,10),
    new THREE.MeshBasicMaterial({ color: 0xe67e22 }));
  oldPole.position.set(chx - 4, terrainY - 30, chz + 20); group.add(oldPole);

  // ---- Top-left map icon + dropdown (owner: map icon, not settings) ----
  const style = document.createElement('style');
  style.textContent = `
  #w3dmapbtn{position:absolute;left:calc(env(safe-area-inset-left) + 10px);top:calc(env(safe-area-inset-top) + 10px);z-index:50;
    width:52px;height:52px;border-radius:50%;border:1px solid rgba(194,216,245,.45);background:rgba(8,14,24,.88);
    color:#ffe9a8;cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 16px rgba(0,0,0,.4)}
  #w3dmapbtn svg{width:28px;height:28px}
  #w3dmapbtn:focus-visible{outline:3px solid #ffe9a8;outline-offset:2px}
  #w3d:not([data-engine="unavailable"]):has(#w3dload:not(.done)) #w3dmapbtn{display:none!important}
  #w3dmapdrop{position:absolute;left:calc(env(safe-area-inset-left) + 10px);top:calc(env(safe-area-inset-top) + 70px);z-index:50;
    background:rgba(10,16,26,.94);color:#eef;border:1px solid #3a4a61;border-radius:12px;padding:12px;
    font:600 13px system-ui,sans-serif;width:min(340px,88vw)}
  #w3dmapdrop[hidden]{display:none!important}
  #w3dmapdrop label{display:block;margin:0 0 6px}
  #w3dmapselect{width:100%;min-height:48px;background:#2b3648;color:#fff;border:1px solid #5f708c;border-radius:8px;
    padding:8px;font:600 14px system-ui,sans-serif}
  #w3dmapdrop .follow{display:flex;gap:8px;align-items:center;margin:10px 0 0;cursor:pointer;min-height:36px}
  #w3dmapdrop .note{font-weight:400;opacity:.85;margin:8px 0 0;line-height:1.35}
  #w3dyearflash{left:74px!important}`;
  document.head.append(style);
  const btn = document.createElement('button');
  btn.id = 'w3dmapbtn'; btn.type = 'button';
  btn.title = 'Map layers'; btn.setAttribute('aria-label', 'Map layers');
  btn.setAttribute('aria-haspopup', 'true'); btn.setAttribute('aria-expanded', 'false');
  btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Z"/><path d="M9 4v14M15 6v14"/></svg>';
  const drop = document.createElement('div');
  drop.id = 'w3dmapdrop'; drop.hidden = true;
  drop.setAttribute('role', 'dialog'); drop.setAttribute('aria-label', 'Map layers');
  const lab = document.createElement('label'); lab.htmlFor = 'w3dmapselect';
  lab.textContent = 'Map layer on the terrain';
  const sel = document.createElement('select'); sel.id = 'w3dmapselect';
  const optAll = document.createElement('option');
  optAll.value = 'all'; optAll.textContent = 'All layers exploded (zoom out)';
  const optNone = document.createElement('option');
  optNone.value = 'none'; optNone.textContent = 'Terrain only (no map)';
  sel.append(optAll, optNone);
  planes.forEach(p => {
    const o = document.createElement('option');
    o.value = p.id; o.textContent = p.label; sel.append(o);
  });
  const followLab = document.createElement('label'); followLab.className = 'follow';
  const follow = document.createElement('input'); follow.type = 'checkbox'; follow.checked = true;
  followLab.append(follow, document.createTextNode('Follow tour year'));
  const note = document.createElement('p'); note.className = 'note';
  note.textContent = 'Real uploaded maps on the terrain, parcels in fluorescent colours. ' +
    'Selecting one pushes the layers above it far up out of sight; zoom out to see the whole exploded stack. ' +
    'Aligned on St Dochdwy\u2019s church by photograph — estimate, not to be measured.';
  drop.append(lab, sel, followLab, note);
  root.append(btn, drop);
  const setOpen = open => { drop.hidden = !open; btn.setAttribute('aria-expanded', String(open)); };
  btn.addEventListener('click', () => setOpen(drop.hidden));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setOpen(false); });
  document.addEventListener('pointerdown', e => {
    if (!drop.hidden && !drop.contains(e.target) && !btn.contains(e.target)) setOpen(false);
  }, true);

  let activeId = planes[0].id, mode = 'follow'; // follow | one | all | none
  sel.addEventListener('change', () => {
    if (sel.value === 'all') mode = 'all';
    else if (sel.value === 'none') mode = 'none';
    else { mode = 'one'; activeId = sel.value; follow.checked = false; }
  });
  follow.addEventListener('change', () => { if (follow.checked) mode = 'follow'; });

  function targets() {
    const dist = camera.position.distanceTo(new THREE.Vector3(chx, terrainY, chz));
    // Zoomed right out the stack explodes; zoomed in the layers above the
    // selected one are pushed far up, practically out of sight looking up.
    const explode = THREE.MathUtils.clamp((dist - 700) / 1600, 0, 1);
    const spacing = 26 + explode * 110;
    const aboveGap = 1400 - explode * (1400 - spacing);
    const selIdx = planes.findIndex(p => p.id === activeId);
    planes.forEach(p => {
      p.layer.visible = mode !== 'none';
      if (mode === 'all') p.targetY = 8 + p.i * spacing;
      else if (p.i < selIdx) p.targetY = 8 + p.i * 13;               // stack on terrain
      else if (p.i === selIdx) p.targetY = 8 + selIdx * 13 + 6;      // selected on top of stack
      else p.targetY = 8 + selIdx * 13 + 6 + aboveGap + (p.i - selIdx - 1) * spacing;
      p.parcelGroup.visible = true;
    });
    root.dataset.mapActive = mode === 'all' ? 'all' : mode === 'none' ? 'none' : activeId;
    root.dataset.mapExploded = (mode === 'all' || explode > 0.55) ? '1' : '0';
    root.dataset.mapLayers = planes.filter(p => p.layer.visible).map(p => p.id).join(',');
  }
  // Smooth height animation toward targets (selection rises/falls, not jumps).
  (function animate() {
    requestAnimationFrame(animate);
    planes.forEach(p => {
      p.y += (p.targetY - p.y) * 0.06;
      if (Math.abs(p.targetY - p.y) < 0.05) p.y = p.targetY;
      p.layer.position.y = terrainY + p.y;
    });
  })();
  setInterval(() => {
    if (mode === 'follow') {
      const y = window.__tl?.currentYear;
      if (y != null) {
        let cur = planes[0];
        planes.forEach(p => { if (y >= p.year) cur = p; });
        activeId = cur.id;
        if (document.activeElement !== sel) sel.value = activeId;
      }
    }
    targets();
  }, 400);
  targets();
  planes.forEach(p => { p.y = p.targetY; });

  const vp = [...document.querySelectorAll('#ghf-agent-footer p')].find(p => /Version 0\./.test(p.textContent));
  if (vp) vp.textContent = 'Wales in 3D · Version 0.40.0';
  root.setAttribute('data-version', '0.40.0');
  window.__w3dSandwich = { maps: MAPS, planes, select: sel, button: btn,
    get active() { return activeId; }, get mode() { return mode; },
    setActive(id) { sel.value = id; sel.dispatchEvent(new Event('change')); targets(); },
    heights: () => planes.map(p => [p.id, Math.round(p.targetY)]) };
  return true;
}
const iv = setInterval(() => { try { if (boot()) clearInterval(iv); } catch (e) { clearInterval(iv); console.warn('map layers:', e); } }, 300);
setTimeout(() => clearInterval(iv), 60000);
