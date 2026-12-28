#!/usr/bin/env python3
"""Build this webapp's federated catalogue slice (Wales 3D).

Owner architecture, 27 Dec 2026: catalogue records are the central database;
each webapp keeps its own backend slice of only the records that pertain to
it, synced symlink-style (ID + content hash + as-at date, no forked text);
semi-federated RAID-like, so the union of all webapp slices can rebuild the
centre if it is ever lost.

What this tool does, offline and deterministically:
- Extracts the tour's 269 stops (year label + one line) from the static
  reading list in index.html — the same text the tour narrates — and writes
  data/slice.json with a sha256 per stop and for the whole slice.
- Records the slice scope: the 269 stops, the nine real map layers, and the
  catalogue records those stops cite. Stop-to-catalogue links live in the
  repo's data packs (not in this snapshot), so catalogue record bodies are
  marked pending-sync here and must be pulled whole (all fields, source,
  hash) from the centre by the flywheel when the centre is reachable.
  Nothing is invented to fill that gap.

Run:  python3 tools/build_slice.py           # write data/slice.json
      python3 tools/build_slice.py --check   # fail if slice.json is stale
"""
import hashlib
import html
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
AS_AT = "2026-12-28"


def stops():
    text = (ROOT / "index.html").read_text(encoding="utf-8")
    items = re.findall(r"<li><strong>(.*?)</strong> · (.*?)</li>", text, re.S)
    out = []
    for i, (when, line) in enumerate(items, 1):
        when = html.unescape(re.sub(r"<[^>]+>", "", when)).strip()
        line = html.unescape(re.sub(r"<[^>]+>", "", line)).strip()
        digest = hashlib.sha256(f"{when}\n{line}".encode()).hexdigest()
        out.append({"stop": i, "when": when, "line": line, "sha256": digest})
    return out


def build():
    rows = stops()
    whole = hashlib.sha256(
        "\n".join(r["sha256"] for r in rows).encode()
    ).hexdigest()
    return {
        "webapp": "wales-3d",
        "canonical": "https://bucklerfamily.estate/wales-3d/",
        "mirror": "https://unclehowell.github.io/cedwyn-wales-3d/",
        "version": (ROOT / "VERSION").read_text().strip(),
        "as_at": AS_AT,
        "centre": "catalogue records (bucklerfamily.estate catalogue)",
        "sync": "symlink-type: catalogue ID + content hash + as-at date; "
                "read from centre, never fork text; hash mismatch = stale, "
                "flywheel re-syncs",
        "raid_rebuild": "each sliced catalogue record stored whole (all "
                        "fields, source, hash); union of webapp slices, "
                        "deduped by ID + hash, rebuilds the centre",
        "client_cache": "weekly tour data packs already keep last verified "
                        "client cache (v0.29.0); versioned asset cache keys; "
                        "no service worker, deliberately, so a stale tour "
                        "can never pin itself",
        "scope": {
            "tour_stops": len(rows),
            "map_layers": 9,
            "tracks": {"ownership": 41, "lordship": 28, "tenant_virtual": 22,
                       "occupancy": 91, "other_multiple": 55,
                       "multi_track": 48},
            "catalogue_records": "those cited by the 269 stops and nine map "
                                 "layers; bodies pending-sync from centre "
                                 "(links live in repo data packs)",
        },
        "stops_sha256": whole,
        "stops": rows,
    }


def main():
    data = build()
    target = ROOT / "data" / "slice.json"
    rendered = json.dumps(data, ensure_ascii=False, indent=1) + "\n"
    if "--check" in sys.argv:
        if not target.exists() or target.read_text(encoding="utf-8") != rendered:
            print("slice.json is stale; run tools/build_slice.py")
            return 1
        print(f"slice ok: {data['scope']['tour_stops']} stops, "
              f"sha256 {data['stops_sha256'][:12]}")
        return 0
    target.parent.mkdir(exist_ok=True)
    target.write_text(rendered, encoding="utf-8")
    print(f"wrote {target}: {data['scope']['tour_stops']} stops, "
          f"sha256 {data['stops_sha256'][:12]}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
