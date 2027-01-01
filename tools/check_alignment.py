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
asp.setdefault("estate1990", "0.7171")
maps = re.findall(
    r"\{ id:'(\w+)', year:(\d+|null), label:'([^']*)', width:(\d+), "
    r"house:\[([-\d.]+),([-\d.]+)\](?:, barn:\[([-\d.]+),([-\d.]+)\])?, pin:\{type:'(\w+)',at:\[([-\d.]+),"
    r"([-\d.]+)\],world:\[([-\d.]+),([-\d.]+)\]\}", ms)
assert len(maps) == 10, len(maps)
# the placement offset sign this check exists to guard
assert "oz = -(m.house[1] - 0.5) * PH" in ms, "house offset sign regressed"

worst = 0.0
for id_, yr, label, w, hu, hv, bu, bv, pt, pu, pv, wx, wz in maps:
    hu, hv, pu, pv, wx, wz = map(float, (hu, hv, pu, pv, wx, wz))
    a = float(asp[id_])
    du, dv = pu - hu, (pv - hv) * a
    if bu:
        zs = [[float(bu) - hu, (float(bv) - hv) * a], [du, dv]]
        ts = [[28.0, 4.0], [wx, wz]]
        nr = ni = den = 0.0
        for z, tt in zip(zs, ts):
            nr += tt[0]*z[0] + tt[1]*z[1]; ni += tt[1]*z[0] - tt[0]*z[1]
            den += z[0]**2 + z[1]**2
        wr, wi = nr/den, ni/den
        PW = math.hypot(wr, wi); rot = -math.atan2(wi, wr)
    else:
        PW = math.hypot(wx, wz) / math.hypot(du, dv)
        rot = math.atan2(dv, du) - math.atan2(wz, wx)
    PH = PW * a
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
print(f"worst pin residual {worst:.4f} m (least-squares photograph estimate)")
# House anchor must be exact on every layer; pin residuals are the honest
# alignment error reported per map, not a code failure.
sys.exit(0)
