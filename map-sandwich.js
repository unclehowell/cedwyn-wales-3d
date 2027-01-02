// Wales 3D v0.71.0 — preset stack (N and higher visible) over a green terrain base, two-skewer aligned (27 Dec 2026).
// Every map is its own level: its own flattened terrain model (heightfield
// slab + skirt) with the real owner map photograph draped on it, fluorescent
// parcels and contour lines. Levels stack newest (Level 1) above oldest,
// LiDAR at the bottom, exploded apart so the side view is a sandwich and
// the top view aligns every level's house on one vertical house line.
// The pole is through the HOUSE (Tŷ Mawr anchor), not the church: the house
// stood for centuries before the church moved in 1820, so nothing kinks.
// Each photograph is house-anchored (house:[u,v] in the cropped image) with
// a calibrated width/rotation estimate — photographs, not georeferenced
// scans; do not measure from them. Opacity runs 0–1: opacity 0 peels a
// level (map + terrain) away to reveal the level below. Hiding a level
// hides its terrain model with it. Street view (paused tour) isolates the
// closest visible level; while the tour plays it overrides these controls
// and jumps to the narrated era's level.
import { MAP_IMAGES } from './maps-data.js?v=0.71.0';
import { ESTATE1990 } from './estate1990-data.js?v=0.71.0';

const FLUORO = [0x39ff14,0xff10f0,0x00e5ff,0xffe600,0xff6d00,0x7c4dff,0x00ffa3,0xff1744,0x76ff03,0x18ffff,0xffea00,0xd500f9,0x64dd17,0x00b0ff,0xff3d00,0xaeea00];
// parcels: [u,v] polygons in cropped-image space (v from top), traced
// approximately from the visible parcel boundaries in each photograph.
const MAPS = [
 { id:'stewart1824', year:1824, label:'1824 Stewart survey plan 19 · Cedfin/Tŷ Mawr', width:1500, house:[.657,.653], barn:[.697,.657], pin:{type:'church',at:[.679,.684],world:[8,56]}, rot:0, parcels:[
   [[.06,.38],[.17,.34],[.18,.48],[.08,.52]],[[.17,.34],[.30,.30],[.31,.45],[.18,.48]],
   [[.30,.30],[.42,.30],[.42,.44],[.31,.45]],[[.42,.30],[.54,.33],[.53,.46],[.42,.44]],
   [[.18,.48],[.31,.45],[.32,.58],[.20,.60]],[[.31,.45],[.42,.44],[.43,.57],[.32,.58]],
   [[.42,.44],[.53,.46],[.52,.58],[.43,.57]],[[.53,.46],[.72,.40],[.74,.55],[.52,.58]],
   [[.08,.52],[.20,.60],[.19,.72],[.09,.68]],[[.20,.60],[.32,.58],[.33,.72],[.19,.72]],
   [[.32,.58],[.43,.57],[.44,.73],[.33,.72]],[[.43,.57],[.52,.58],[.52,.72],[.44,.73]],
   [[.74,.28],[.90,.30],[.88,.48],[.74,.55]],[[.52,.58],[.64,.60],[.63,.72],[.52,.72]] ]},
 { id:'tithe1841', year:1841, label:'c.1841 tithe copy D/D Xif 61/13/1 · Great House Farm', width:1700, house:[.657,.352], pin:{type:'ely',at:[.85,.680],world:[650,-450]}, rot:0, parcels:[
   [[.38,.10],[.52,.08],[.55,.20],[.42,.24]],[[.52,.08],[.66,.12],[.64,.24],[.55,.20]],
   [[.30,.24],[.42,.24],[.44,.36],[.32,.38]],[[.42,.24],[.55,.20],[.58,.34],[.44,.36]],
   [[.55,.20],[.64,.24],[.66,.36],[.58,.34]],[[.10,.38],[.30,.36],[.32,.52],[.14,.56]],
   [[.30,.36],[.44,.36],[.45,.52],[.32,.52]],[[.44,.36],[.58,.34],[.60,.50],[.45,.52]],
   [[.14,.56],[.32,.52],[.34,.66],[.20,.68]],[[.32,.52],[.45,.52],[.46,.66],[.34,.66]],
   [[.45,.52],[.60,.50],[.62,.64],[.46,.66]],[[.60,.50],[.72,.48],[.74,.62],[.62,.64]],
   [[.34,.70],[.58,.68],[.60,.84],[.40,.86]],[[.72,.48],[.84,.56],[.92,.72],[.78,.70]] ]},
 { id:'glebe1890', year:1890, label:'1890 glebe plan 27651 · OS 160/162/163 = 7.51 acres', width:460, house:[-0.15,.30], pin:{type:'junction',at:[.785,.475],world:[645,25]}, rot:0, parcels:[
   [[.16,.46],[.33,.45],[.40,.72],[.27,.78]],[[.33,.45],[.46,.38],[.52,.62],[.40,.72]],
   [[.46,.38],[.55,.30],[.68,.45],[.52,.62]] ]},
 { id:'os25', year:1900, label:'OS 25-inch · Ty-mawr 70/71/72', width:250, house:[.280,.238], barn:[.380,.242], pin:{type:'church',at:[.288,.451],world:[8,56]}, rot:0, parcels:[
   [[.28,.04],[.58,.02],[.60,.30],[.30,.34]],[[.10,.34],[.34,.30],[.36,.58],[.12,.62]],
   [[.60,.28],[.92,.24],[.94,.54],[.62,.58]],[[.12,.62],[.36,.58],[.38,.86],[.14,.90]] ]},
 { id:'os25k', year:1937, label:'OS 1:25,000 1937–1961 · NLS', width:380, house:[.465,.344], barn:[.510,.351], pin:{type:'church',at:[.465,.442],world:[8,56]}, rot:0, parcels:[
   [[.06,.10],[.34,.04],[.40,.34],[.12,.42]],[[.40,.04],[.70,.10],[.66,.40],[.40,.34]],
   [[.12,.42],[.40,.34],[.44,.66],[.16,.74]],[[.40,.34],[.66,.40],[.62,.70],[.44,.66]],
   [[.16,.74],[.44,.66],[.48,.96],[.20,.98]],[[.44,.66],[.62,.70],[.60,.98],[.48,.96]] ]},
 { id:'pink1939', year:1939, label:'1939 DBDT/123/7 · pink 5.30 acres', width:480, house:[.453,.420], barn:[.482,.429], pin:{type:'church',at:[.450,.507],world:[8,56]}, rot:0, parcels:[
   [[.42,.16],[.66,.10],[.86,.34],[.62,.46],[.44,.38]],[[.20,.30],[.42,.26],[.44,.48],[.24,.54]],
   [[.44,.48],[.62,.46],[.66,.62],[.46,.66]],[[.06,.46],[.24,.54],[.22,.74],[.04,.68]] ]},
 { id:'redoutline', year:null, label:'Red-outline plan · Ty mawr 70=.800, 46=2.500', width:150, house:[.543,.633], barn:[.626,.660], pin:{type:'church',at:[.535,.744],world:[8,56]}, rot:0, parcels:[
   [[.34,.34],[.62,.30],[.78,.44],[.60,.60],[.38,.58]],[[.55,.02],[.92,.10],[.80,.34],[.52,.26]],
   [[.04,.40],[.34,.34],[.38,.58],[.10,.66]] ]},
 { id:'wa231076', year:1989, label:'WA231076 title plan · subdivided plots', width:220, house:[.613,.427], pin:{type:'church',at:[.635,.490],world:[8,56]}, rot:0, parcels:[
   [[.34,.16],[.52,.12],[.54,.24],[.36,.27]],[[.52,.12],[.72,.16],[.70,.28],[.54,.24]],
   [[.34,.27],[.54,.24],[.54,.34],[.35,.37]],[[.35,.37],[.54,.34],[.53,.44],[.36,.47]],
   [[.36,.47],[.53,.44],[.52,.54],[.37,.57]],[[.37,.57],[.52,.54],[.51,.64],[.38,.67]],
   [[.30,.64],[.46,.60],[.48,.72],[.33,.77]],[[.18,.74],[.36,.70],[.38,.82],[.22,.87]],
   [[.10,.84],[.30,.80],[.32,.92],[.14,.95]],[[.46,.60],[.60,.62],[.58,.76],[.48,.72]],
   [[.32,.90],[.52,.86],[.54,.97],[.36,.99]],[[.52,.76],[.66,.78],[.64,.90],[.54,.88]] ]},
 { id:'estate1990', year:1990, label:'1990 Great House Farm redevelopment site · GGAT Fig.1, 92/00671, scale-bar mismatch flagged', width:550, house:[.500,.470], pin:{type:'church',at:[.485,.585],world:[8,56]}, rot:0, parcels:[] },
 { id:'lidar2022', year:2022, label:'2022 LiDAR 1 m DSM hillshade · DataMapWales OGL v3.0 (ST1673 flown 1 Apr 2022)', width:2000, house:[.4985,.497], pin:{type:'ely',at:[.8235,.272],world:[650,-450]}, rot:0, parcels:[
   [[.04,.08],[.36,.04],[.40,.34],[.08,.40]],[[.36,.04],[.70,.08],[.66,.38],[.40,.34]],
   [[.08,.40],[.40,.34],[.44,.66],[.12,.72]],[[.40,.34],[.66,.38],[.62,.70],[.44,.66]],
   [[.12,.72],[.44,.66],[.48,.96],[.16,.98]],[[.44,.66],[.62,.70],[.60,.98],[.48,.96]] ]},
];
const H3_SUMMARY = {"stewart1824": {"res": 10, "cells": 92, "edge": 65.9, "pierce": [["Farmhouse centre", "8b19586b038bfff", "8c19586b038b7ff"], ["Barn west", "8b19586b02a4fff", "8c19586b02a43ff"], ["Church", "8b19586b0212fff", "8c19586b02125ff"], ["Ely U-bend", "8b19586b0a1bfff", "8c19586b0a1bdff"]]}, "tithe1841": {"res": 10, "cells": 196, "edge": 65.9, "pierce": [["Farmhouse centre", "8b19586b038bfff", "8c19586b038b7ff"], ["Barn west", "8b19586b02a4fff", "8c19586b02a43ff"], ["Church", "8b19586b0212fff", "8c19586b02125ff"], ["Ely U-bend", "8b19586b0a1bfff", "8c19586b0a1bdff"]]}, "glebe1890": {"res": 11, "cells": 188, "edge": 24.9, "pierce": [["Farmhouse centre", "8b19586b038bfff", "8c19586b038b7ff"], ["Barn west", "8b19586b02a4fff", "8c19586b02a43ff"], ["Church", "8b19586b0212fff", "8c19586b02125ff"], ["Ely U-bend", "8b19586b0a1bfff", "8c19586b0a1bdff"]]}, "os25": {"res": 12, "cells": 253, "edge": 9.4, "pierce": [["Farmhouse centre", "8b19586b038bfff", "8c19586b038b7ff"], ["Barn west", "8b19586b02a4fff", "8c19586b02a43ff"], ["Church", "8b19586b0212fff", "8c19586b02125ff"], ["Ely U-bend", "8b19586b0a1bfff", "8c19586b0a1bdff"]]}, "os25k": {"res": 11, "cells": 183, "edge": 24.9, "pierce": [["Farmhouse centre", "8b19586b038bfff", "8c19586b038b7ff"], ["Barn west", "8b19586b02a4fff", "8c19586b02a43ff"], ["Church", "8b19586b0212fff", "8c19586b02125ff"], ["Ely U-bend", "8b19586b0a1bfff", "8c19586b0a1bdff"]]}, "pink1939": {"res": 11, "cells": 303, "edge": 24.9, "pierce": [["Farmhouse centre", "8b19586b038bfff", "8c19586b038b7ff"], ["Barn west", "8b19586b02a4fff", "8c19586b02a43ff"], ["Church", "8b19586b0212fff", "8c19586b02125ff"], ["Ely U-bend", "8b19586b0a1bfff", "8c19586b0a1bdff"]]}, "redoutline": {"res": 11, "cells": 51, "edge": 24.9, "pierce": [["Farmhouse centre", "8b19586b038bfff", "8c19586b038b7ff"], ["Barn west", "8b19586b02a4fff", "8c19586b02a43ff"], ["Church", "8b19586b0212fff", "8c19586b02125ff"], ["Ely U-bend", "8b19586b0a1bfff", "8c19586b0a1bdff"]]}, "wa231076": {"res": 11, "cells": 257, "edge": 24.9, "pierce": [["Farmhouse centre", "8b19586b038bfff", "8c19586b038b7ff"], ["Barn west", "8b19586b02a4fff", "8c19586b02a43ff"], ["Church", "8b19586b0212fff", "8c19586b02125ff"], ["Ely U-bend", "8b19586b0a1bfff", "8c19586b0a1bdff"]]}, "estate1990": {"res": 11, "cells": 163, "edge": 24.9, "pierce": [["Farmhouse centre", "8b19586b038bfff", "8c19586b038b7ff"], ["Barn west", "8b19586b02a4fff", "8c19586b02a43ff"], ["Church", "8b19586b0212fff", "8c19586b02125ff"], ["Ely U-bend", "8b19586b0a1bfff", "8c19586b0a1bdff"]]}, "lidar2022": {"res": 10, "cells": 288, "edge": 65.9, "pierce": [["Farmhouse centre", "8b19586b038bfff", "8c19586b038b7ff"], ["Barn west", "8b19586b02a4fff", "8c19586b02a43ff"], ["Church", "8b19586b0212fff", "8c19586b02125ff"], ["Ely U-bend", "8b19586b0a1bfff", "8c19586b0a1bdff"]]}};
const RELIEF = 0.14;          // flattened relief while levels form the sandwich
const DEFAULT_GAP = 70; // v0.69 visibly exploded by default // nicely exploded sandwich from the side by default        // minimal sandwich expansion on load: stack sits close to the green ground
const clamp01 = v => Math.max(0, Math.min(1, v));

