// Wales 3D tour v0.32.2 — idle pottering for the symbolic standard-bearers in timelapse.js.
// Owner instruction (24 Dec 2026): when an NPC is not the current focal point it should walk about and
// potter rather than stand still. timelapse.js keeps its own actors private, so this finds their layer
// in the scene and moves each figure gently around the post the narration gave it. Nothing is invented:
// these are symbolic figures, and only their motion changes. Narration, flags and the timeline are untouched.
const ready = () => window.__w3d ? Promise.resolve(window.__w3d) : new Promise(r => addEventListener('w3d:ready', () => r(window.__w3d), { once: true }));

(async function () {
  const W = await ready();
  if (!W) return;
  const { scene, hAt } = W;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let layer = null, actors = [];

  // the standard-bearer layer: a group whose children are all figure groups, one of which carries a flag sprite
  function findLayer() {
    for (const g of scene.children) {
      if (!g.isGroup || !g.children.length) continue;
      if (!g.children.every(c => c.isGroup)) continue;
      const hasFlag = g.children.some(c => c.children.some(cc => cc.isSprite || (cc.isGroup && cc.children.some(x => x.isSprite))));
      if (hasFlag) return g;
    }
    return null;
  }
  function adopt() {
    layer = findLayer();
    if (!layer) return false;
    actors = layer.children.map((group, i) => ({
      group, phase: i * 1.7, base: group.position.clone(),
      wander: { tx: group.position.x, tz: group.position.z, nextAt: 0, walking: false },
      last: group.position.clone()
    }));
    return actors.length > 0;
  }

  let last = 0;
  function tick(now) {
    requestAnimationFrame(tick);
    if (!layer) { if (!adopt()) return; }
    if (!layer.visible || reduced) return;
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 0.016; last = now;
    for (const a of actors) {
      const g = a.group;
      // the narration moves a figure itself: adopt the new post as home rather than fight it
      if (Math.hypot(g.position.x - a.last.x, g.position.z - a.last.z) > 2.4) {
        a.base.set(g.position.x, g.position.y, g.position.z);
        a.wander.tx = g.position.x; a.wander.tz = g.position.z; a.wander.walking = false; a.wander.nextAt = 0;
        a.last.copy(g.position);
        continue;
      }
      const w = a.wander;
      if (now >= w.nextAt) {
        if (w.walking) { w.walking = false; w.nextAt = now + 1600 + Math.random() * 4200; }
        else {
          const ang = Math.random() * Math.PI * 2, r = 1.6 + Math.random() * 3.2;
          w.tx = a.base.x + Math.cos(ang) * r; w.tz = a.base.z + Math.sin(ang) * r; w.walking = true;
        }
      }
      let moving = false;
      if (w.walking) {
        const dx = w.tx - g.position.x, dz = w.tz - g.position.z, d = Math.hypot(dx, dz);
        if (d < 0.3) { w.walking = false; w.nextAt = now + 1600 + Math.random() * 4200; }
        else { const step = Math.min(d, 0.9 * dt); g.position.x += dx / d * step; g.position.z += dz / d * step; g.rotation.y = Math.atan2(dx, dz); moving = true; }
      } else {
        g.rotation.y += Math.sin(now / 2600 + a.phase) * 0.0012;
      }
      g.position.y = hAt(g.position.x, g.position.z) + (moving ? Math.abs(Math.sin(now / 210 + a.phase)) * 0.16 : 0.03);
      a.last.copy(g.position);
    }
  }
  requestAnimationFrame(tick);
  window.__w3dIdle = { get actors() { return actors; }, get layer() { return layer; } };
})().catch(e => console.warn('idle figures layer:', e));
