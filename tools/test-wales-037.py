#!/usr/bin/env python3
"""Static checks for Wales 3D v0.37.0 (text only; does not execute app code)."""
import pathlib, json, hashlib, sys
ROOT = pathlib.Path(__file__).resolve().parent.parent
fail = []
def check(ok, msg):
    if not ok: fail.append(msg)
check((ROOT / "VERSION").read_text().strip() == "0.37.0", "VERSION")
tracks = json.loads((ROOT / "data/tracks.json").read_text())
check(len(tracks["stops"]) == 237, f"track stops {len(tracks['stops'])}")
check(tracks["stops"]["e1793"] == {"tracks": ["lordship"], "primary": "lordship"}, "e1793 track")
wi = json.loads((ROOT / "weekly-publish/index.json").read_text())
total = 0
for p in wi["packs"]:
    blob = (ROOT / "weekly-publish/packs" / (p["sha256"] + ".json")).read_bytes()
    check(hashlib.sha256(blob).hexdigest() == p["sha256"], f"pack hash {p['decade']}")
    rows = json.loads(blob)["rows"]; total += len(rows)
    for r in rows:
        check(r["event"].get("tracks") and r["event"].get("primaryTrack"), f"tracks {r['event']['id']}")
check(total == 237, f"stops {total} (held bundle must stay unpublished)")
tl = (ROOT / "timelapse.js").read_text()
for bad in ["flagTexture", "flags.welsh", "flags.union", "pauseTourForExplore() {\n    if (playing)"]:
    check(bad not in tl, f"timelapse still has {bad}")
for good in ["trackOf", "Subtitle colour = track", "wasPlaying", "synthStartedAt", "e1793: 'Bute buys Cogan/Cardiff estates; Llandough lordship link to be proved.'"]:
    check(good in tl, f"timelapse missing {good}")
npc = (ROOT / "npc.js").read_text()
check("window.__tl?.stop" not in npc, "street still stops tour")
check("n.id === activeInst" in npc, "npc active-only")
people = (ROOT / "people-npcs.js").read_text()
check("p.group.visible = on;" in people, "people cast-only")
idx = (ROOT / "index.html").read_text()
check("0.37.0" in idx and "Llandough lordship link to be proved" in idx, "index version/1793")
print(json.dumps({"failed": fail, "stops": total, "trackStops": len(tracks["stops"])}))
sys.exit(1 if fail else 0)
