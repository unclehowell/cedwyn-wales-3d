#!/usr/bin/env python3
"""Build data/inspire2027.json — 2027 top layer, HMLR INSPIRE Index Polygons.

Owner 2 Jan 2027: utilise INSPIRE/general-boundaries guide as map layer
2027 Wales 3D, map to Uber H3, align landmarks.

Interpretation (labelled in UI): INSPIRE index polygons show the
INDICATIVE position/extent of registered freehold property. General
boundaries only — NOT title, NOT the legal boundary, extent of a title
cannot be established from them (HMLR dataset page).

Source (free, no paid route): HM Land Registry INSPIRE Index Polygons,
Vale of Glamorgan Council .gml, Use land and property data service:
  https://use-land-property-data.service.gov.uk/datasets/inspire
  https://use-land-property-data.service.gov.uk/datasets/inspire/download
Licence: Open Government Licence. Required attribution (year = supply):
  "This information is subject to Crown copyright and database rights
   [year] and is reproduced with the permission of HM Land Registry."
  "The polygons (including the associated geometry, namely x, y
   co-ordinates) are subject to Crown copyright and database rights
   [year] Ordnance Survey AC0000851063."
Conditions: https://use-land-property-data.service.gov.uk/datasets/inspire/#conditions
MapMyLot checked and NOT used: free lookups only (5/day), boundary
files are paid Report/Pro, terms forbid bulk/automated collection —
official HMLR download is the free reusable route.

Usage (attended batch, after downloading the Vale of Glamorgan .gml):
  python3 tools/build_inspire2027.py /path/to/vale-of-glamorgan.gml [supply_year]
Without a GML argument it regenerates the extent/skewer/H3 scaffold
(polygons empty, status awaiting-gml-clip) so counts below are the
tour-extent upper bound, never presented as polygon counts.

Frame: house anchor OSGB [316817,173315]; offsets metres [east,south]
from farmhouse centre, matching tour world x/z and data/h3-maps.json.
Clip: tour extent 2000x2000 m centred on farmhouse (2022 LiDAR extent).
H3: real computed indexes res 10 + 11 intersecting clipped polygons
(and extent scaffold); skewer pierce addresses res 10/11/12.
Landmarks never move: farmhouse [0,0], barn west [-28,4], church
[8,56], Ely U-bend [650,-450]. Parcel A/B distinct, never additive.
WA231076 + WA240304 amalgamated 2 Feb 1987 noted in modal; INSPIRE
polygon(s) at the farmhouse are indicative extent only, title numbers
are not in the INSPIRE dataset and are not inferred.
Tithe plot 211 orchard: analytical, unproved — not drawn as fact.
"""
import json, pathlib, re, sys
import h3
from pyproj import Transformer

ROOT = pathlib.Path(__file__).resolve().parent.parent
HOUSE_OS = (316817.0, 173315.0)
HALF = 1000.0
TO_LL = Transformer.from_crs(27700, 4326, always_xy=True)
TO_OS = Transformer.from_crs(4326, 27700, always_xy=True)
SKEWERS = [("farmhouse","Farmhouse centre",[0,0]),("barn_west","Barn west",[-28,4]),
           ("church","Church",[8,56]),("ely_ubend","Ely U-bend",[650,-450])]

def latlng(dx, dz_south):
    lon, lat = TO_LL.transform(HOUSE_OS[0]+dx, HOUSE_OS[1]-dz_south)
    return lat, lon

def ring_offsets(cell):
    out=[]
    for lat, lon in h3.cell_to_boundary(cell):
        e,n = TO_OS.transform(lon,lat)
        out.append([round(e-HOUSE_OS[0],1), round(HOUSE_OS[1]-n,1)])
    return out

def cells_for_polygon_latlng(ring_ll, res):
    # h3 4.x polygon fill; ring as (lat,lng)
    poly = h3.LatLngPoly(ring_ll)
    return set(h3.polygon_to_cells(poly, res))

def extent_cells(res):
    corners=[latlng(-HALF,-HALF),latlng(HALF,-HALF),latlng(HALF,HALF),latlng(-HALF,HALF)]
    return cells_for_polygon_latlng(corners, res)

def parse_gml(path):
    """Yield (inspire_id, [(e,n),...]) from HMLR INSPIRE GML (EPSG:27700)."""
    text = pathlib.Path(path).read_text(errors="replace")
    # split per feature; INSPIRE id in <LR:inspireID> or gml:id
    feats = re.split(r"<(?:\w+:)?(?:LandRegistry-)?[Ii]nspire[Pp]olygon\b", text)
    for f in feats[1:]:
        mid = re.search(r"inspireID[^>]*>(\d+)<", f) or re.search(r'gml:id="[^"]*?(\d+)"', f)
        rings=[]
        for pos in re.findall(r"<(?:\w+:)?posList[^>]*>([\d\.\-\s]+)</", f):
            nums=[float(x) for x in pos.split()]
            rings.append([(nums[i],nums[i+1]) for i in range(0,len(nums)-1,2)])
        if rings:
            yield (mid.group(1) if mid else None), rings

