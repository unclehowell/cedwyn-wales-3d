#!/usr/bin/env python3
"""Generate data/h3-maps.json: Uber H3 addresses + wireframe for every
Wales 3D map layer (owner 31 Dec 2026).

Real computed H3 indexes (h3 4.x), never hand-typed. Frame: house anchor
Great House Farm OSGB [316817, 173315] (data/world.json); offsets are
metres [east, south] from the farmhouse centre, matching the tour's
world x/z. Every layer gets: a wireframe resolution chosen for its
solved extent, the covering cell set for that extent (bounded count),
and the skewer pierce-point cell addresses (farmhouse centre, barn
west, church, Ely U-bend) at resolutions 11 and 12 plus the wireframe
resolution. Identical hex address = identical place on every map, so
the stacked wireframes prove scale/orientation and where each skewer
pierces each layer.

Run: python3 tools/build_h3_maps.py   (needs h3 and pyproj)
"""
import json
import math
import pathlib
import re

import h3
from pyproj import Transformer

ROOT = pathlib.Path(__file__).resolve().parent.parent
HOUSE_OS = (316817.0, 173315.0)
TO_LL = Transformer.from_crs(27700, 4326, always_xy=True)
TO_OS = Transformer.from_crs(4326, 27700, always_xy=True)

# Skewer pierce points, metres [east, south] from farmhouse centre.
SKEWERS = [
    ("farmhouse", "Farmhouse centre", [0, 0]),
    ("barn_west", "Barn west", [-28, 4]),
    ("church", "Church", [8, 56]),
    ("ely_ubend", "Ely U-bend", [650, -450]),
]
EDGE_M = {9: 174.4, 10: 65.9, 11: 24.9, 12: 9.4}
MAX_CELLS = 350


def offset_to_latlng(dx_east, dz_south):
    lon, lat = TO_LL.transform(HOUSE_OS[0] + dx_east, HOUSE_OS[1] - dz_south)
    return lat, lon


def ring_offsets(cell):
    ring = []
    for lat, lon in h3.cell_to_boundary(cell):
        e, n = TO_OS.transform(lon, lat)
        ring.append([round(e - HOUSE_OS[0], 1), round(HOUSE_OS[1] - n, 1)])
    return ring


def parse_maps():
    ms = (ROOT / "map-sandwich.js").read_text()
    md = (ROOT / "maps-data.js").read_text() if (ROOT / "maps-data.js").exists() else ""
    aspects = {k: float(v) for k, v in re.findall(r'"(\w+)": \{"aspect": ([\d.]+)', md)}
    # Fallback aspects measured from the held map photographs.
    aspects.setdefault("stewart1824", 1.3333); aspects.setdefault("tithe1841", 1.9111)
    aspects.setdefault("glebe1890", 0.8118); aspects.setdefault("os25", 0.985)
    aspects.setdefault("os25k", 0.9369); aspects.setdefault("pink1939", 0.6847)
    aspects.setdefault("redoutline", 2.0667); aspects.setdefault("wa231076", 1.4873)
    aspects.setdefault("lidar2022", 1.0); aspects.setdefault("estate1990", 0.7171)
    pat = re.compile(
        r"\{ id:'(\w+)', year:(\d+|null), label:'([^']*)', width:(\d+), "
        r"house:\[([-\d.]+),([-\d.]+)\](?:, barn:\[([-\d.]+),([-\d.]+)\])?, "
        r"pin:\{type:'(\w+)',at:\[([-\d.]+),([-\d.]+)\],world:\[([-\d.]+),([-\d.]+)\]\}")
    maps = []
    for m in pat.finditer(ms):
        (mid, yr, label, _w, hu, hv, bu, bv, pt, pu, pv, wx, wz) = m.groups()
        hu, hv, pu, pv, wx, wz = map(float, (hu, hv, pu, pv, wx, wz))
        a = aspects[mid]
        du, dv = pu - hu, (pv - hv) * a
        if bu is not None:
            zs = [[float(bu) - hu, (float(bv) - hv) * a], [du, dv]]
            ts = [[28.0, 4.0], [wx, wz]]
            nr = ni = den = 0.0
            for z, t in zip(zs, ts):
                nr += t[0] * z[0] + t[1] * z[1]
                ni += t[1] * z[0] - t[0] * z[1]
                den += z[0] ** 2 + z[1] ** 2
            wr, wi = nr / den, ni / den
            pw = math.hypot(wr, wi); rot = -math.atan2(wi, wr)
            residuals = [round(math.hypot(wr * z[0] - wi * z[1] - t[0],
                                          wi * z[0] + wr * z[1] - t[1]), 1)
                         for z, t in zip(zs, ts)]
        else:
            pw = math.hypot(wx, wz) / math.hypot(du, dv)
            rot = math.atan2(dv, du) - math.atan2(wz, wx)
            residuals = [0.0]
        ph = pw * a
        ox, oz = -(hu - 0.5) * pw, -(hv - 0.5) * ph
        corners = []
        for u, v in [(0, 0), (1, 0), (1, 1), (0, 1)]:
            lx, lz = ox + (u - 0.5) * pw, oz + (v - 0.5) * ph
            corners.append([lx * math.cos(rot) + lz * math.sin(rot),
                            -lx * math.sin(rot) + lz * math.cos(rot)])
        maps.append({
            "id": mid, "year": None if yr == "null" else int(yr), "label": label,
            "solved_width_m": round(pw), "solved_height_m": round(ph),
            "rotation_deg": round(math.degrees(rot), 1),
            "residuals_m": residuals, "corners": corners,
        })
    assert len(maps) == 10, len(maps)
    return maps