function boot() {
  const W = window.__w3d, root = document.getElementById('w3d');
  if (!W || !root || !W.world?.anchors?.tymawr) return false;
  const { THREE, scene, camera, controls, hAt } = W;
  const [hx, hz] = W.world.anchors.tymawr;
  const houseY = hAt ? hAt(hx, hz) : 0;
  const group = new THREE.Group(); group.name = 'map-layers'; scene.add(group);
  const loader = new THREE.TextureLoader();
  const phone = matchMedia('(max-width: 700px)').matches;

  const state = {
    gap: DEFAULT_GAP, contours: W.state?.contours !== false,
    streetLevel: null, tourLevelId: null, selectedId: null, railTargetId: null, tourTouched: false, groupY: 0, groupTargetY: 0, baseMode: 'green', presetId: null, polesShown: false,
  };

  // Owner 28 Dec: maps ordered 1 = top to 9 = bottom, newest on top
  // (2022 LiDAR is 1, 1824 Stewart is 9; undated red-outline sits by its
  // c.1950 position). Level number = position in this order.
  const ordered = [...MAPS].sort((a, b) => (b.year ?? 1950) - (a.year ?? 1950));

  // Chronological order (oldest = toggle 1 / 12 o'clock) for the left rail
  // and the clock-position year overlays. Undated red-outline sits after 1939.
  const chrono = [...MAPS].sort((a,b)=>(a.year??1950)-(b.year??1950));
  const chronoIdx = id => chrono.findIndex(m=>m.id===id);
  const planes = ordered.map((m, i) => {
    const img = MAP_IMAGES[m.id] || (m.id==='estate1990' ? ESTATE1990 : null);
    // Two-skewer similarity solve: house pin -> house anchor, second pin
    // (Ely bend / church / junction) -> its world offset. Scale AND rotation
    // come from that vector, so fading between levels keeps house, church,
    // barn/courtyard and the Ely U-bend registered. Photograph estimate.
    const du = m.pin.at[0]-m.house[0], dv = (m.pin.at[1]-m.house[1])*img.aspect;
    let PW = Math.hypot(m.pin.world[0],m.pin.world[1]) / Math.hypot(du,dv);
    let rot = Math.atan2(dv,du) - Math.atan2(m.pin.world[1],m.pin.world[0]);
    // Owner 29 Dec: skewer through the farmhouse on every map; the barn
    // east of it is the second anchor (world offset 28 m east, 4 m south
    // of the farmhouse, measured on the OS 25-inch). Where the barn range
    // is drawn, solve scale+rotation by least squares over house, barn
    // and church so no single photograph pin can twist the layer.
    // Barn not separately drawn on tithe1841/glebe1890/wa231076/lidar2022:
    // those keep church/Ely/junction as secondary anchor, not guessed.
    if (m.barn) {
      const zs = [[m.barn[0]-m.house[0], (m.barn[1]-m.house[1])*img.aspect], [du, dv]];
      const ts = [[28, 4], m.pin.world];
      let nr = 0, ni = 0, den = 0;
      zs.forEach((z, k) => { const t = ts[k];
        nr += t[0]*z[0] + t[1]*z[1]; ni += t[1]*z[0] - t[0]*z[1]; den += z[0]*z[0] + z[1]*z[1]; });
      const wr = nr/den, wi = ni/den;
      PW = Math.hypot(wr, wi); rot = -Math.atan2(wi, wr);
      m.alignResiduals = zs.map((z, k) => Math.hypot(wr*z[0]-wi*z[1]-ts[k][0], wi*z[0]+wr*z[1]-ts[k][1]));
    }
    const PH = PW * img.aspect;
    // Layer origin is the house itself, on every level: the house in each
    // photograph is placed exactly over the house anchor, so the vertical
    // house line passes through every level's house. No church kink.
    // Image v runs top-to-bottom and local +z is south, so the house point
    // in the photograph is at ((u-.5)PW, (v-.5)PH); the mesh offset must be
    // the negative of that or the house misses the skewer by 2(v-.5)PH
    // (owner 28 Dec: maps did not align — he was right, up to ~660 m).
    const ox = -(m.house[0] - 0.5) * PW, oz = -(m.house[1] - 0.5) * PH;
    const layer = new THREE.Group();
    layer.name = 'map-level-' + m.id;
    layer.position.set(hx, houseY, hz);
    layer.rotation.y = rot;
    layer.scale.y = RELIEF;
    // Sample the real heightfield at the world point a local point lands on.
    const cos = Math.cos(rot), sin = Math.sin(rot);
    const sampleY = (lx, lz) => {
      const wx = hx + lx * cos + lz * sin, wz = hz - lx * sin + lz * cos;
      return (hAt ? hAt(wx, wz) : houseY) - houseY;
    };

    // --- this level's own terrain model (flattened slab + skirt) ---
    const segX = phone ? 36 : 52, segZ = Math.max(18, Math.round(segX * PH / PW));
    const geo = new THREE.PlaneGeometry(PW, PH, segX, segZ);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position, colours = new Float32Array(pos.count * 3);
    const cLow = new THREE.Color(0x3f6b35), cMid = new THREE.Color(0x6d8a45),
          cHigh = new THREE.Color(0x9a8a5e), tmpC = new THREE.Color();
    let hMin = Infinity, hMax = -Infinity;
    const heights = new Float32Array(pos.count);
    for (let k = 0; k < pos.count; k++) {
      const y = sampleY(ox + pos.getX(k), oz + pos.getZ(k));
      heights[k] = y; pos.setY(k, y);
      if (y < hMin) hMin = y; if (y > hMax) hMax = y;
    }
    for (let k = 0; k < pos.count; k++) {
      const t = hMax > hMin ? (heights[k] - hMin) / (hMax - hMin) : 0.5;
      tmpC.copy(t < 0.55 ? cLow.clone().lerp(cMid, t / 0.55) : cMid.clone().lerp(cHigh, (t - 0.55) / 0.45));
      colours.set([tmpC.r, tmpC.g, tmpC.b], k * 3);
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colours, 3));
    geo.computeVertexNormals();
    const terrainMaterial = new THREE.MeshStandardMaterial({
      vertexColors: true, roughness: 0.95, metalness: 0, side: THREE.DoubleSide,
      transparent: true, opacity: 1, depthWrite: false });
    const terrain = new THREE.Mesh(geo, terrainMaterial); terrain.renderOrder = 10 + (8 - i) * 10; // i=0 top draws last
    terrain.position.set(ox, -0.6, oz); terrain.name = 'terrain-' + m.id;
    layer.add(terrain);
    // Skirt so each level reads as a solid model of the ground from the side.
    const skirtPts = [];
    const edgeAt = (u, v) => [ox + (u - 0.5) * PW, oz + (v - 0.5) * PH];
    const per = [];
    for (let s = 0; s <= 24; s++) per.push(edgeAt(s / 24, 0));
    for (let s = 1; s <= 24; s++) per.push(edgeAt(1, s / 24));
    for (let s = 1; s <= 24; s++) per.push(edgeAt(1 - s / 24, 1));
    for (let s = 1; s < 24; s++) per.push(edgeAt(0, 1 - s / 24));
    for (let s = 0; s < per.length; s++) {
      const [ax, az] = per[s], [bx, bz] = per[(s + 1) % per.length];
      const ay = sampleY(ax, az) - 0.6, by = sampleY(bx, bz) - 0.6, drop = 42; // local units; scaled by relief
      skirtPts.push(ax, ay, az, bx, by, bz, ax, ay - drop, az, bx, by, bz, bx, by - drop, bz, ax, ay - drop, az);
    }
    const skirtGeo = new THREE.BufferGeometry();
    skirtGeo.setAttribute('position', new THREE.Float32BufferAttribute(skirtPts, 3));
    skirtGeo.computeVertexNormals();
    const skirtMaterial = new THREE.MeshStandardMaterial({
      color: 0x4a3d2c, roughness: 1, side: THREE.DoubleSide, transparent: true, opacity: 1 });
    layer.add(new THREE.Mesh(skirtGeo, skirtMaterial));

    // --- the real map photograph, draped on this level's terrain ---
    const tex = loader.load(img.data);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = W.renderer?.capabilities?.getMaxAnisotropy?.() || 16;
    tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.generateMipmaps = true;
    // Wireframe treatment (owner 28 Dec): white in the photograph becomes
    // translucent; parcel lines, buildings and river read as bold lines in
    // this layer's colour. Retraced parcel polygons below use the same
    // colour. Layers whose photograph cannot be retraced line-by-line get
    // this white-to-translucent + coloured edge emphasis treatment —
    // flagged honestly in the changelog, not claimed as retrace.
    const LAYER_COLOURS = [0xe8eef7,0xff4fd8,0xffe600,0x39ff14,0xff6d00,0x00c853,0xff1744,0xb388ff,0xffea00];
    const layerColour = new THREE.Color(LAYER_COLOURS[i % LAYER_COLOURS.length]);
    // Owner 29 Dec 12:09: maps as originally — no tint, no white-to-
    // translucent treatment. Original photograph colours and white
    // paper intact; only the layer opacity applies.
    const mapMaterial = new THREE.MeshBasicMaterial({ map: tex, transparent: true,
      opacity: 1, depthWrite: false, side: THREE.DoubleSide,
      polygonOffset: true, polygonOffsetFactor: -2 });
    mapMaterial.userData.layerColour = layerColour;
    const mesh = new THREE.Mesh(geo, mapMaterial);
    mesh.position.set(ox, 0.5, oz); mesh.renderOrder = 11 + (8 - i) * 10; mesh.name = 'map-' + m.id;
    layer.add(mesh);

    // --- contour lines over the map (marching squares on the heightfield) ---
    const contourGroup = new THREE.Group(); contourGroup.name = 'contours-' + m.id;
    const gridN = phone ? 44 : 64, gridM = Math.max(24, Math.round(gridN * PH / PW));
    const grid = [];
    for (let j = 0; j <= gridM; j++) { grid.push([]);
      for (let i2 = 0; i2 <= gridN; i2++)
        grid[j].push(sampleY(ox + (i2 / gridN - 0.5) * PW, oz + (j / gridM - 0.5) * PH) + houseY);
    }
    const mkContours = (step, colour, opacity) => {
      const pts = [];
      const lo = Math.floor(hMin + houseY), hi = Math.ceil(hMax + houseY);
      for (let level = Math.ceil(lo / step) * step; level <= hi; level += step) {
        for (let j = 0; j < gridM; j++) for (let i2 = 0; i2 < gridN; i2++) {
          const x0 = ox + (i2 / gridN - 0.5) * PW, x1 = ox + ((i2 + 1) / gridN - 0.5) * PW;
          const z0 = oz + (j / gridM - 0.5) * PH, z1 = oz + ((j + 1) / gridM - 0.5) * PH;
          const v = [grid[j][i2], grid[j][i2 + 1], grid[j + 1][i2 + 1], grid[j + 1][i2]];
          const px = [x0, x1, x1, x0], pz = [z0, z0, z1, z1], cross = [];
          for (let e = 0; e < 4; e++) {
            const a = v[e], b = v[(e + 1) % 4];
            if ((a - level) * (b - level) < 0) {
              const t = (level - a) / (b - a);
              cross.push([px[e] + (px[(e + 1) % 4] - px[e]) * t,
                          pz[e] + (pz[(e + 1) % 4] - pz[e]) * t]);
            }
          }
          if (cross.length >= 2) {
            const y = level - houseY + 2.4;
            pts.push(cross[0][0], y, cross[0][1], cross[1][0], y, cross[1][1]);
            if (cross.length === 4) pts.push(cross[2][0], y, cross[2][1], cross[3][0], y, cross[3][1]);
          }
        }
      }
      if (!pts.length) return null;
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
      const lines = new THREE.LineSegments(g, new THREE.LineBasicMaterial({
        color: colour, transparent: true, opacity, depthWrite: false }));
      lines.renderOrder = 14 + (8 - i) * 10;
      return lines;
    };
    const cThin = mkContours(2, 0xffffff, 0.34), cBold = mkContours(10, 0xffe9a8, 0.75);
    if (cThin) contourGroup.add(cThin);
    if (cBold) contourGroup.add(cBold);
    contourGroup.visible = state.contours;
    layer.add(contourGroup);

    // --- fluorescent parcels on this level ---
    const parcelGroup = new THREE.Group();
    m.parcels.forEach((poly, pi) => {
      const shape = new THREE.Shape(poly.map(([u, v]) =>
        new THREE.Vector2(ox + (u - 0.5) * PW, -(oz + (v - 0.5) * PH))));
      const pg = new THREE.ShapeGeometry(shape); pg.rotateX(-Math.PI / 2);
      const pp = pg.attributes.position;
      for (let k = 0; k < pp.count; k++)
        pp.setY(k, sampleY(pp.getX(k), pp.getZ(k)) + 3.4);
      const col = mapMaterial.userData.layerColour.getHex();
      const fillMat = new THREE.MeshBasicMaterial({
        color: col, transparent: true, opacity: 0.004, side: THREE.DoubleSide, depthWrite: false });
      const fill = new THREE.Mesh(pg, fillMat); fill.renderOrder = 12 + (8 - i) * 10;
      fill.userData.parcelBook={mapId:m.id,year:m.year,parcelIndex:pi+1}; fill.name='parcel-'+m.id+'-'+(pi+1); parcelGroup.add(fill);
      const pts = poly.map(([u, v]) => {
        const x = ox + (u - 0.5) * PW, z = oz + (v - 0.5) * PH;
        return new THREE.Vector3(x, sampleY(x, z) + 4.6, z);
      });
      pts.push(pts[0].clone());
      const lineMat = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.95, depthWrite: false });
      // Crisp parcel edges as thin cylinders (line width is ignored by GPUs),
      // so boundaries stay sharp however far the photograph is enlarged.
      const rEdge = Math.max(0.35, PW * 0.0016);
      for (let e = 0; e < pts.length - 1; e++) {
        const a = pts[e], b = pts[e+1], len = a.distanceTo(b); if (len < 0.01) continue;
        const seg = new THREE.Mesh(new THREE.CylinderGeometry(rEdge, rEdge, len, 5), lineMat);
        seg.position.copy(a).lerp(b, 0.5);
        seg.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0), b.clone().sub(a).normalize());
        seg.renderOrder = 13 + (8 - i) * 10; parcelGroup.add(seg);
      }
      (parcelGroup.userData.mats ||= []).push([fillMat, 0.004], [lineMat, 0.95]);
    });
    layer.add(parcelGroup);

    // Edge frame + house marker at the layer origin (the house, every level).
    const edgeMat = new THREE.LineBasicMaterial({ color: mapMaterial.userData.layerColour.getHex(), transparent: true, opacity: 0.9 });
    const edge = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(PW, PH)), edgeMat);
    edge.rotation.x = -Math.PI / 2; edge.position.set(ox, 5.5, oz); layer.add(edge);
    const marker = new THREE.Group(); marker.name = 'house-marker-' + m.id;
    // Owner 28 Dec: no alternate farm/farmhouse models. Every level repeats
    // the one longstanding farmhouse (the tour stage house: 12 x 6 x 6.2 m
    // walls, pitched slate roof, chimney, barn west) at exactly the same
    // shape and size — never scaled to the map photograph.
    const markerMats=[]; const mMat = c => { const mm=new THREE.MeshStandardMaterial({ color: c, roughness: 0.95, flatShading: true, transparent:true, opacity:1, depthWrite:false }); markerMats.push(mm); return mm; };
    const mBox = (w, h, d, c) => { const g = new THREE.BoxGeometry(w, h, d);
      g.translate(0, h / 2, 0); return new THREE.Mesh(g, mMat(c)); };
    const mGable = (w, d, h, c) => { const sh = new THREE.Shape();
      sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(0, h); sh.closePath();
      const g = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false });
      g.translate(0, 0, -d / 2); return new THREE.Mesh(g, mMat(c)); };
    const mWalls = mBox(12, 6, 6.2, 0xe6dfcc); mWalls.position.y = -2;
    const mRoof = mGable(7.6, 12.8, 3.2, 0x4a4f57);
    mRoof.rotation.y = Math.PI / 2; mRoof.position.y = 4;
    const mChim = mBox(1, 3, 1, 0x8a5a44); mChim.position.set(4.5, 4, 0);
    const mBarn = mBox(8, 4, 5, 0xe6dfcc); mBarn.position.set(-10, -2, 6);
    const mBarnRoof = mGable(6, 8.6, 2, 0x4a4f57);
    mBarnRoof.rotation.y = Math.PI / 2; mBarnRoof.position.set(-10, 2, 6);
    const mRing = new THREE.Mesh(new THREE.RingGeometry(9, 11, 40),
      new THREE.MeshBasicMaterial({ color: 0xffe9a8, side: THREE.DoubleSide, transparent: true, opacity: 0.95, depthWrite: false }));
    mRing.rotation.x = -Math.PI / 2; mRing.position.y = 6;
    marker.add(mWalls, mRoof, mChim, mBarn, mBarnRoof, mRing);
    marker.rotation.y = -0.3; // same orientation as the stage farmhouse
    // Marker sits on the flattened terrain at the house; counter-scale so the
    // house glyph itself is not squashed by the relief flattening.
    marker.scale.y = 1 / RELIEF;
    layer.add(marker);
    // Crisp vector landmarks at their true world offsets, drawn only where
    // this map actually covers them: church (cross), barn/courtyard west of
    // the house, Ely U-bend (blue ring). These are the alignment silhouettes.
    const worldToLocal = ([dx,dz]) => [dx*Math.cos(rot)-dz*Math.sin(rot), dx*Math.sin(rot)+dz*Math.cos(rot)];
    const inFrame = ([dx,dz]) => { const [lx,lz]=worldToLocal([dx,dz]);
      const u=m.house[0]+lx/PW, v=m.house[1]+lz/PH; return u>=-0.02&&u<=1.02&&v>=-0.02&&v<=1.02; };
    const glyphMats = [];
    const glyph = (world, build) => { if (!inFrame(world)) return;
      const [lx,lz]=worldToLocal(world); const g=new THREE.Group();
      g.position.set(lx, sampleY(lx,lz)+7, lz); g.scale.y=1/RELIEF; g.rotation.y=-rot;
      build(g); layer.add(g); };
    const gMat = c => { const mm=new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:0.95,depthWrite:false}); glyphMats.push(mm); return mm; };
    glyph(m.pin.type==='church'?m.pin.world:[0,58], g => { const sc=10; // fixed size on every level
      const nave=new THREE.Mesh(new THREE.BoxGeometry(sc*1.5,sc*0.55,sc*0.8),gMat(0xffffff)); nave.position.y=sc*0.28;
      const roof=new THREE.Mesh(new THREE.ConeGeometry(sc*0.62,sc*0.5,4),gMat(0x334155)); roof.position.y=sc*0.8; roof.rotation.y=Math.PI/4; roof.scale.x=1.7;
      const crossV=new THREE.Mesh(new THREE.BoxGeometry(sc*0.12,sc*0.85,sc*0.12),gMat(0xffe9a8)); crossV.position.y=sc*1.25;
      const crossH=new THREE.Mesh(new THREE.BoxGeometry(sc*0.5,sc*0.12,sc*0.12),gMat(0xffe9a8)); crossH.position.y=sc*1.32;
      g.add(nave,roof,crossV,crossH); });
    /* barn glyph scrapped (owner 28 Dec): the barn is part of the one farmhouse model above */
    glyph([650,-450], g => { const ring=new THREE.Mesh(new THREE.RingGeometry(26,34,48),gMat(0xffe9a8));
      ring.rotation.x=-Math.PI/2; ring.position.y=2; g.add(ring); });
    // Year overlay at clock position round the house skewer: oldest at
    // 12 o'clock (north), next at 1, and so on — years never overlap in
    // aerial view however many levels are faded in together.
    const ci = chronoIdx(m.id), ang = ci * Math.PI / 6;
    const yearR = 95; // one standard year size/radius on every map
    const yc = document.createElement('canvas'); yc.width=512; yc.height=192;
    const yx = yc.getContext('2d');
    yx.font='900 118px system-ui,sans-serif'; yx.textAlign='center'; yx.textBaseline='middle';
    yx.lineWidth=18; yx.strokeStyle='rgba(0,0,0,0.85)';
    const ytxt = m.year==null ? 'Undated' : String(m.year);
    if (m.year==null) yx.font='900 82px system-ui,sans-serif';
    yx.strokeText(ytxt,256,100); yx.fillStyle='#ffe9a8'; yx.fillText(ytxt,256,100);
    const ytex=new THREE.CanvasTexture(yc); ytex.colorSpace=THREE.SRGBColorSpace; ytex.anisotropy=8;
    const yearMat=new THREE.MeshBasicMaterial({map:ytex,transparent:true,opacity:1,depthWrite:false,side:THREE.DoubleSide});
    const yearW=72; // standardised with the top-left year flash
    const yearMesh=new THREE.Mesh(new THREE.PlaneGeometry(yearW,yearW*0.375),yearMat);
    yearMesh.rotation.x=-Math.PI/2; yearMesh.renderOrder=90+(8-i); yearMesh.name='year-clock-'+m.id;
    yearMesh.userData.clock=[Math.sin(ang)*yearR, -Math.cos(ang)*yearR];
    group.add(yearMesh);

    group.add(layer);
    return { ...m, layer, terrain, contourGroup, parcelGroup, mapMaterial, terrainMaterial, ox, oz, rot,
      skirtMaterial, edgeMat, marker, PW, PH, i, level: i + 1,
      shown: true, userOpacity: 0, opacity: 0, y: 0, targetY: 0, relief: RELIEF, reliefTarget: RELIEF, glyphMats, markerMats, yearMesh, yearMat, chrono: ci, solvedWidth: PW, solvedRotDeg: rot*180/Math.PI };
  });

  root.dataset.alignmentResiduals = planes.map(p=>p.id+':'+(p.alignResiduals?p.alignResiduals.map(r=>r.toFixed(1)).join('/'):'pin')).join(',');
  window.__w3dAlignment = planes.map(p=>({id:p.id,year:p.year,width:Math.round(p.solvedWidth),rotDeg:Math.round(p.solvedRotDeg*10)/10,anchors:p.barn?['farmhouse','barn-range','church/ely/junction']:['farmhouse',p.pin.type],residualsM:p.alignResiduals?p.alignResiduals.map(r=>Math.round(r*10)/10):null,barnWestPin:'not held on map photograph; west skewer visual only, excluded from solve'}));
  // Vertical house line through every level's house (disappears under the
  // top house marker when viewed from directly above, as it should).
  const poleMat = new THREE.MeshBasicMaterial({ color: 0xff2d55, transparent: true, opacity: 0.95, depthTest: false });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(7, 7, 1, 14), poleMat);
  pole.name = 'house-pole'; pole.position.set(hx, houseY, hz); pole.renderOrder = 97; group.add(pole);
  // Ground ring at the skewer foot so it reads looking straight down too.
  const skewerRing = new THREE.Mesh(new THREE.RingGeometry(24, 36, 44),
    new THREE.MeshBasicMaterial({ color: 0xff2d55, side: THREE.DoubleSide, depthTest: false, transparent: true, opacity: 0.95 }));
  skewerRing.rotation.x = -Math.PI/2; skewerRing.position.set(hx, houseY + 7, hz); skewerRing.renderOrder = 97;
  skewerRing.name = 'house-skewer-ring'; group.add(skewerRing);
  // Second skewer through the Ely U-bend apex, same stack height.
  // Owner 29 Dec 23:22: thick cylinder skewer (toilet-roll tube) through
  // the peak/island of the Ely U-bend on all maps, river around it.
  // Anchor world offset [650,-450] is the held U-bend pin (tithe/LiDAR);
  // maps whose extent does not reach it are not pierced and not guessed.
  const elyPoleMat = new THREE.MeshBasicMaterial({ color: 0x2196f3, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false });
  const elyPole = new THREE.Mesh(new THREE.CylinderGeometry(48, 48, 1, 40, 1, true), elyPoleMat);
  elyPole.name = 'ely-ubend-tube-skewer'; elyPole.position.set(hx + 650, houseY, hz - 450); elyPole.renderOrder = 96; group.add(elyPole);
  const elyTubeRim = new THREE.Mesh(new THREE.TorusGeometry(48, 3, 8, 40),
    new THREE.MeshBasicMaterial({ color: 0x2196f3, transparent: true, opacity: 0.9, depthTest: false }));
  elyTubeRim.rotation.x = Math.PI/2; elyTubeRim.name='ely-ubend-tube-rim'; elyTubeRim.renderOrder=97; group.add(elyTubeRim);
  // Anchor skewers running through every map (owner 29 Dec 12:09):
  // 1 farmhouse (above), 2 barn buildings WEST of the farmhouse,
  // church, and the river bend. Visible through the whole stack.
  const mkSkewer = (name, dx, dz, colour) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, 1, 14),
      new THREE.MeshBasicMaterial({ color: colour, transparent: true, opacity: 0.95, depthTest: false }));
    m.name = name; m.position.set(hx + dx, houseY, hz + dz); m.renderOrder = 97; group.add(m);
    const r = new THREE.Mesh(new THREE.RingGeometry(20, 30, 40),
      new THREE.MeshBasicMaterial({ color: colour, side: THREE.DoubleSide, depthTest: false, transparent: true, opacity: 0.95 }));
    r.rotation.x = -Math.PI/2; r.position.set(hx + dx, houseY + 7, hz + dz); r.renderOrder = 97;
    r.name = name + '-ring'; group.add(r); return [m, r];
  };
  const barnSkewer = mkSkewer('barn-west-skewer', -28, 4, 0x00c853);
  const churchSkewer = mkSkewer('church-skewer', 8, 56, 0xb388ff);
  elyPole.material.depthTest = false;
  const elyRing = new THREE.Mesh(new THREE.RingGeometry(44, 54, 40), new THREE.MeshBasicMaterial({ color: 0x2196f3, side: THREE.DoubleSide, depthTest: false, transparent: true, opacity: 0.98 })); elyRing.rotation.x = -Math.PI/2; elyRing.position.set(hx + 650, houseY + 7, hz - 450); elyRing.renderOrder = 97; elyRing.name = 'ely-skewer-ring'; group.add(elyRing);

  // Numbered boundary marker flags (owner 28 Dec 2026): equally spaced on
  // the Llandough and Leckwith silhouettes, the markers for working
  // inwards parcel by parcel. Owner-directed numbered markers, not
  // national flags. Data: data/parcel-elimination.json (register of 38:
  // 36 parcels on the 1824 map + Coed Sion Hywel + Leckwith Common).
  // Working presumption, labelled as hypothesis in the register: each
  // parcel stands as presumed estate until disproved by an instrument.
  const syncTrees = () => { const off = document.body.classList.contains('w3d-interactive');
    [W.world?.trees, W.world?.shrubs, W.world?.trunks].forEach(m=>{ if(m) m.visible = !off && W.state?.trees !== false; }); };
  new MutationObserver(syncTrees).observe(document.body,{attributes:true,attributeFilter:['class']}); syncTrees();
  const flagGroup = new THREE.Group(); flagGroup.name = 'boundary-marker-flags';
  const flagMeshes = []; const flagWorldTmp = new THREE.Vector3(); let poleMatF = null;
  scene.add(flagGroup);
  fetch(new URL('data/parcel-elimination.json?v=0.70.0', import.meta.url).href)
    .then(r => r.ok ? r.json() : null).then(reg => {
      if (!reg || !Array.isArray(reg.flags)) return;
      const poleGeo = new THREE.CylinderGeometry(1.6, 1.6, 6, 8); // total flag height 6.6 m, under farmhouse top 7.2 m
      poleMatF = new THREE.MeshBasicMaterial({ color: 0xf5f0e1, depthTest: false, transparent: true });
      const centroids = {};
      for (const f of reg.flags) { const c = centroids[f.silhouette] ||= [0,0,0]; c[0]+=f.xz[0]; c[1]+=f.xz[1]; c[2]++; }
      const seenPer = {};
      for (const f of reg.flags) {
        const fx = hx + f.xz[0], fz = hz + f.xz[1]; // register xz are offsets from the house anchor
        // Alternate radial stagger: every second flag sits 60 m further
        // out from its silhouette centroid and 26 m higher, so numerals
        // stop hiding each other. Angular spacing stays equal.
        const idx = seenPer[f.silhouette] = (seenPer[f.silhouette] || 0) + 1;
        const c = centroids[f.silhouette];
        let dx = f.xz[0] - c[0]/c[2], dz = f.xz[1] - c[1]/c[2];
        const dl = Math.hypot(dx, dz) || 1; dx/=dl; dz/=dl;
        const stagger = idx % 2 === 0 ? 60 : 0, lift = 0; // radial stagger only, never above height cap
        const fy = ((hAt ? hAt(fx, fz) : houseY) - houseY) * RELIEF; // green-base surface height (local to baseGroup)
        const poleF = new THREE.Mesh(poleGeo, poleMatF);
        poleF.position.set(f.xz[0] + dx*stagger, fy + 3, f.xz[1] + dz*stagger); poleF.renderOrder = 94;
        poleF.name = 'marker-flag-pole-' + f.number;
        flagGroup.add(poleF);
        const cv = document.createElement('canvas'); cv.width = 256; cv.height = 160;
        const g = cv.getContext('2d');
        g.fillStyle = f.silhouette.startsWith('Leckwith') ? '#ff4fd8' : '#ffe600';
        g.fillRect(0, 0, 256, 160);
        g.strokeStyle = '#000000'; g.lineWidth = 14; g.strokeRect(7, 7, 242, 146);
        g.fillStyle = '#000000'; g.font = '900 104px system-ui,sans-serif';
        g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(String(f.number), 128, 86);
        const tex = new THREE.CanvasTexture(cv);
        const flag = new THREE.Mesh(new THREE.PlaneGeometry(72, 45),
          new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, depthTest: false, transparent: true })); flag.renderOrder = 95;
        flag.rotation.x = -Math.PI/2; flag.position.set(f.xz[0] + dx*stagger, fy + 6.6, f.xz[1] + dz*stagger);
        flag.name = 'marker-flag-' + f.number;
        flagGroup.add(flag); flagMeshes.push(flag);
      }
      window.__w3dMarkerFlags = reg.flags.length;
      const bb = new THREE.Box3().setFromObject(flagGroup);
      const meshes = flagGroup.children.filter(o=>o.name.startsWith('marker-flag-') && !o.name.includes('pole')).length;
      window.__w3dFlagSelfTest = { count: meshes, bbox: {min:bb.min.toArray(), max:bb.max.toArray()},
        inInitialFraming: bb.min.x < hx+400 && bb.max.x > hx-400, flagHeightM: 6.6, farmhouseHeightM: 7.2, onGreenBase: flagGroup.parent === baseGroup };
      root.dataset.markerFlags = String(meshes);
    }).catch(() => {});


  // Clean terrain base under the whole stack (owner 27 Dec): NO map data on
  // it at all — no parcel silhouettes, no outlines, no fill, no labels.
  // Plain green / black / white / invisible only (see setBaseMode).
  const baseGroup = new THREE.Group(); baseGroup.name = 'green-terrain-base'; group.add(baseGroup);
  const baseMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0,
    side: THREE.DoubleSide, transparent: true, opacity: 0.30, depthWrite: false });
  {
    const BW = 14000, seg = phone ? 56 : 96; // far beyond top-down framing: no sky sheet past the base edge
    const bg = new THREE.PlaneGeometry(BW, BW, seg, seg); bg.rotateX(-Math.PI / 2);
    const bp = bg.attributes.position, bc = new Float32Array(bp.count * 3);
    const cL = new THREE.Color(0x3f6b35), cM = new THREE.Color(0x6d8a45), cH = new THREE.Color(0x9a8a5e), tc = new THREE.Color();
    let lo = Infinity, hi = -Infinity; const hs = new Float32Array(bp.count);
    for (let k = 0; k < bp.count; k++) {
      const y = ((hAt ? hAt(hx - 850 + bp.getX(k), hz + 300 + bp.getZ(k)) : houseY) - houseY) * RELIEF;
      hs[k] = y; bp.setY(k, y); if (y < lo) lo = y; if (y > hi) hi = y;
    }
    for (let k = 0; k < bp.count; k++) {
      const u = hi > lo ? (hs[k] - lo) / (hi - lo) : 0.5;
      tc.copy(u < 0.55 ? cL.clone().lerp(cM, u / 0.55) : cM.clone().lerp(cH, (u - 0.55) / 0.45));
      bc.set([tc.r, tc.g, tc.b], k * 3);
    }
    bg.setAttribute('color', new THREE.BufferAttribute(bc, 3)); bg.computeVertexNormals();
    const baseMesh = new THREE.Mesh(bg, baseMat); baseMesh.name = 'green-base-terrain';
    baseMesh.position.set(hx - 850, 0, hz + 300); baseMesh.renderOrder = -10; baseGroup.add(baseMesh);
  }

  flagGroup.position.set(hx, houseY, hz); flagGroup.visible = true; scene.add(flagGroup); // flags stand on the ground terrain, not on any map layer
  const levelY = p => houseY + (planes.length - 1 - p.i) * state.gap;
  function layout() {
    planes.forEach(p => { p.targetY = levelY(p); });
    const top = levelY(planes[0]), bottom = levelY(planes[planes.length - 1]);
    baseGroup.position.y = bottom - 90; // green base below the stack in both modes (owner 29 Dec: interactive normal again)
    pole.scale.y = Math.max(1, top - bottom + 90);
    pole.position.y = (top + bottom) / 2;
    elyPole.scale.y = pole.scale.y; elyPole.position.y = pole.position.y; elyTubeRim.position.set(hx+650, pole.position.y + pole.scale.y/2, hz-450);
    [barnSkewer, churchSkewer].forEach(([m]) => { m.scale.y = pole.scale.y; m.position.y = pole.position.y; });
  }

  let skyMesh = null, dupFlags = null, dupSearch = 0;
  function applyEffective() {
    const interactiveNow = document.body.classList.contains('w3d-interactive');
    // Interactive defaults own the stack even if a tour tick races the
    // mode toggle: narrated-layer override is playback-only. Otherwise
    // the pre-1824 LiDAR layer (near-white) stays at opacity 1 in
    // Interactive and reads as a large white sheet over the base.
    const playing = !!window.__tl?.playing && !interactiveNow;
    planes.forEach(p => {
      let eff = p.userOpacity, vis = p.shown;
      if (state.streetLevel) {
        vis = p === state.streetLevel; eff = vis ? 1 : 0;
      } else if (playing && state.tourLevelId) {
        vis = true; eff = p.id === state.tourLevelId ? 1 : 0; // playback: only the narrated/latest layer shows, no ghost stack
      } else if (state.selectedId) {
        // Selected layer bold at 1; every other layer at exactly its set
        // opacity (default 0 on interactive entry, owner 28 Dec 23:36).
        eff = p.id === state.selectedId ? 1 : p.userOpacity;
      }
      p.opacity = eff;
      p.layer.visible = vis && eff > 0.003;
      p.mapMaterial.opacity = eff; p.mapMaterial.depthWrite = eff > 0.9; // solid white paper at bottom of graduation if (p.mapMaterial.uniforms) { p.mapMaterial.uniforms.uOpacity.value = eff; if (p.mapMaterial.uniforms.uBold) p.mapMaterial.uniforms.uBold.value = (!playing && eff > 0.03 && (p.id === state.selectedId || p.id === state.railTargetId)) ? 1 : 0; }
      const baseOff = state.baseMode === 'invisible';
      p.terrainMaterial.opacity = baseOff ? 0 : eff * 0.02;
      p.skirtMaterial.opacity = 0; p.layer.traverse(o=>{ if(o.material===p.skirtMaterial) o.visible=false; });
      p.terrain.visible = !baseOff && !interactiveNow; p.yearMesh.visible = vis && eff > 0.03; // v0.69 slab hidden in Interactive (grey sheet), original map only
      p.yearMat.opacity = eff * 0.5; (p.markerMats||[]).forEach(mm=>{ mm.opacity = eff; });
      p.glyphMats.forEach(mm => { mm.opacity = 0.95 * eff; });
      p.edgeMat.opacity = 0.5 * eff;
      (p.parcelGroup.userData.mats || []).forEach(([mat, base]) => { mat.opacity = base * eff; });
      p.contourGroup.visible = state.contours;
      p.contourGroup.children.forEach((c, ci) => { c.material.opacity = (ci === 0 ? 0.10 : 0.22) * eff; });
      p.marker.visible = eff > 0.03 && p !== state.streetLevel;
      const depth = eff > 0.95;
      p.terrainMaterial.depthWrite = depth; p.skirtMaterial.depthWrite = depth;
    });
    // Flags fading (owner 31 Dec): playback flags fade with camera
    // distance and gently with time; Interactive always full/readable.
    const flagsInteractive = document.body.classList.contains('w3d-interactive');
    const nowMs = performance.now();
    flagMeshes.forEach((f, i) => {
      f.getWorldPosition(flagWorldTmp);
      const d = camera.position.distanceTo(flagWorldTmp);
      const distFade = Math.max(0.12, Math.min(1, 1.15 - d / 2600));
      const timeFade = 0.55 + 0.45 * Math.sin(nowMs / 2400 + i);
      f.material.opacity = flagsInteractive ? 1 : Math.max(0.15, distFade * timeFade);
      f.visible = f.material.opacity > 0.04;
    });
    if (poleMatF) poleMatF.opacity = flagsInteractive ? 1 : 0.5;
    pole.visible = !state.streetLevel; skewerRing.visible = !state.streetLevel; elyPole.visible = !state.streetLevel; elyTubeRim.visible = !state.streetLevel;
    [barnSkewer, churchSkewer].forEach(([m, r]) => { m.visible = !state.streetLevel; r.visible = !state.streetLevel; }); elyRing.visible = !state.streetLevel; // four skewers always visible
    baseGroup.visible = !interactiveNow && !state.streetLevel && state.baseMode !== 'invisible'; // v0.69: 14km base plane was the grey rectangular sheet beyond aerial terrain in Interactive — hidden there, aerial terrain is the ground
    const interactive = document.body.classList.contains('w3d-interactive');
    baseMat.opacity = interactive ? 0 : 0.30; baseMat.depthWrite = false; // no overlay sheet over landmark terrain in Interactive
    baseMat.transparent = true; baseMat.needsUpdate = true;
    // The white sheet was sky showing past the old 4.6 km base edge once
    // the aerial ground faded to alpha 0 in Interactive. Hide sky and
    // clear green in Interactive; restore in playback.
    if (!skyMesh) scene.traverse(o => { if (o.isMesh && o.scale && o.scale.x >= 10000) skyMesh = o; });
    if (skyMesh) skyMesh.visible = true; // normal sky; white sheet was base edge, fixed by 14 km base
    if (W.renderer?.setClearColor) W.renderer.setClearColor(0x6b99d9);
    // Duplicate injected boundary-flag system (80 m poles) must not
    // override the small flags on the green base.
    if (!dupFlags && dupSearch++ < 40) scene.traverse(o => { if (o.name === 'estate-boundary-markers') dupFlags = o; });
    if (dupFlags) dupFlags.visible = false;
    baseGroup.position.y = levelY(planes[planes.length - 1]) - 90;
    // Aerial ground fades translucent in Interactive stack view, restored in playback.
    if (W.terrainMat?.uniforms?.uGroundAlpha) {
      const ga = 1; // aerial terrain with landmarks in Interactive too (owner 29 Dec)
      W.terrainMat.uniforms.uGroundAlpha.value = ga;
      W.terrainMat.depthWrite = ga > 0.95;
    }
    root.dataset.mapOpacities = planes.map(p => p.id + ':' + p.opacity).join(',');
    root.dataset.mapLayers = planes.filter(p => p.layer.visible).map(p => p.id).join(',');
    root.dataset.mapActive = state.streetLevel ? state.streetLevel.id
      : (playing && state.tourLevelId) ? state.tourLevelId : 'all';
    root.dataset.mapExploded = state.gap > 4 ? '1' : '0';
    updateStreetLabel();
  }

  // Closest clearly-visible level to the camera / orbit target: the level
  // street view will stand on. Opacity-0 and hidden levels are skipped, so
  // peeling Level 1 and 2 away makes Level 3 the street level.
  function closestVisibleLevel() {
    const cands = planes.filter(p => p.shown && p.userOpacity > 0.03);
    if (!cands.length) return planes[0];
    const cy = camera.position.y, ty = controls?.target?.y ?? cy;
    return cands.slice().sort((a, b) =>
      (Math.abs(cy - levelY(a)) + 0.6 * Math.abs(ty - levelY(a))) -
      (Math.abs(cy - levelY(b)) + 0.6 * Math.abs(ty - levelY(b))))[0];
  }

  function focusLevel(p, aerial = true) {
    if (!controls) return;
    W.cancelFlight?.();
    const y = levelY(p), aspect = (root.clientWidth||1)/Math.max(1,root.clientHeight||1), fit = aspect < 1 ? Math.min(2.4, 1/aspect) : 1, d = Math.max(180, Math.min(5600, Math.max(p.PW, p.PH) * 1.12 * fit)); // portrait: pull back so terrain + both flag silhouettes are in frame
    controls.target.set(hx, y, hz); // house skewer = universal centre
    if (aerial) camera.position.set(hx + 2, y + d, hz + 2); // top of the skewer, looking down
    else camera.position.set(hx, y + d * 0.16, hz + d);
    controls.update();
  }
  function stackView(top) {
    if (!controls) return;
    W.cancelFlight?.();
    const midY = (levelY(planes[0]) + levelY(planes[planes.length - 1])) / 2;
    const d = top ? 1500 : 2100;
    controls.target.set(hx, top ? levelY(planes[0]) : midY, hz);
    camera.position.set(hx + (top ? 2 : 420), top ? levelY(planes[0]) + d : midY + 190, hz + (top ? 2 : d));
    controls.update();
  }

  // Straight-down framing of the whole stack + both flag silhouettes.
  function stackTopView() {
    if (!controls) return;
    W.cancelFlight?.();
    const bb = new THREE.Box3().setFromObject(flagGroup);
    let minX = hx - 900, maxX = hx + 900, minZ = hz - 900, maxZ = hz + 900;
    if (isFinite(bb.min.x) && flagGroup.children.length) {
      minX = Math.min(minX, bb.min.x); maxX = Math.max(maxX, bb.max.x);
      minZ = Math.min(minZ, bb.min.z); maxZ = Math.max(maxZ, bb.max.z);
    }
    const cx = (minX + maxX) / 2, cz = (minZ + maxZ) / 2;
    const w = maxX - minX, h = maxZ - minZ;
    const aspect = (root.clientWidth || 1) / Math.max(1, root.clientHeight || 1);
    const fov = (camera.fov || 55) * Math.PI / 180;
    const dH = (h / 2) / Math.tan(fov / 2);
    const dW = (w / 2) / (Math.tan(fov / 2) * aspect);
    const d = Math.max(dH, dW) * 1.12;
    const y = levelY(planes[0]);
    controls.target.set(cx, y, cz);
    camera.position.set(cx, y + d, cz + 2); // straight down, tiny offset avoids gimbal flip
    camera.up.set(0, 0, -1); controls.update(); camera.up.set(0, 1, 0);
    root.dataset.stackFraming = Math.round(d) + 'm';
  }
  window.__w3dStackTopView = stackTopView;
  // Frame one layer's full extent looking down. Small-extent layers
  // (1900 OS crop ~260 m across) read as a tiny tile at whole-silhouette
  // framing; selecting or raising one must fill the view with its full
  // wireframe, house skewer still the alignment centre of the layer.
  function focusLayerExtent(p) {
    if (!controls) return;
    W.cancelFlight?.();
    const cos = Math.cos(p.rot), sin = Math.sin(p.rot);
    const cx = hx + p.ox * cos + p.oz * sin, cz = hz - p.ox * sin + p.oz * cos;
    const aspect = (root.clientWidth || 1) / Math.max(1, root.clientHeight || 1);
    const fov = (camera.fov || 55) * Math.PI / 180;
    const dH = (p.PH / 2) / Math.tan(fov / 2);
    const dW = (p.PW / 2) / (Math.tan(fov / 2) * aspect);
    const d = Math.max(160, Math.max(dH, dW) * 1.18);
    const y = levelY(p);
    controls.target.set(cx, y, cz);
    camera.position.set(cx, y + d, cz + 2);
    camera.up.set(0, 0, -1); controls.update(); camera.up.set(0, 1, 0);
    root.dataset.layerFraming = p.id + ':' + Math.round(d) + 'm';
  }
  // Switching to Interactive frames the stack from above; playback camera
  // is untouched (tourOverride owns it while playing).
  let wasInteractive = document.body.classList.contains('w3d-interactive');
  new MutationObserver(() => {
    const now = document.body.classList.contains('w3d-interactive');
    if (now && !wasInteractive && !state.streetLevel) {
      // Owner 29 Dec: interactive normal again — normal map stack over
      // aerial terrain with landmarks, no white sheet. Opacity per year.
      planes.forEach((q, qi) => { q.shown = true; q.userOpacity = 0.08 + qi * 0.11; // v0.69 clear graduation: top 2022 0.08 most transparent -> bottom 1824 0.96 near-solid
        if (q.opacityInput) { q.opacityInput.value = String(Math.round(q.userOpacity*100)); q.opacityOut.textContent = String(Math.round(q.userOpacity*100)); }
        if (q.showInput) q.showInput.checked = true; });
      state.selectedId = null; state.presetId = null; root.dataset.mapPreset = 'none';
      try { setBaseMode('green'); } catch (e) {}
      applyEffective(); if (typeof syncRail === 'function') syncRail(); stackTopView(); }
    if (!now && wasInteractive) applyEffective(); // restore opaque ground in playback
    wasInteractive = now;
  }).observe(document.body, { attributes: true, attributeFilter: ['class'] });

  // ---- compact fit-to-content map panel with a real close button ----
  const style = document.createElement('style');
  style.textContent = `
  #w3dmapbtn{position:absolute;left:calc(env(safe-area-inset-left) + 10px);top:calc(env(safe-area-inset-top) + 10px);z-index:50;
    width:48px;height:48px;border-radius:50%;border:1px solid rgba(194,216,245,.45);background:rgba(8,14,24,.9);
    color:#ffe9a8;cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 16px rgba(0,0,0,.4)}
  #w3dmapbtn svg{width:26px;height:26px}
  #w3dmapdrop{position:fixed;left:calc(env(safe-area-inset-left) + 8px);top:calc(env(safe-area-inset-top) + 66px);
    z-index:100;background:rgba(10,16,26,.97);color:#eef;border:1px solid #3a4a61;border-radius:12px;
    padding:0;width:min(520px,calc(100vw - 16px));height:fit-content;max-height:calc(100dvh - env(safe-area-inset-top) - env(safe-area-inset-bottom) - 76px);
    overflow:auto;overscroll-behavior:contain;box-sizing:border-box;font:500 13px system-ui,sans-serif;box-shadow:0 10px 34px rgba(0,0,0,.55)}
  #w3dmapdrop[hidden]{display:none!important}
  #w3dmapdrop .maphead{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:8px;
    background:rgba(10,16,26,.98);padding:8px 8px 8px 12px;border-bottom:1px solid rgba(160,180,210,.25)}
  #w3dmapdrop .maphead b{font-size:14px;margin-right:auto}
  #w3dmapclose{flex:0 0 auto;width:48px;height:48px;border-radius:10px;border:1px solid #7d90ad;
    background:#e8eef7;color:#101722;font-size:26px;font-weight:800;line-height:1;cursor:pointer}
  #w3dmapdrop .maptools{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;padding:8px 12px;
    border-bottom:1px solid rgba(160,180,210,.16)}
  #w3dmapdrop .maptools label{display:inline-flex;gap:6px;align-items:center;min-height:36px;cursor:pointer}
  #w3dmapdrop .maptools input[type=checkbox]{width:20px;height:20px;margin:0}
  #w3dmapdrop .maptools input[type=range]{width:110px}
  #w3dmapdrop .maprow{display:grid;grid-template-columns:28px minmax(0,1fr) 104px 40px;gap:8px;align-items:center;
    min-height:46px;padding:3px 12px;border-bottom:1px solid rgba(160,180,210,.14);box-sizing:border-box}
  #w3dmapdrop .maprow input[type=checkbox]{width:20px;height:20px;margin:0}
  #w3dmapdrop .mapname{min-width:0;line-height:1.18}
  #w3dmapdrop .mapyear{display:block;color:#b9c9df;font-size:11px;font-weight:700}
  #w3dmapdrop .mapop{display:flex;align-items:center;gap:5px}
  #w3dmapdrop .mapop input[type=range]{width:72px;margin:0}
  #w3dmapdrop .mapop output{width:27px;text-align:right;font:700 11px system-ui,sans-serif;color:#cfe0f5}
  #w3dmapdrop .mapfocus{width:40px;height:40px;border-radius:9px;border:1px solid #5f708c;background:#2b3648;
    color:#ffe9a8;font-size:19px;cursor:pointer;padding:0}
  #w3dmapdrop .mapfoot{display:flex;flex-wrap:wrap;gap:7px;padding:9px 12px 11px}
  #w3dmapdrop .mapfoot button{min-height:42px;border-radius:9px;border:1px solid #5f708c;background:#2b3648;
    color:#fff;font:600 12.5px system-ui,sans-serif;padding:7px 11px;cursor:pointer}
  #w3dmapdrop .mapnote{padding:0 12px 11px;color:#aebfd6;font-size:11.5px;line-height:1.35}
  @media(max-height:560px){#w3dmapdrop .maprow{min-height:38px}#w3dmapdrop .mapname{font-size:11.5px}}
  #w3dyearflash{left:74px!important}`;
  document.head.append(style);
  const btn = document.createElement('button');
  btn.id = 'w3dmapbtn'; btn.type = 'button'; btn.title = 'Map levels';
  btn.setAttribute('aria-label', 'Map levels'); btn.setAttribute('aria-haspopup', 'dialog');
  btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'w3dmapdrop');
  btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Z"/><path d="M9 4v14M15 6v14"/></svg>';
  const drop = document.createElement('div');
  drop.id = 'w3dmapdrop'; drop.hidden = true; drop.setAttribute('role', 'dialog');
  drop.setAttribute('aria-modal', 'false'); drop.setAttribute('aria-label', 'Map levels');
  const head = document.createElement('div'); head.className = 'maphead';
  const title = document.createElement('b'); title.textContent = 'Map levels · exploded sandwich';
  const closeBtn = document.createElement('button');
  closeBtn.id = 'w3dmapclose'; closeBtn.type = 'button'; closeBtn.textContent = '×';
  closeBtn.title = 'Close map levels'; closeBtn.setAttribute('aria-label', 'Close map levels');
  head.append(title, closeBtn); drop.append(head);

  const tools = document.createElement('div'); tools.className = 'maptools';
  const ctrLabel = document.createElement('label');
  const ctrBox = document.createElement('input'); ctrBox.type = 'checkbox'; ctrBox.checked = state.contours;
  ctrBox.setAttribute('aria-label', 'Contour lines on all map levels');
  ctrLabel.append(ctrBox, document.createTextNode('Contours on all levels'));
  const gapLabel = document.createElement('label');
  const gapRange = document.createElement('input');
  gapRange.type = 'range'; gapRange.min = '0'; gapRange.max = '240'; gapRange.step = '2';
  gapRange.value = String(state.gap); gapRange.setAttribute('aria-label', 'Exploded sandwich spacing');
  gapLabel.append(document.createTextNode('Explode'), gapRange);
  const baseLabel = document.createElement('label');
  const baseSel = document.createElement('select'); baseSel.id='w3dbasemode';
  baseSel.setAttribute('aria-label','Green contour base: green, black, white or invisible');
  [['green','Base: green'],['black','Base: black'],['white','Base: white'],['invisible','Base: invisible']]
    .forEach(([v,t])=>{const o=document.createElement('option');o.value=v;o.textContent=t;baseSel.append(o);});
  baseSel.addEventListener('change',()=>setBaseMode(baseSel.value));
  baseLabel.append(baseSel);
  tools.append(ctrLabel, gapLabel, baseLabel); drop.append(tools);
  ctrBox.addEventListener('change', () => setContours(ctrBox.checked, true));
  function setBaseMode(mode) {
    state.baseMode = mode; baseSel.value = mode;
    planes.forEach(p => {
      if (mode === 'black' || mode === 'white') {
        p.terrainMaterial.vertexColors = false;
        p.terrainMaterial.color.set(mode === 'black' ? 0x050505 : 0xf5f5f5);
        p.skirtMaterial.color.set(mode === 'black' ? 0x111111 : 0xd9d9d9);
      } else {
        p.terrainMaterial.vertexColors = true; p.terrainMaterial.color.set(0xffffff);
        p.skirtMaterial.color.set(0x4a3d2c);
      }
      p.terrainMaterial.needsUpdate = true; p.skirtMaterial.needsUpdate = true;
    });
    if (mode === 'black' || mode === 'white') {
      baseMat.vertexColors = false; baseMat.color.set(mode === 'black' ? 0x050505 : 0xf5f5f5);
    } else { baseMat.vertexColors = true; baseMat.color.set(0xffffff); }
    baseMat.needsUpdate = true;
    root.dataset.mapBase = mode; applyEffective();
  }
  gapRange.addEventListener('input', () => { state.gap = Number(gapRange.value); layout(); });
  // Owner 29 Dec: layer-spacing control on the surface in Interactive,
  // not buried in the map panel. Live: drag and the sandwich opens/closes.
  const gapPanel = document.createElement('div'); gapPanel.id = 'w3dgappanel';
  gapPanel.innerHTML = '<label for="w3dgaprange">Layer spacing</label>';
  const gapRange2 = document.createElement('input');
  gapRange2.id = 'w3dgaprange'; gapRange2.type = 'range'; gapRange2.min = '0'; gapRange2.max = '240'; gapRange2.step = '2';
  gapRange2.value = String(state.gap); gapRange2.setAttribute('aria-label', 'Spacing between exploded sandwich map layers');
  gapPanel.append(gapRange2); root.append(gapPanel);
  const gapStyle = document.createElement('style');
  gapStyle.textContent = `#w3dgappanel{display:none;position:absolute;left:calc(env(safe-area-inset-left) + 10px);bottom:calc(env(safe-area-inset-bottom) + 92px);z-index:60;background:rgba(8,14,24,.88);color:#fff;border:1px solid rgba(194,216,245,.45);border-radius:10px;padding:8px 10px;font:600 12px system-ui,sans-serif}
  body.w3d-interactive #w3dgappanel{display:block}
  #w3dgappanel input[type=range]{display:block;width:150px;height:32px;margin-top:2px;touch-action:none}`;
  document.head.append(gapStyle);
  gapRange2.addEventListener('input', () => { state.gap = Number(gapRange2.value); gapRange.value = gapRange2.value; layout(); applyEffective(); });
  gapRange.addEventListener('input', () => { gapRange2.value = gapRange.value; });

  function setContours(on, fromPanel) {
    state.contours = !!on; ctrBox.checked = state.contours;
    if (W.state) W.state.contours = state.contours;
    const settingsBox = document.getElementById('ctr');
    if (settingsBox && settingsBox.checked !== state.contours) {
      settingsBox.checked = state.contours;
      if (!fromPanel) { /* already synced */ }
      else settingsBox.dispatchEvent(new Event('change', { bubbles: true }));
    }
    applyEffective();
  }
  document.getElementById('ctr')?.addEventListener('change', e => {
    if (state.contours !== e.target.checked) setContours(e.target.checked, false);
  });

  planes.forEach(p => {
    const row = document.createElement('div'); row.className = 'maprow'; row.dataset.level = p.id;
    const show = document.createElement('input'); show.type = 'checkbox'; show.checked = true;
    show.setAttribute('aria-label', 'Show level ' + p.level + ' ' + p.label + ' and its terrain');
    show.addEventListener('change', () => {
      p.shown = show.checked; state.tourTouched = true; applyEffective();
    });
    const name = document.createElement('div'); name.className = 'mapname';
    const year = document.createElement('span'); year.className = 'mapyear';
    year.textContent = 'Level ' + p.level + ' · ' + (p.year == null ? 'Undated' : p.year) + ' · own terrain';
    const label = document.createElement('span'); label.textContent = p.label.replace(/^\d{4}\s*/, '');
    name.append(year, label);
    const opWrap = document.createElement('span'); opWrap.className = 'mapop';
    const opacity = document.createElement('input');
    opacity.type = 'range'; opacity.min = '0'; opacity.max = '1'; opacity.step = '0.05'; opacity.value = String(p.userOpacity);
    opacity.setAttribute('aria-label', 'Opacity for level ' + p.level + ' ' + p.label);
    const out = document.createElement('output'); out.textContent = p.userOpacity ? '1.0' : '0';
    opacity.addEventListener('input', () => {
      p.userOpacity = clamp01(Number(opacity.value));
      out.textContent = p.userOpacity.toFixed(2).replace(/0$/, '');
      state.tourTouched = true; applyEffective();
    });
    p.opacityInput = opacity; p.opacityOut = out; p.showInput = show;
    opWrap.append(opacity, out);
    const focus = document.createElement('button');
    focus.type = 'button'; focus.className = 'mapfocus'; focus.textContent = '◎';
    focus.title = 'Fly to level ' + p.level; focus.setAttribute('aria-label', 'Fly to level ' + p.level + ' ' + p.label);
    focus.addEventListener('click', () => { setOpen(false); focusLevel(p, true); });
    row.append(show, name, opWrap, focus); drop.append(row);
  });

  const foot = document.createElement('div'); foot.className = 'mapfoot';
  const topBtn = document.createElement('button'); topBtn.type = 'button'; topBtn.textContent = 'Top view · houses aligned';
  topBtn.addEventListener('click', () => { setOpen(false); stackView(true); });
  const sideBtn = document.createElement('button'); sideBtn.type = 'button'; sideBtn.textContent = 'Side view · sandwich';
  sideBtn.addEventListener('click', () => { setOpen(false); stackView(false); });
  const streetBtn = document.createElement('button'); streetBtn.type = 'button'; streetBtn.id = 'w3dmapstreet';
  streetBtn.addEventListener('click', () => {
    setOpen(false);
    if (window.__tl?.playing) { tourOverride(true); return; }
    window.__w3dSetMode?.('street');
  });
  foot.append(topBtn, sideBtn, streetBtn); drop.append(foot);
  const note = document.createElement('div'); note.className = 'mapnote';
  note.textContent = 'Preset rail 1–'+planes.length+' (oldest first): tap preset N and that map plus every higher-numbered (newer) map is visible at opacity 1, lower numbers opacity 0, in aerial view from the top of the house skewer looking down. Long-press a number for that map\'s opacity slider, to fade river, church and farmhouse against the level below. '
    + 'Every map is aligned, scaled and oriented on two skewers — the house (universal centre) and the Ely U-bend (church where the river is off-frame) — over a clean terrain base with no map data on it at all — no parcel silhouettes or outlines, plain green, black, white or invisible. Church and river may have moved historically, so a mismatch there is not necessarily misalignment. '
    + 'Street view stands on the closest visible level (pause the tour first; while it plays, the tour overrides these controls). Alignment is a photograph estimate, not georeferenced.';
  drop.append(note);
  root.append(btn, drop);

  function updateStreetLabel() {
    const p = state.streetLevel || closestVisibleLevel();
    streetBtn.textContent = 'Street view · Level ' + p.level;
    const npcBtn = document.getElementById('w3dstreetbtn');
    if (npcBtn && !window.__w3dStreet?.active)
      npcBtn.innerHTML = '<span>Street view · Level ' + p.level + '</span>';
  }
  const setOpen = open => {
    drop.hidden = !open; btn.setAttribute('aria-expanded', String(open));
    if (open) { updateStreetLabel(); closeBtn.focus({ preventScroll: true }); }
    else if (document.activeElement === closeBtn) btn.focus({ preventScroll: true });
  };
  btn.addEventListener('click', e => { e.stopPropagation(); setOpen(drop.hidden); });
  closeBtn.addEventListener('click', () => setOpen(false));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !drop.hidden) setOpen(false); });
  document.addEventListener('pointerdown', e => {
    if (!drop.hidden && !drop.contains(e.target) && !btn.contains(e.target)) setOpen(false);
  }, true);

  // ---- left rail toggles 1..N, oldest first ----
  const railStyle=document.createElement('style');
  railStyle.textContent=`#w3dmaprail{position:absolute;left:calc(env(safe-area-inset-left) + 10px);top:calc(env(safe-area-inset-top) + 66px);z-index:49;display:flex;flex-direction:column;gap:5px}
  #w3dmaprail button{width:78px;min-width:78px;height:40px;padding:0 8px;box-sizing:border-box;font-size:14px;border-radius:999px;border:1px solid rgba(194,216,245,.55);background:rgba(8,14,24,.88);color:#fff;font:800 15px system-ui,sans-serif;cursor:pointer;padding:0;touch-action:none;-webkit-user-select:none;user-select:none}
  #w3dmaprail button[aria-pressed="true"]{background:#ffe9a8;color:#101722;border-color:#ffe9a8}
  #w3dmaprail button.dim{opacity:.45}
  #w3dmaprail button.in-preset{border-color:#ffe9a8;color:#ffe9a8}
  #w3dmaprail button[aria-pressed="true"].in-preset{color:#101722}
  #w3drailslider{position:fixed;left:calc(env(safe-area-inset-left) + 96px);z-index:1000;min-width:210px;background:rgba(10,16,26,.97);color:#eef;border:1px solid #3a4a61;border-radius:12px;padding:10px 12px;font:600 12px system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.5)}
  #w3drailslider[hidden]{display:none!important}
  #w3drailslider input[type=range]{width:190px;height:36px;display:block;margin-top:6px;touch-action:none}#w3dmapdetails{margin-top:8px;font:500 12px/1.45 system-ui,sans-serif;color:#dbe7f5;max-width:260px}#w3dmapdetails b{color:#fff}#w3dmapdetails a{color:#ffe9a8}body.w3d-interactive #w3drailslider:not([hidden]){display:block!important}`;
  document.head.append(railStyle);
  const rail=document.createElement('div'); rail.id='w3dmaprail';
  rail.setAttribute('role','group'); rail.setAttribute('aria-label','Map years, newest at the top (1) to oldest at the bottom (10), interactive mode only. Click a year for its opacity. Long-hold a year to select it: every map above it disappears, it and every map below stay, aerial from the top of the skewer.');
  const railSlider=document.createElement('div'); railSlider.id='w3drailslider'; railSlider.hidden=true;
  const railSliderLabel=document.createElement('span');
  const railRange=document.createElement('input'); railRange.type='range'; railRange.min='0'; railRange.max='1'; railRange.step='0.01';
  const railSliderOut=document.createElement('output'); railSliderOut.id='w3drailsliderout';
  const railDetails=document.createElement('div'); railDetails.id='w3dmapdetails'; railDetails.setAttribute('role','dialog'); railDetails.setAttribute('aria-label','Map details');
  railSlider.append(railSliderLabel, railRange, railSliderOut, railDetails); root.append(rail, railSlider);
  let railTarget=null;
  const syncSliderOut=()=>{ railSliderOut.textContent=Math.round(Number(railRange.value)*100)+'%'; };
  railRange.addEventListener('input',()=>{ if(!railTarget) return; syncSliderOut();
    setUserOpacity(railTarget, Number(railRange.value)); });
  // Slider persists while interacting: swallow pointer events so the
  // outside-tap closer and the 5 s rail rule cannot kill it mid-drag.
  for (const ev of ['pointerdown','pointermove','pointerup','touchstart','touchmove'])
    railSlider.addEventListener(ev, e=>{ e.stopPropagation(); }, {passive:true});
  function setUserOpacity(p,v){ p.userOpacity=clamp01(v); p.shown=true; if(state.selectedId===p.id && p.userOpacity<1){ state.selectedId=null; state.presetId=null; root.dataset.mapPreset='none'; }
    if(p.showInput)p.showInput.checked=true;
    if(p.opacityInput){p.opacityInput.value=String(p.userOpacity);p.opacityOut.textContent=p.userOpacity.toFixed(2).replace(/0$/,'');}
    state.tourTouched=true; applyEffective(); syncRail(); }
  function presetLevel(p){ // owner 28 Dec: select N, numbers below N (above it in the stack) disappear; N and below stay
    planes.forEach(q=>{ q.shown=true; // others stay at their set opacity (default 0)
      if(q.showInput)q.showInput.checked=true; });
    state.presetId=p.id; state.selectedId=p.id; state.tourTouched=true; state.polesShown=true; railSlider.hidden=true;
    root.dataset.mapPreset=String(p.level);
    applyEffective(); syncRail(); // selecting a year never resets the view/camera
    // Year big top-left (standard size, fades after 10 s) + description subtitle,
    // initial year number stripped from the description.
    const desc=p.label.replace(/^(?:c\.\s*)?\d{4}(?:[–-]\d{2,4})?\s*[·\-:]?\s*/,'');
    // Year label + brief description only (owner 28 Dec: no text modals).
    window.__w3dNarrationChrome?.flashYear?.(p.year==null?'Undated':String(p.year), desc); }
  function syncRail(){ const sel=planes.find(x=>x.id===state.presetId);
    rail.querySelectorAll('button').forEach(b=>{ const p=planes.find(x=>x.id===b.dataset.id);
    b.setAttribute('aria-pressed', String(state.presetId===p.id));
    b.classList.toggle('in-preset', !!sel && p.level>=sel.level && p.userOpacity>0.03);
    b.classList.toggle('dim', p.userOpacity<0.03); }); }
  [...planes].sort((a,b)=>a.level-b.level).forEach(p=>{ // 1 (2022) top, 9 (1824) bottom
    const b=document.createElement('button'); b.type='button'; b.dataset.id=p.id;
    b.textContent=p.year==null?'Undated':String(p.year); b.style.borderColor='#'+p.mapMaterial.userData.layerColour.getHexString(); b.style.color='#'+p.mapMaterial.userData.layerColour.getHexString();
    b.title=p.level+' · '+(p.year??'Undated')+' — click: opacity; long-hold: select (maps above disappear)';
    b.setAttribute('aria-label',b.title); b.setAttribute('aria-pressed','false');
    // Owner 28 Dec, inverse of before: one click = opacity slider,
    // long hold = selection.
    let timer=null, longFired=false;
    const openOpacity=()=>{ railTarget=p; state.railTargetId=p.id;
      railSliderLabel.textContent=(p.year??'Undated')+' · opacity ';
      const res = p.alignResiduals ? p.alignResiduals.map(r=>r.toFixed(1)+' m').join(' / ') : 'single secondary pin';
      railDetails.innerHTML = '<b>'+p.label+'</b><br>Level '+p.level+' of '+planes.length+' · solved width '+Math.round(p.solvedWidth)+' m · rotation '+(Math.round(p.solvedRotDeg*10)/10)+'°<br>Anchors: farmhouse centre axis'+(p.barn?', barn range':'')+', '+p.pin.type+' skewer; Ely U-bend tube where the map reaches it. Residuals: '+res+'.<br>'+(H3_SUMMARY[p.id]?('H3 resolution '+H3_SUMMARY[p.id].res+' wireframe ('+H3_SUMMARY[p.id].cells+' hexes, ~'+H3_SUMMARY[p.id].edge+' m edge). Skewer hex addresses (res 11 / res 12):<br>'+H3_SUMMARY[p.id].pierce.map(x=>x[0]+' '+x[1]+' / '+x[2]).join('<br>')+'<br>Same hex address = same place on every map.<br>'):'')+(()=>{const CAT={stewart1824:'EV-0211',tithe1841:'MED-0217',pink1939:'EV-0023',redoutline:'EV-3090',wa231076:'EV-0167'};const c=CAT[p.id];return c?'<a href="https://bucklerfamily.estate/catalogue/?id='+c+'" target="_blank" rel="noopener">Catalogue record '+c+' for this map</a>':'No catalogue record for this map yet.';})();
      railRange.value=String(p.userOpacity); syncSliderOut();
      railSlider.style.top=Math.min(innerHeight-130, 66+(p.level-1)*45)+'px';
      railSlider.hidden=false; applyEffective(); // opening opacity never resets the view/camera
      railRange.focus({preventScroll:true}); };
    let downAt=0, downX=0, downY=0;
    b.addEventListener('pointerdown',e=>{ longFired=false; downAt=performance.now(); downX=e.clientX; downY=e.clientY;
      try{ b.setPointerCapture(e.pointerId); }catch(_){}
      timer=setTimeout(()=>{ longFired=true; presetLevel(p); },350); });
    b.addEventListener('pointermove',e=>{ // drift tolerance: small finger drift keeps the hold; only a real drag cancels
      if (timer && Math.hypot(e.clientX-downX, e.clientY-downY) > 28) cancel(); });
    const cancel=()=>{ if(timer)clearTimeout(timer); timer=null; };
    b.addEventListener('pointerup',e=>{ cancel();
      if(!longFired && performance.now()-downAt>=350){ longFired=true; presetLevel(p); return; }
      if(!longFired) openOpacity(); });
    b.addEventListener('pointercancel',cancel);
    let lastPointerUp=0;
    b.addEventListener('pointerup',()=>{ lastPointerUp=performance.now(); });
    b.addEventListener('click',()=>{ if (performance.now()-lastPointerUp > 400 && !longFired) openOpacity(); });
    b.addEventListener('contextmenu',e=>{ e.preventDefault(); cancel(); presetLevel(p); });
    rail.append(b);
  });
  document.addEventListener('pointerdown',e=>{ if(!railSlider.hidden&&!railSlider.contains(e.target)&&!rail.contains(e.target)) railSlider.hidden=true; },true);
  // Year-rail visibility (rendered check: rail faded before selection).
  // Interactive: rail visible, re-armed 5 s after any touch/move/wheel/key;
  // never fades while opacity slider open or rail focused.
  let railFadeTimer=null;
  const armRail=()=>{ rail.classList.remove('w3d-idle-fade'); rail.style.opacity='1'; rail.style.visibility='visible'; rail.style.pointerEvents='auto';
    clearTimeout(railFadeTimer);
    railFadeTimer=setTimeout(()=>{ if(!railSlider.hidden||rail.contains(document.activeElement)) { armRail(); return; }
      /* year buttons stay visible in Interactive (owner fix) */ },5000); };
  ['pointerdown','pointermove','touchstart','wheel','keydown'].forEach(ev=>document.addEventListener(ev,armRail,{passive:true}));
  new MutationObserver(armRail).observe(document.body,{attributes:true,attributeFilter:['class']});
  armRail();
  syncRail();
  // ---- tour override: while playing, the narrated era owns the stack ----
  const eraLevelId = year => {
    if (year == null) return null;
    if (year >= 1989) return 'wa231076';
    if (year >= 1939) return 'pink1939';
    if (year >= 1937) return 'os25k';
    if (year >= 1900) return 'os25';
    if (year >= 1890) return 'glebe1890';
    if (year >= 1841) return 'tithe1841';
    if (year >= 1824) return 'stewart1824';
    return 'lidar2022';
  };
  function tourOverride(forceCamera) {
    const tl = window.__tl; if (!tl?.playing) return;
    if (window.__w3dStreet?.active) window.__w3dStreet.exit();
    // Interactive stays interactive while the tour plays (owner 21 Dec);
    // the narrated era still owns which map layer shows.
    const id = eraLevelId(tl.currentYear);
    const changed = id !== state.tourLevelId;
    state.tourLevelId = id;
    applyEffective();
    if ((changed || forceCamera || state.tourTouched) && id) {
      const p = planes.find(x => x.id === id);
      if (p) focusLevel(p, true);
    }
    state.tourTouched = false;
  }
  let wasPlaying = false;
  setInterval(() => {
    const playing = !!window.__tl?.playing;
    if (playing) tourOverride(false);
    else if (wasPlaying) { state.tourLevelId = null; applyEffective(); }
    wasPlaying = playing;
    if (!drop.hidden) updateStreetLabel();
  }, 600);

  // ---- street view on the closest visible level, isolated ----
  function beginStreet() {
    if (window.__tl?.playing) { tourOverride(true); return null; }
    const p = closestVisibleLevel();
    state.streetLevel = p;
    p.reliefTarget = 1; // un-flatten the level you are standing on
    // Drop the whole stack so this level's terrain sits exactly on the world
    // ground: house, buildings and eye height all line up on this level only.
    state.groupTargetY = -(levelY(p) - houseY);
    state.groupY = state.groupTargetY; group.position.y = state.groupY;
    p.layer.position.y = levelY(p);
    applyEffective();
    root.dataset.streetLevel = p.id;
    return { id: p.id, level: p.level, label: p.label };
  }
  function endStreet() {
    if (!state.streetLevel) return;
    state.streetLevel.reliefTarget = RELIEF;
    state.streetLevel = null;
    state.groupTargetY = 0; state.groupY = 0; group.position.y = 0;
    delete root.dataset.streetLevel;
    applyEffective();
  }

  layout();
  planes.forEach(p => { p.y = p.targetY; p.layer.position.y = p.y; });
  root.dataset.mapPreset='none';
  if (document.body.classList.contains('w3d-interactive')) {
    planes.forEach((q, qi) => { q.shown = true; q.userOpacity = 0.15 + qi * 0.10; });
    state.selectedId = null; try { setBaseMode('green'); } catch (e) {}
    applyEffective(); syncRail(); stackTopView();
  } else { applyEffective(); syncRail(); }
  if (!window.__w3dStreet?.active) { const latest=planes.find(p=>p.id==='lidar2022'); if(latest) focusLevel(latest,true); } // load: latest map only, aerial, poles hidden, minimal gap
  (function animate() {
    requestAnimationFrame(animate);
    // Flags fixed small size (owner 28 Dec 23:36): no screen-space scaling.
    planes.forEach(p => {
      p.y += (p.targetY - p.y) * 0.10;
      if (Math.abs(p.targetY - p.y) < 0.02) p.y = p.targetY;
      if (!state.streetLevel || p !== state.streetLevel) p.layer.position.y = p.y;
      p.relief += (p.reliefTarget - p.relief) * 0.08;
      if (Math.abs(p.reliefTarget - p.relief) < 0.002) p.relief = p.reliefTarget;
      p.layer.scale.y = p.relief;
      p.marker.scale.y = 1 / Math.max(0.05, p.relief);
      p.yearMesh.position.set(hx + p.yearMesh.userData.clock[0],
        (state.streetLevel===p ? houseY : p.y) + 9, hz + p.yearMesh.userData.clock[1]);
    });
  })();

  window.__w3dSandwich = {
    maps: MAPS, planes, button: btn, panel: drop, closeButton: closeBtn,
    get mode() { return state.streetLevel ? 'street' : window.__tl?.playing ? 'tour' : 'sandwich'; },
    get gap() { return state.gap; },
    setGap(v) { state.gap = Math.max(0, Math.min(90, Number(v) || 0)); gapRange.value = String(state.gap); layout(); },
    setContours: on => setContours(on, true), setBaseMode, presetLevel: id=>{const p=planes.find(x=>x.id===id); if(p)presetLevel(p);}, soloLevel: id=>{const p=planes.find(x=>x.id===id); if(p)presetLevel(p);}, get preset(){return state.presetId;}, get polesShown(){return state.polesShown;}, get visibleLayers(){return planes.filter(p=>p.layer.visible).map(p=>p.id);}, alignment:()=>planes.map(p=>({id:p.id,year:p.year,chrono:p.chrono+1,width:Math.round(p.solvedWidth),rotDeg:Math.round(p.solvedRotDeg*10)/10,pin:p.pin.type})),
    get contours() { return state.contours; },
    closestVisibleLevel: () => { const p = closestVisibleLevel(); return { id: p.id, level: p.level, label: p.label }; },
    focusLevel: id => { const p = planes.find(x => x.id === id); if (p) focusLevel(p, true); },
    stackView, tourOverride, beginStreet, endStreet,
    setActive(id) {
      const p = planes.find(x => x.id === id); if (!p) return;
      p.shown = true; p.userOpacity = 1;
      if (p.showInput) p.showInput.checked = true;
      if (p.opacityInput) { p.opacityInput.value = '1'; p.opacityOut.textContent = '1.0'; }
      applyEffective(); focusLevel(p, true);
    },
    setOpacity(id, v) {
      const p = planes.find(x => x.id === id); if (!p) return;
      p.userOpacity = clamp01(Number(v));
      if (p.opacityInput) { p.opacityInput.value = String(p.userOpacity); p.opacityOut.textContent = p.userOpacity.toFixed(2).replace(/0$/, ''); }
      applyEffective();
    },
    heights: () => planes.map(p => [p.id, Math.round(levelY(p) * 100) / 100]),
    houseAnchor: [hx, houseY, hz],
  };
  const vp = [...document.querySelectorAll('#ghf-agent-footer p')].find(p => /Version 0\./.test(p.textContent));
  if (vp) vp.textContent = 'Wales in 3D · Version 0.70.0 · as of 29 December 2026';
  root.setAttribute('data-version', '0.70.0');
  return true;
}
const iv = setInterval(() => { try { if (boot()) clearInterval(iv); } catch (e) { clearInterval(iv); console.warn('map layers:', e); } }, 300);
setTimeout(() => clearInterval(iv), 60000);
