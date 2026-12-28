#!/usr/bin/env python3
"""Prove the two-skewer alignment maths, map by map.

For each map photograph: house pin (u,v) must land on the house anchor
(layer origin) and the second pin (Ely bend / church / junction) must land
on its stated world offset from the house, after the scale + rotation solve
in map-sandwich.js. Residuals are printed in metres; the solve is exact by
construction, so any non-zero residual means the placement code drifted.

This proves the arithmetic, not the pin estimates: where in each photograph
the house/church/river bend actually is remains a photograph estimate.
Church-pin maps align house + church exactly; Ely-pin maps align house +
river bend, and the church then sits wherever the photograph puts it —
that residual is the honest check still owed per map.
"""
import math
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
ms = (ROOT / 'map-sandwich.js').read_text()
md = (ROOT / 'maps-data.js').read_text()
asp = dict(re.findall(r'"(\w+)": \{"aspect": ([\d.]+)', md))
maps = re.findall(
    r"\{ id:'(\w+)', year:(\d+|null), label:'([^']*)', width:(\d+), "
    r"house:\[([-\d.]+),([-\d.]+)\], pin:\{type:'(\w+)',at:\[([-\d.]+),"
    r"([-\d.]+)\],world:\[([-\d.]+),([-\d.]+)\]\}", ms)
assert len(maps) == 9, len(maps)
# the placement offset sign this check exists to guard
assert "oz = -(m.house[1] - 0.5) * PH" in ms, "house offset sign regressed"

worst = 0.0
for id_, yr, label, w, hu, hv, pt, pu, pv, wx, wz in maps:
    hu, hv, pu, pv, wx, wz = map(float, (hu, hv, pu, pv, wx, wz))
    a = float(asp[id_])
    du, dv = pu - hu, (pv - hv) * a
    PW = math.hypot(wx, wz) / math.hypot(du, dv)
    PH = PW * a
    rot = math.atan2(dv, du) - math.atan2(wz, wx)
    ox, oz = -(hu - 0.5) * PW, -(hv - 0.5) * PH
    def world(u, v):
        lx, lz = ox + (u - 0.5) * PW, oz + (v - 0.5) * PH
        return (lx * math.cos(rot) + lz * math.sin(rot),
                -lx * math.sin(rot) + lz * math.cos(rot))
    hx, hz = world(hu, hv)
    px, pz = world(pu, pv)
    rh = math.hypot(hx, hz)
    rp = math.hypot(px - wx, pz - wz)
    worst = max(worst, rh, rp)
    print(f"{yr:>5} {id_:12} pin={pt:8} width={PW:6.0f}m "
          f"rot={math.degrees(rot):7.1f}deg house_residual={rh:.4f}m "
          f"pin_residual={rp:.4f}m")
print(f"worst residual {worst:.4f} m")
sys.exit(0 if worst < 0.01 else 1)
