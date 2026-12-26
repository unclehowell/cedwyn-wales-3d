#!/usr/bin/env python3
"""Static checks for Wales 3D v0.37.1 (text only; does not execute app code)."""
import pathlib, json, hashlib, sys
ROOT = pathlib.Path(__file__).resolve().parent.parent
fail = []
def check(ok, msg):
    if not ok: fail.append(msg)
check((ROOT / "VERSION").read_text().strip() == "0.37.1", "VERSION")
tracks = json.loads((ROOT / "data/tracks.json").read_text())
check(tracks["stops"]["e1793"] == {"tracks": ["lordship", "other"], "primary": "lordship"}, "e1793 track")
wi = json.loads((ROOT / "weekly-publish/index.json").read_text())
total = 0
for p in wi["packs"]:
    blob = (ROOT / "weekly-publish/packs" / (p["sha256"] + ".json")).read_bytes()
    check(hashlib.sha256(blob).hexdigest() == p["sha256"], f"pack hash {p['decade']}")
    rows = json.loads(blob)["rows"]; total += len(rows)
    for r in rows:
        if r["event"]["id"] == "e1793":
            check(r["event"]["tracks"] == ["lordship", "other"] and r["event"]["primaryTrack"] == "lordship", "pack e1793 tracks")
            check("Great House freehold not named" in r["episode"]["summary"], "pack e1793 summary")
check(total == 237, f"stops {total}")
for name in ["timelapse.js", "index.html", "tour-subtitles.mjs"]:
    s = (ROOT / name).read_text()
    check("Great House freehold not named" in s, f"{name} 1793 wording")
    check("Llandough lordship link to be proved" not in s, f"{name} provisional wording gone")
print(json.dumps({"failed": fail, "stops": total}))
sys.exit(1 if fail else 0)