def main():
    gml = sys.argv[1] if len(sys.argv)>1 else None
    year = int(sys.argv[2]) if len(sys.argv)>2 else 2027
    polygons=[]; cells10=set(); cells11=set()
    if gml:
        for iid, rings in parse_gml(gml):
            for ring in rings:
                offs=[[round(e-HOUSE_OS[0],1), round(HOUSE_OS[1]-n,1)] for e,n in ring]
                if not any(abs(x)<=HALF and abs(z)<=HALF for x,z in offs):
                    continue
                # clip vertices to extent (display clip; counts use full ring)
                clipped=[[max(-HALF,min(HALF,x)),max(-HALF,min(HALF,z))] for x,z in offs]
                ring_ll=[latlng(x,z) for x,z in offs]
                c10=cells_for_polygon_latlng(ring_ll,10); c11=cells_for_polygon_latlng(ring_ll,11)
                cells10|=c10; cells11|=c11
                polygons.append({"inspire_id":iid,"ring_offsets_m":clipped,
                                 "h3_res10":sorted(c10),"h3_res11":sorted(c11)})
        status="clipped-from-official-gml"
    else:
        cells10=extent_cells(10); cells11=extent_cells(11)
        status="awaiting-gml-clip-extent-scaffold-only"
    pierce=[]
    for sid,name,off in SKEWERS:
        lat,lon=latlng(*off)
        pierce.append({"skewer":sid,"name":name,"offset_m":off,"lat":round(lat,7),"lon":round(lon,7),
            "cell_res10":h3.latlng_to_cell(lat,lon,10),
            "cell_res11":h3.latlng_to_cell(lat,lon,11),
            "cell_res12":h3.latlng_to_cell(lat,lon,12),
            "ring_res11":ring_offsets(h3.latlng_to_cell(lat,lon,11))})
    # modern reference drift per older layer: held residuals from h3-maps.json
    drift=[]
    hm=json.loads((ROOT/"data/h3-maps.json").read_text())
    for m in hm["maps"]:
        drift.append({"id":m["id"],"year":m["year"],"residuals_m":m["residuals_m"],
                      "note":"photograph estimate vs modern H3/skewer frame; landmark not moved"})
    data={
      "meta":{"layer":"inspire2027","year":2027,"status":status,
        "label":"2027 INSPIRE index polygons · indicative extent, general boundaries — not title",
        "source":"HM Land Registry INSPIRE Index Polygons, Vale of Glamorgan Council .gml",
        "source_url":"https://use-land-property-data.service.gov.uk/datasets/inspire",
        "download_url":"https://use-land-property-data.service.gov.uk/datasets/inspire/download",
        "licence":"Open Government Licence",
        "attribution":[f"This information is subject to Crown copyright and database rights {year} and is reproduced with the permission of HM Land Registry.",
                       f"The polygons (including the associated geometry, namely x, y co-ordinates) are subject to Crown copyright and database rights {year} Ordnance Survey AC0000851063."],
        "conditions_url":"https://use-land-property-data.service.gov.uk/datasets/inspire/#conditions",
        "house_anchor_osgb":list(HOUSE_OS),"clip_half_extent_m":HALF,
        "notes":["Indicative extent of registered freehold property; general boundaries only, not title, extent of a title cannot be established from INSPIRE polygons.",
                 "WA231076 and WA240304 amalgamated 2 Feb 1987 (catalogue); INSPIRE carries no title numbers, none inferred.",
                 "Parcel A and Parcel B distinct, never additive. Tithe plot 211 orchard analytical/unproved, not drawn as fact.",
                 "Landmarks never move to fit polygons; drift reported per older layer."]},
      "skewers":pierce,
      "h3":{"res10_cell_count":len(cells10),"res11_cell_count":len(cells11),
            "res10_cells":sorted(cells10),"res11_cells":sorted(cells11),
            "res10_rings":{c:ring_offsets(c) for c in sorted(cells10)},
            "counts_basis":"polygon-intersecting" if gml else "tour-extent upper bound, polygons not yet clipped"},
      "polygon_count":len(polygons),"polygons":polygons,
      "modern_reference_drift":drift}
    out=ROOT/"data/inspire2027.json"
    out.write_text(json.dumps(data))
    print(status,"polygons",len(polygons),"res10",len(cells10),"res11",len(cells11))
    for p in pierce: print(p["skewer"],p["offset_m"],p["cell_res10"],p["cell_res11"],p["cell_res12"])

if __name__=="__main__":
    main()
