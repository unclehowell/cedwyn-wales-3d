#!/usr/bin/env python3
"""One-time apply of the 237 Wales 3D stops: 100 live rows + 137 queued rows, all at the owner's stop bar.

Sources (all verified by the pinned sha256 of the regenerated index):
- weekly-content rows already on main (100 live rows);
- the staged row payloads and the two stop-bar overlays already posted in issue 57 comments;
- .github/wales-apply/overrides.b64: the 10 rows not recoverable from comments
  (9 lost to a CRC-corrupt payload in comment 8001758114, and the later-corrected e1990probate).
Writes rows, 36 decade packs and the index, checks the index sha256, commits, comments on #57,
then removes itself and its payload.
"""
import base64, datetime as dt, gzip, hashlib, json, lzma, os, re, subprocess, sys, urllib.request

REPO = "unclehowell/cedwyn-wales-3d"
ISSUE = 57
OV_B64_SHA = "5021e417a4033e80aac3d537312c49fee46404abe29587c83d549cc8b92936ba"
OV_PAYLOAD_SHA = "38491aee3f08881cc48c48f6904a1140087dd1ece028ed186f6e35a3c1e5a957"
INDEX_SHA = "3eb8e2a0d8a96210bc388bf57836d2adbbb0e03c1cf6d86c3e4061c039b31d3e"
DRY = os.environ.get("DRY") == "1"

def encode(v):
    return (json.dumps(v, ensure_ascii=False, separators=(",", ":")) + "\n").encode()

