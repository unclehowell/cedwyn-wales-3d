// Wales 3D v0.63.0 — dual central database read (owner 29 Dec 2026 09:42).
// Flag OFF by default: no fetch, no visible change, playback/Interactive
// defaults untouched. ?dual_db=shadow reads the union and logs counts only;
// ?dual_db=on exposes the union with explicit status. Rollback = flag off.
// Catalogue = Parcel A/B/A1/C evidence + necessary root-title links.
// Kissed Frogs = quarantine. Status is explicit; never silently mixed.
const mode = new URLSearchParams(location.search).get('dual_db') || 'off';
window.__w3dDualDb = { mode, status: 'off' };
if (mode === 'shadow' || mode === 'on') {
  const load = async (path, source_db, record_status) => {
    const d = await (await fetch(path)).json();
    return (d.records || d.stops || []).map((r, i) => ({
      id: r.id || `stop-${r.stop ?? i + 1}`,
      fingerprint: r.fingerprint || r.sha256 || null,
      source_db, record_status, payload: r,
    }));
  };
  Promise.all([
    load('data/slice.json', 'catalogue', 'catalogue'),
    load('data/slice.kissed-frogs.json', 'kissed_frogs', 'kissed-frogs-quarantine'),
  ]).then(([cat, kf]) => {
    const union = new Map(); let deduped = 0; const mismatches = [];
    for (const r of [...kf, ...cat]) { // catalogue wins on same ID
      const prev = union.get(r.id);
      if (prev) {
        deduped++;
        if (prev.fingerprint && r.fingerprint && prev.fingerprint !== r.fingerprint)
          mismatches.push(r.id);
        if (prev.source_db === 'catalogue') continue;
      }
      union.set(r.id, r);
    }
    const counts = { catalogue: cat.length, kissed_frogs: kf.length,
      deduped, union: union.size, mismatches };
    const reconciles = cat.length + kf.length - deduped === union.size;
    window.__w3dDualDb = { mode, status: mismatches.length ? 'halted-fingerprint-mismatch' : 'ready',
      counts, reconciles, records: mode === 'on' && !mismatches.length ? [...union.values()] : undefined };
    console.info('[dual-db]', mode, counts, 'reconciles:', reconciles);
  }).catch(e => { window.__w3dDualDb = { mode, status: 'error', error: String(e) }; });
}