def covering(corners):
    poly = [offset_to_latlng(x, z) for x, z in corners]
    for res in (12, 11, 10, 9):
        cells = sorted(h3.polygon_to_cells(h3.LatLngPoly(poly), res))
        if len(cells) <= MAX_CELLS:
            return res, cells
    return 9, sorted(h3.polygon_to_cells(h3.LatLngPoly(poly), 9))


def main():
    out_maps = []
    for m in parse_maps():
        res, cells = covering(m.pop("corners"))
        pierce = []
        for sid, name, (dx, dz) in SKEWERS:
            lat, lon = offset_to_latlng(dx, dz)
            pierce.append({
                "skewer": sid, "name": name, "offset_m": [dx, dz],
                "lat": round(lat, 7), "lon": round(lon, 7),
                "cell_wireframe": h3.latlng_to_cell(lat, lon, res),
                "cell_res11": h3.latlng_to_cell(lat, lon, 11),
                "cell_res12": h3.latlng_to_cell(lat, lon, 12),
                "ring_res11": ring_offsets(h3.latlng_to_cell(lat, lon, 11)),
            })
        out_maps.append({
            **m, "h3_resolution": res, "h3_edge_m": EDGE_M[res],
            "cell_count": len(cells),
            "cells": [{"id": c, "ring": ring_offsets(c)} for c in cells],
            "pierce": pierce,
        })
        print(m["id"], "res", res, "cells", len(cells),
              "width", m["solved_width_m"], "rot", m["rotation_deg"],
              "residuals", m["residuals_m"])
    data = {
        "meta": {
            "generated_by": "tools/build_h3_maps.py (h3 4.x, pyproj EPSG:27700<->4326)",
            "house_anchor_osgb": list(HOUSE_OS),
            "frame": "offsets metres [east, south] from farmhouse centre",
            "note": "Identical H3 address = identical place on every map layer. "
                    "Wireframe resolution per layer extent; skewer pierce "
                    "addresses also at resolutions 11 and 12. Map pins are "
                    "photograph estimates, not georeferenced scans.",
        },
        "skewers": [{"id": s, "name": n, "offset_m": o} for s, n, o in SKEWERS],
        "maps": out_maps,
    }
    dest = ROOT / "data" / "h3-maps.json"
    dest.write_text(json.dumps(data, separators=(",", ":")) + "\n")
    print("wrote", dest, dest.stat().st_size, "bytes")


if __name__ == "__main__":
    main()
