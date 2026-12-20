// bfe-wales-3d 1.0.13 — serves unclehowell/cedwyn-wales-3d (main) at https://bucklerfamily.estate/wales-3d/
// Slim publish-loop worker: index.html and timelapse.js are served from repo main
// (merged = live, edge-cached 2 min). Only the masked-guide asset and the house
// model module are embedded; everything else comes from the repository.
const VERSION = '1.0.13';
const SRC = 'https://raw.githubusercontent.com/unclehowell/cedwyn-wales-3d/main/';
const APEX = 'https://bucklerfamily.estate';
const BASE = '/wales-3d/';
const TYPES = { html: 'text/html; charset=utf-8', js: 'application/javascript; charset=utf-8', mjs: 'application/javascript; charset=utf-8',
  json: 'application/json; charset=utf-8', css: 'text/css; charset=utf-8', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg',
  jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif', ico: 'image/x-icon', txt: 'text/plain; charset=utf-8', xml: 'application/xml; charset=utf-8',
  webmanifest: 'application/manifest+json', woff2: 'font/woff2' };
const HIDDEN = new Set(['CNAME', '.nojekyll']);
const HOUSE_MODEL_JS = "// Wales 3D \u00b7 T\u0177 Mawr model v1.0.0 (30 Nov 2026, bucklerfamily-estate#97 WS5)\n// Puts the T\u0177 Mawr (Great House) model on its own ground in the narrated 3D world, in place of the plain stand-in block.\n// The model is the one Great House II uses in Patagonia (/argentina-3d/models/tymawr.glb v0.2.3: house, pantile range,\n// stable range, west barn, yard walls, gate), built from the 1974 measured survey and the family album photographs.\n// It is loaded from that app's published files (same origin), so there is one copy of the model for both worlds.\n// The timeline keeps control: the model is a child of the stand-in group, so it shows and hides with it, and it follows the\n// stand-in's demolition (walls sink, then it is gone and the rubble remains). Tap it for what each part is based on.\n// If anything fails, the stand-in stays exactly as before.\nconst MODEL = '/argentina-3d/models/tymawr.glb?v=0.2.3';\nconst LOADER = '/argentina-3d/vendor/GLTFLoader.js?v=0.160.0';\n// The stand-in group is turned -0.3 rad; the model is drawn true to north, as in Patagonia (long side about east-west,\n// matching the 1974 survey's 089\u00b0 true), so it is turned back by the same amount.\nconst UNDO_STANDIN_TURN = 0.3 + Math.PI / 180, SINK = 0;\n\nconst ready = () => window.__w3d ? Promise.resolve(window.__w3d) : new Promise(r => addEventListener('w3d:ready', () => r(window.__w3d), { once: true }));\n\nfunction findStandIn(scene, a) {\n  let hit = null;\n  scene.traverse(o => {\n    if (hit || !o.isGroup || Math.abs(o.position.x - a[0]) > 0.5 || Math.abs(o.position.z - a[1]) > 0.5) return;\n    const meshes = o.children.filter(c => c.isMesh);\n    if (meshes.length >= 5 && meshes.some(m => m.geometry && m.geometry.type === 'ExtrudeGeometry')) hit = o;\n  });\n  return hit;\n}\n\nfunction card(html) {\n  let el = document.getElementById('tmcard');\n  if (!el) {\n    el = document.createElement('div'); el.id = 'tmcard'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'T\u0177 Mawr: what the model is based on');\n    el.style.cssText = 'position:absolute;left:8px;right:8px;bottom:84px;max-width:420px;margin:0 auto;z-index:30;background:rgba(20,24,30,.94);color:#eef1f4;' +\n      'border:1px solid rgba(255,255,255,.18);border-radius:12px;padding:12px 14px;font:14px/1.45 system-ui,sans-serif;max-height:55vh;overflow:auto';\n    (document.getElementById('w3d') || document.body).append(el);\n  }\n  el.innerHTML = html + '<button type=\"button\" id=\"tmx\" style=\"position:absolute;top:6px;right:8px;background:none;border:0;color:inherit;font-size:20px;min-width:44px;min-height:44px;cursor:pointer\" aria-label=\"Close\">\u00d7</button>';\n  el.hidden = false; el.querySelector('#tmx').onclick = () => { el.hidden = true; };\n}\nconst EVIDENCE = '<b>T\u0177 Mawr (Great House), as it stood</b><p style=\"margin:.4em 0\">Built from the 1974 measured survey and the family album photographs, the same model as Great House II in Patagonia. Anything no photograph shows is a best guess.</p>' +\n  '<ul style=\"margin:0;padding-left:1.1em\"><li><b>Evidence:</b> two storeys, lime-washed front, stone gable-end bay at the west end, slate roof, three chimneys, small gabled porch (house-front and aerial photographs; 1974 survey for the main range)</li>' +\n  '<li><b>Evidence:</b> pantile range to the east, stable range with green doors and stone barn to the west (photographs)</li>' +\n  '<li><b>Best guess:</b> window sizes, the back of the house, lengths of the outbuildings, the line of each wall</li>' +\n  '<li><b>Placement:</b> at the church-side plot-209 reconstruction point; the model\u2019s placement is approximate</li></ul>' +\n  '<p style=\"margin:.5em 0 0\"><a href=\"/argentina-3d/\" style=\"color:#9cc3ff\">See it rebuilt in Patagonia \u203a</a></p>';\n\n(async () => {\n  try {\n    const W = await ready();\n    const { THREE, scene, camera } = W;\n    const a = W.world && W.world.anchors && W.world.anchors.tymawr; if (!a) return;\n    // the timeline builds its stage after the world is ready: wait for the stand-in (up to 90 s)\n    let standIn = null;\n    for (let i = 0; i < 180 && !(standIn = findStandIn(scene, a)); i++) await new Promise(r => setTimeout(r, 500));\n    if (!standIn) return;\n    const { GLTFLoader } = await import(LOADER);\n    const gl = await new Promise((ok, no) => new GLTFLoader().load(MODEL, ok, undefined, no));\n    const model = gl.scene; model.name = 'tymawr-model';\n    const yard = [];\n    model.traverse(o => {\n      if (!o.isMesh) return;\n      o.castShadow = true; o.receiveShadow = true;\n      if (o.material && o.material.name === 'gravel') {\n        o.material = o.material.clone(); yard.push(o.material);\n      }\n    });\n    // The flat gravel infill can mask the draped drive where the yard crosses it.\n    // Fade only that infill while Roads is enabled; the buildings and walls are unchanged.\n    let roadMode;\n    function syncYard() {\n      if (roadMode === W.state.roads) return;\n      roadMode = W.state.roads;\n      yard.forEach(m => { m.opacity = roadMode ? 0.18 : 1; m.transparent = !!roadMode; m.depthWrite = !roadMode; m.needsUpdate = true; });\n    }\n    syncYard();\n    document.getElementById('roads')?.addEventListener('change', syncYard);\n    model.rotation.y = UNDO_STANDIN_TURN; model.position.y = SINK;\n    const body = standIn.children.filter(c => c.isMesh);            // walls, roof, chimney, barn, barn roof\n    const walls = body[0];\n    const hide = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });\n    body.forEach(m => { m.userData.orig = m.material; m.material = hide; });\n    standIn.add(model); window.__w3dHouse = 'glb';\n    // follow the demolition: walls.scale.y runs 1 -> 0.14\n    const follow = () => { requestAnimationFrame(follow); const s = walls.scale.y; model.visible = s > 0.3; model.scale.y = Math.max(0.05, (s - 0.14) / 0.86); };\n    requestAnimationFrame(follow);\n    // tap the house for its evidence\n    const ray = new THREE.Raycaster(), v = new THREE.Vector2(); let down = null;\n    const canvas = document.getElementById('w3dc') || document.querySelector('canvas');\n    canvas.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });\n    canvas.addEventListener('pointerup', e => {\n      if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6 || !model.visible) return;\n      let p = model; while (p) { if (!p.visible) return; p = p.parent; }\n      const r = canvas.getBoundingClientRect(); v.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);\n      ray.setFromCamera(v, camera); if (ray.intersectObject(model, true).length) card(EVIDENCE);\n    });\n  } catch (err) { console.warn('T\u0177 Mawr model not loaded; the stand-in stays', err); }\n})();\n";
const MASKED_GUIDE_B64 = '';
function hdrs(type, maxAge) {
  return { 'content-type': type, 'cache-control': 'public, max-age=' + maxAge, 'x-content-type-options': 'nosniff',
    'access-control-allow-origin': '*', 'referrer-policy': 'no-referrer', 'x-bfe-app': 'wales-3d ' + VERSION };
}
function notFound(path) {
  return new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Not found · Wales in 3D</title>' +
    '<p style="font:16px/1.5 system-ui,sans-serif;margin:24px">Not found: ' + path.replace(/[<>&"]/g, '') + '. <a href="' + BASE + '">Open Wales in 3D</a>.</p>',
    { status: 404, headers: hdrs('text/html; charset=utf-8', 60) });
}
export default {
  async fetch(request) {
    const u = new URL(request.url);
    if (u.hostname !== 'bucklerfamily.estate') {
      const p = u.pathname === '/' ? '' : u.pathname.replace(/^\/+/, '');
      return Response.redirect(APEX + BASE + p + u.search, 301);
    }
    if (u.pathname === '/wales-3d') return Response.redirect(APEX + BASE + u.search, 301);
    if (!u.pathname.startsWith(BASE)) return notFound(u.pathname);
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Method not allowed', { status: 405, headers: { allow: 'GET, HEAD' } });
    let rest = decodeURIComponent(u.pathname.slice(BASE.length));
    if (rest === '' || rest.endsWith('/')) rest += 'index.html';
    if (rest.split('/').some(s => s === '..' || s === '.' || s.startsWith('.') && s !== '.well-known') || HIDDEN.has(rest)) return notFound(u.pathname);
    const ext = (rest.split('.').pop() || '').toLowerCase();
    const type = TYPES[ext] || 'application/octet-stream';
    if (rest === 'masked-guide.webp') {
      const upg = await fetch(SRC + 'deploy/masked-guide.b64', { cf: { cacheTtl: 300, cacheEverything: true } });
      if (!upg.ok) return new Response('guide unavailable', { status: 502 });
      const bin = atob((await upg.text()).trim()); const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return new Response(request.method === 'HEAD' ? null : bytes, { status: 200, headers: hdrs('image/webp', 86400) });
    }
    if (rest === 'house-model.js') {
      return new Response(request.method === 'HEAD' ? null : HOUSE_MODEL_JS, { status: 200, headers: hdrs(type, 300) });
    }
    const up = await fetch(SRC + rest.split('/').map(encodeURIComponent).join('/') + '?v=0.22.0', { cf: { cacheTtl: 120, cacheEverything: true } });
    if (up.status === 404) return notFound(u.pathname);
    if (!up.ok) return new Response('The Wales in 3D files could not be read just now (' + up.status + '). Please try again in a minute.', { status: 502, headers: hdrs('text/plain; charset=utf-8', 0) });
    const maxAge = ext === 'html' ? 60 : 300;
    if (rest === 'wales-engine.js' || rest === 'index.html') {
      let t = await up.text();
      t = t.replace('loadH3().then(() => { updateH3(true); loadHouseModel(pj); })', 'loadH3().then(() => { updateH3(true); })');
      return new Response(request.method === 'HEAD' ? null : t, { status: 200, headers: hdrs(type, maxAge) });
    }
    return new Response(request.method === 'HEAD' ? null : up.body, { status: 200, headers: hdrs(type, maxAge) });
  }
};