def bucket(row):
    day = row.get("weekDate"); e = row["event"]; eid = e["id"]; t = e["t"]
    if day:
        d = dt.date.fromisoformat(day); wk = d.isocalendar(); yr = wk.year
        key = "weeks/%04d/W%02d/%s.json" % (yr, wk.week, eid)
    else:
        yr = int(t); key = "no-exact-week/%04d/%s.json" % (yr, eid)
    return (yr // 50) * 50, (yr // 10) * 10, key

def fail(msg):
    print("FAIL:", msg); sys.exit(1)

def fetch_comments():
    if os.environ.get("COMMENTS_FILE"):
        return json.load(open(os.environ["COMMENTS_FILE"]))
    out, page = [], 1
    while True:
        req = urllib.request.Request(
            "https://api.github.com/repos/%s/issues/%d/comments?per_page=100&page=%d" % (REPO, ISSUE, page),
            headers={"Accept": "application/vnd.github+json", "User-Agent": "pally-apply",
                     "Authorization": "Bearer " + os.environ.get("GITHUB_TOKEN", "")})
        batch = json.load(urllib.request.urlopen(req, timeout=60))
        out += batch
        if len(batch) < 100: break
        page += 1
    return out

def decode_block(s):
    try:
        return json.loads(s)
    except Exception:
        pass
    try:
        raw = base64.b64decode(s, validate=False)
        if raw[:2] == b"\x1f\x8b":
            return json.loads(gzip.decompress(raw).decode("utf-8"))
    except Exception:
        return None
    return None

def main():
    # 1. base rows on main
    base = {}
    existing = set()
    for dp, dn, fn in os.walk("weekly-content"):
        for f in fn:
            if f.endswith(".json"):
                p = os.path.join(dp, f).replace(os.sep, "/")
                existing.add(p)
                r = json.load(open(p, encoding="utf-8"))
                base[r["event"]["id"]] = r
    if len(base) != 100: fail("base rows %d" % len(base))

    # 2. staged rows and overlays from issue 57 comments
    crow, ovs = {}, []
    for c in sorted(fetch_comments(), key=lambda c: c.get("created_at", "")):
        body = c.get("body") or ""
        if not body.startswith("Karpathy"): continue
        for m in re.finditer(r"```[a-zA-Z]*\n(.*?)```", body, re.S):
            obj = decode_block(m.group(1).strip())
            if obj is None: continue
            if isinstance(obj, dict) and obj and all(isinstance(v, dict) for v in obj.values()):
                items = list(obj.values())
            elif isinstance(obj, list):
                items = obj
            else:
                continue
            for it in items:
                if not isinstance(it, dict): continue
                if "event" in it and "episode" in it:
                    r = json.loads(json.dumps(it)); r.pop("path", None)
                    crow[r["event"]["id"]] = r
                elif "eventTitle" in it and "summary" in it and "id" in it:
                    ovs.append(it)
    if len(ovs) != 237: fail("overlay count %d" % len(ovs))

    # 3. overlays
    for o in ovs:
        for src in (base, crow):
            if o["id"] in src:
                r = src[o["id"]]
                r["event"]["title"] = o.get("eventTitle", r["event"].get("title"))
                r["episode"]["title"] = o.get("episodeTitle", r["episode"].get("title"))
                r["episode"]["summary"] = o.get("summary", r["episode"].get("summary"))
                r["episode"]["spokenDate"] = o.get("spokenDate", r["episode"].get("spokenDate"))

    # 4. overrides
    b64 = open(".github/wales-apply/overrides.b64").read().strip()
    if hashlib.sha256(b64.encode()).hexdigest() != OV_B64_SHA: fail("overrides b64 sha")
    raw = lzma.decompress(base64.b64decode(b64))
    if hashlib.sha256(raw).hexdigest() != OV_PAYLOAD_SHA: fail("overrides sha")
    rows = {}
    rows.update(base)
    rows.update(crow)
    rows.update(json.loads(raw)["rows"])
    if len(rows) != 237: fail("rows %d" % len(rows))

    # canonical key order for every row (the published files use this order)
    ORDER = ("event", "episode", "locales", "order", "weekDate", "upstreamEventIds")
    for eid, row in list(rows.items()):
        rows[eid] = {k: row[k] for k in ORDER if k in row}

    # 5. paths: every row maps to a unique slot; existing files are exactly the 100 base slots
    paths = {}
    for eid, row in rows.items():
        half, dec, key = bucket(row)
        path = "weekly-content/%04d-%04d/decade-%04d/%s" % (half, half + 49, dec, key)
        if path in paths: fail("duplicate path " + path)
        paths[path] = row
    basepaths = set()
    for eid, row in base.items():
        half, dec, key = bucket(row)
        basepaths.add("weekly-content/%04d-%04d/decade-%04d/%s" % (half, half + 49, dec, key))
    if existing != basepaths: fail("weekly-content on main is not the 100 live rows")

    # 6. packs and index
    idx = json.load(open("weekly-publish/index.json"))
    by_dec = {}
    for path, row in paths.items():
        half, dec, key = bucket(row)
        by_dec.setdefault(dec, []).append((path, row))
    packs, pack_bytes = [], {}
    for dec in sorted(by_dec):
        items = sorted(by_dec[dec], key=lambda x: x[0])
        b = encode({"schema": "wales-week-pack/1", "decade": dec, "rows": [r for _, r in items]})
        sha = hashlib.sha256(b).hexdigest()
        pack_bytes[sha] = b
        half = (dec // 50) * 50
        slots = sorted(set(p.split("/decade-%04d/" % dec)[1].rsplit("/", 1)[0] for p, _ in items))
        packs.append({"decade": dec, "repo": "wales-weeks-%04d-%04d" % (half, half + 49),
                      "branch": "decade-%04d" % dec, "sha256": sha, "count": len(items), "slots": slots})
    ib = encode({"schema": "wales-week-index/1", "timeline": idx["timeline"], "revival": idx["revival"], "packs": packs})
    got = hashlib.sha256(ib).hexdigest()
    if got != INDEX_SHA: fail("index sha mismatch %s" % got)
    print("verified: rows 237, packs %d, index sha %s" % (len(packs), got))
    if DRY: return

    # 7. write
    for path, row in paths.items():
        os.makedirs(os.path.dirname(path), exist_ok=True)
        open(path, "wb").write(encode(row))
    os.makedirs("weekly-publish/packs", exist_ok=True)
    keep = set(s + ".json" for s in pack_bytes)
    for f in os.listdir("weekly-publish/packs"):
        if f.endswith(".json") and f not in keep:
            os.remove(os.path.join("weekly-publish/packs", f))
    for sha, b in pack_bytes.items():
        open("weekly-publish/packs/%s.json" % sha, "wb").write(b)
    open("weekly-publish/index.json", "wb").write(ib)

    git = lambda *a: subprocess.run(["git", "-c", "user.name=Pally (Karpathy auto-research loop)",
                                     "-c", "user.email=hywelapbuckler@gmail.com", *a], check=True)
    git("add", "-A", "weekly-content", "weekly-publish")
    git("commit", "-q", "-m", "Wales 3D: 237 stops live (137 queued added, all stops at the one-line bar)")
    git("push", "origin", "HEAD:main")
    commit = subprocess.check_output(["git", "rev-parse", "HEAD"]).decode().strip()
    print("pushed", commit)

    # 8. comment on issue 57
    body = ("Karpathy auto-research loop — applied on main at %s UTC.\n\n"
            "237 stops are now live in weekly-publish: the 100 live rows with the 22:13 overlay, the 137 queued rows "
            "with the 01:14 overlay, 36 decade packs (29 old packs replaced). Index sha256 `%s`; commit `%s`.\n\n"
            "Signed: Pally (AI assistant)" % (dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%d %H:%M"), INDEX_SHA, commit))
    try:
        req = urllib.request.Request("https://api.github.com/repos/%s/issues/%d/comments" % (REPO, ISSUE),
            data=json.dumps({"body": body}).encode(), method="POST",
            headers={"Authorization": "Bearer " + os.environ["GITHUB_TOKEN"], "Accept": "application/vnd.github+json",
                     "Content-Type": "application/json", "User-Agent": "pally-apply"})
        urllib.request.urlopen(req, timeout=30).read()
        print("commented on #57")
    except Exception as e:
        print("comment failed:", e)

    # 9. cleanup
    subprocess.run(["rm", "-rf", ".github/wales-apply"])
    wf = ".github/workflows/apply-wales-237-2026-12-24.yml"
    if os.path.exists(wf): os.remove(wf)
    git("add", "-A", ".github")
    git("commit", "-q", "-m", "Remove one-time Wales rows apply payload and workflow")
    git("push", "origin", "HEAD:main")
    print("done")

if __name__ == "__main__":
    main()
