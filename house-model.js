// Wales 3D · Tŷ Mawr model v1.0.2 (issue #42 parity: church-side placement, gravel-yard fade)
// Puts the Tŷ Mawr (Great House) model on its own ground in the narrated 3D world, in place of the plain stand-in block.
// The model is the one Great House II uses in Patagonia (/argentina-3d/models/tymawr.glb v0.2.3: house, pantile range,
// stable range, west barn, yard walls, gate), built from the 1974 measured survey and the family album photographs.
// It is loaded from that app's published files (same origin), so there is one copy of the model for both worlds.
// The timeline keeps control: the model is a child of the stand-in group, so it shows and hides with it, and it follows the
// stand-in's demolition (walls sink, then it is gone and the rubble remains). Tap it for what each part is based on.
// If anything fails, the stand-in stays exactly as before.
const MODEL = '/argentina-3d/models/tymawr.glb?v=0.2.3';
const LOADER = '/argentina-3d/vendor/GLTFLoader.js?v=0.160.0';
// The stand-in group is turned -0.3 rad; the model is drawn true to north, as in Patagonia (long side about east-west,
// matching the 1974 survey's 089° true), so it is turned back by the same amount.
const UNDO_STANDIN_TURN = 0.3 + Math.PI / 180, SINK = 0;

const ready = () => window.__w3d ? Promise.resolve(window.__w3d) : new Promise(r => addEventListener('w3d:ready', () => r(window.__w3d), { once: true }));

function findStandIn(scene, a) {
  let hit = null;
  scene.traverse(o => {
    if (hit || !o.isGroup || Math.abs(o.position.x - a[0]) > 0.5 || Math.abs(o.position.z - a[1]) > 0.5) return;
    const meshes = o.children.filter(c => c.isMesh);
    if (meshes.length >= 5 && meshes.some(m => m.geometry && m.geometry.type === 'ExtrudeGeometry')) hit = o;
  });
  return hit;
}

function card(html) {
  let el = document.getElementById('tmcard');
  if (!el) {
    el = document.createElement('div'); el.id = 'tmcard'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Tŷ Mawr: what the model is based on');
    el.style.cssText = 'position:absolute;left:8px;right:8px;bottom:84px;max-width:420px;margin:0 auto;z-index:30;background:rgba(20,24,30,.94);color:#eef1f4;' +
      'border:1px solid rgba(255,255,255,.18);border-radius:12px;padding:12px 14px;font:14px/1.45 system-ui,sans-serif;max-height:55vh;overflow:auto';
    (document.getElementById('w3d') || document.body).append(el);
  }
  el.innerHTML = html + '<button type="button" id="tmx" style="position:absolute;top:6px;right:8px;background:none;border:0;color:inherit;font-size:20px;min-width:44px;min-height:44px;cursor:pointer" aria-label="Close">×</button>';
  el.hidden = false; el.querySelector('#tmx').onclick = () => { el.hidden = true; };
}
const EVIDENCE = '<b>Tŷ Mawr (Great House), as it stood</b><p style="margin:.4em 0">Built from the 1974 measured survey and the family album photographs, the same model as Great House II in Patagonia. Anything no photograph shows is a best guess.</p>' +
  '<ul style="margin:0;padding-left:1.1em"><li><b>Evidence:</b> two storeys, lime-washed front, stone gable-end bay at the west end, slate roof, three chimneys, small gabled porch (house-front and aerial photographs; 1974 survey for the main range)</li>' +
  '<li><b>Evidence:</b> pantile range to the east, stable range with green doors and stone barn to the west (photographs)</li>' +
  '<li><b>Best guess:</b> window sizes, the back of the house, lengths of the outbuildings, the line of each wall</li>' +
  '<li><b>Placement:</b> at the church-side plot-209 reconstruction point; the model’s placement is approximate</li></ul>' +
  '<p style="margin:.5em 0 0"><a href="/argentina-3d/" style="color:#9cc3ff">See it rebuilt in Patagonia ›</a></p>';

(async () => {
  try {
    const W = await ready();
    const { THREE, scene, camera } = W;
    const a = W.world && W.world.anchors && W.world.anchors.tymawr; if (!a) return;
    // the timeline builds its stage after the world is ready: wait for the stand-in (up to 90 s)
    let standIn = null;
    for (let i = 0; i < 180 && !(standIn = findStandIn(scene, a)); i++) await new Promise(r => setTimeout(r, 500));
    if (!standIn) return;
    const { GLTFLoader } = await import(LOADER);
    const gl = await new Promise((ok, no) => new GLTFLoader().load(MODEL, ok, undefined, no));
    const model = gl.scene; model.name = 'tymawr-model';
    const yard = [];
    model.traverse(o => {
      if (!o.isMesh) return;
      o.castShadow = true; o.receiveShadow = true;
      if (o.material && o.material.name === 'gravel') {
        o.material = o.material.clone(); yard.push(o.material);
      }
    });
    // The flat gravel infill can mask the draped drive where the yard crosses it.
    // Fade only that infill while Roads is enabled; the buildings and walls are unchanged.
    let roadMode;
    function syncYard() {
      if (roadMode === W.state.roads) return;
      roadMode = W.state.roads;
      yard.forEach(m => { m.opacity = roadMode ? 0.18 : 1; m.transparent = !!roadMode; m.depthWrite = !roadMode; m.needsUpdate = true; });
    }
    syncYard();
    document.getElementById('roads')?.addEventListener('change', syncYard);
    model.rotation.y = UNDO_STANDIN_TURN; model.position.y = SINK;
    const body = standIn.children.filter(c => c.isMesh);            // walls, roof, chimney, barn, barn roof
    const walls = body[0];
    const hide = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
    body.forEach(m => { m.userData.orig = m.material; m.material = hide; });
    standIn.add(model); window.__w3dHouse = 'glb';
    // follow the demolition: walls.scale.y runs 1 -> 0.14; stay hidden when the stand-in is gated off
    const follow = () => {
      requestAnimationFrame(follow);
      const s = walls.scale.y;
      model.visible = standIn.visible && s > 0.3;
      model.scale.y = Math.max(0.05, (s - 0.14) / 0.86);
      syncYard();
    };
    requestAnimationFrame(follow);
    // tap the house for its evidence
    const ray = new THREE.Raycaster(), v = new THREE.Vector2(); let down = null;
    const canvas = document.getElementById('w3dc') || document.querySelector('canvas');
    canvas.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
    canvas.addEventListener('pointerup', e => {
      if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6 || !model.visible) return;
      let p = model; while (p) { if (!p.visible) return; p = p.parent; }
      const r = canvas.getBoundingClientRect(); v.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(v, camera); if (ray.intersectObject(model, true).length) card(EVIDENCE);
    });
  } catch (err) { console.warn('Tŷ Mawr model not loaded; the stand-in stays', err); }
})();
