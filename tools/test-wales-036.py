#!/usr/bin/env python3
"""Unit and geometry checks for Wales 3D v0.36.0."""
import json, math, pathlib, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parents[1]

def fail(msg):
    print('FAIL:', msg)
    sys.exit(1)

# Farmhouse era helper via node
js = r'''
import { farmhouseShouldShow } from './farmhouse-era.js';
import fs from 'fs';
const tl = JSON.parse(fs.readFileSync('./data/timeline.json','utf8'));
const demIdx = tl.events.findIndex(e => e.demolish);
const ids = Object.fromEntries(tl.events.map((e,i)=>[e.id,i]));
const show = id => farmhouseShouldShow(tl.events[ids[id]], { index: ids[id], demIdx });
const cases = {
  e1535:false, e1543:false, e1545:false, e1547:false, e1600housefabric:false,
  e1667:true, e1841:true, e1988refused:true, e1988:true, e1989resurvey:false, e1994b:false
};
for (const [id, want] of Object.entries(cases)) {
  if (!(id in ids)) { console.error('missing', id); process.exit(1); }
  if (show(id) !== want) { console.error('farmhouse', id, 'got', show(id), 'want', want); process.exit(1); }
}
console.log('farmhouse-era ok');
'''
r = subprocess.run(['node', '--input-type=module', '-e', js], cwd=ROOT, capture_output=True, text=True)
if r.returncode:
    fail(r.stdout + r.stderr)
print(r.stdout.strip())

# River Ely alignment around parcels 9 and 10
parcels = json.loads((ROOT/'data/parcels59.json').read_text())
rivers = json.loads((ROOT/'data/rivers-0.json').read_text())
ely = []
for river in rivers:
    if 'ely' in (river.get('n') or '').lower() and river.get('c') == 'river':
        ely.extend(river.get('p') or [])
if len(ely) < 20:
    fail('River Ely geometry missing')

def centroid(pid):
    rec = next(p for p in parcels['parcels'] if p['id'] == pid)
    ring = rec['rings'][0]
    return sum(p[0] for p in ring)/len(ring), sum(p[1] for p in ring)/len(ring)

for pid in ('9', '10'):
    cx, cz = centroid(pid)
    dist = min(math.hypot(x-cx, z-cz) for x, z in ely)
    if dist > 120:
        fail(f'parcel {pid} is {dist:.1f} m from River Ely; expected the bend to sit beside parcels 9 and 10')
    print(f'parcel {pid} nearest Ely {dist:.1f} m')

# Flywheel slot layout
from importlib.machinery import SourceFileLoader
# replicate JS path rules
def flywheel(year, week):
    century = (year // 100) * 100
    decade = (year // 10) * 10
    path = f'{year:04d}/W{week:02d}/map-week.xml'
    return f'wales-maps-{century:04d}-{century+99:04d}', f'decade-{decade:04d}', path

repo, branch, path = flywheel(1824, 1)
slot = ROOT/'map-weeks'/repo/branch/path
if not slot.is_file():
    fail(f'missing flywheel slot {slot}')
xml = slot.read_text()
if 'map-week' not in xml or '1824' not in xml:
    fail('1824 map-week.xml is incomplete')
print('flywheel slot ok')

# Existing weekly-content pilot still present
if not (ROOT/'weekly-publish/index.json').is_file():
    fail('weekly-publish index missing')
print('weekly-content pilot retained')

# Version files agree
if (ROOT/'VERSION').read_text().strip() != '0.36.0':
    fail('VERSION is not 0.36.0')
print('PASS')
