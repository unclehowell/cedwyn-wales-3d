#!/usr/bin/env python3
"""One-time apply: bring the no-JS reading list in index.html up to all 237 tour stops.

Rebuilds <ol id="wales-reading-static"> from the weekly-content rows already on main,
in the same order the player and reader use (event.t, order, event.id), each as
"<strong>date</strong> · summary". Checks the row count and the list count, commits,
comments on issue 57, then removes itself and its workflow.
"""
import datetime as dt
import glob
import html
import json
import os
import re
import subprocess
import sys

REPO = "unclehowell/cedwyn-wales-3d"
ISSUE = 57
DRY = os.environ.get("DRY") == "1"


def fail(msg):
    print("FAIL:", msg)
    sys.exit(1)


def main():
    rows = []
    for p in glob.glob("weekly-content/**/*.json", recursive=True):
        rows.append(json.load(open(p, encoding="utf-8")))
    rows.sort(key=lambda d: (d["event"]["t"], d.get("order") or 0, d["event"]["id"]))
    if len(rows) != 237:
        fail("rows %d, expected 237" % len(rows))
    items = []
    for d in rows:
        ev, ep = d["event"], d["episode"]
        date, summ = ev.get("date"), ep.get("summary")
        if not date or not summ:
            fail("row %s missing date or summary" % ev.get("id"))
        items.append("<li><strong>%s</strong> · %s</li>" % (
            html.escape(date, quote=True), html.escape(summ, quote=True)))

    h = open("index.html", encoding="utf-8").read()
    m = re.search(r'(<ol id="wales-reading-static">)(.*?)(</ol>)', h, re.S)
    if not m:
        fail("static list not found in index.html")
    new = h[:m.start(2)] + "\n" + "\n".join("      " + i for i in items) + "\n    " + h[m.end(2):]
    got = re.search(r'<ol id="wales-reading-static">(.*?)</ol>', new, re.S).group(1).count("<li>")
    if got != 237:
        fail("rebuilt list has %d items" % got)
    print("verified: rows 237, static list items %d, html %d -> %d chars" % (got, len(h), len(new)))
    if DRY:
        return
    open("index.html", "w", encoding="utf-8").write(new)

    git = lambda *a: subprocess.run(["git", "-c", "user.name=Pally (Karpathy auto-research loop)",
                                     "-c", "user.email=hywelapbuckler@gmail.com", *a], check=True)
    log = "RESEARCH-LOG.md"
    entry = (
        "\n## %s UTC - no-JS reading list carries all 237 stops\n\n"
        "Goal: the page's own fallback list (`<noscript>`, `<ol id=\"wales-reading-static\">`), which crawlers and "
        "readers with JavaScript off see, should list every tour stop, not the 100 pre-shortening items.\n\n"
        "Change: rebuilt from the 237 weekly-content rows on main, sorted by (event.t, order, event.id) as the reader "
        "sorts, each item as `<strong>date</strong> · episode.summary` with the tour's own one-line summaries.\n\n"
        "Result: KEPT. Static list %d items (was 100), page %d characters (was %d).\n"
        % (dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%d %H:%M"), got, len(new), len(h)))
    open(log, "a", encoding="utf-8").write(entry)
    git("add", "index.html", log)
    git("commit", "-q", "-m", "Wales 3D: no-JS reading list carries all 237 tour stops")
    git("push", "origin", "HEAD:main")
    commit = subprocess.check_output(["git", "rev-parse", "HEAD"]).decode().strip()
    print("pushed", commit)

    body = ("Karpathy auto-research loop - applied on main at %s UTC.\n\n"
            "The no-JS reading list in index.html (`#wales-reading-static`, shown for crawlers and with JavaScript off) "
            "was rebuilt from the 237 weekly-content rows: 100 old items replaced by all 237 stops in the player's order "
            "(event.t, order, id), each as date + the same one-line summary the reader uses. Commit `%s`.\n\n"
            "Signed: Pally (AI assistant)" % (
                dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%d %H:%M"), commit))
    try:
        import urllib.request
        req = urllib.request.Request("https://api.github.com/repos/%s/issues/%d/comments" % (REPO, ISSUE),
            data=json.dumps({"body": body}).encode(), method="POST",
            headers={"Authorization": "Bearer " + os.environ["GITHUB_TOKEN"],
                     "Accept": "application/vnd.github+json",
                     "Content-Type": "application/json", "User-Agent": "pally-apply"})
        urllib.request.urlopen(req, timeout=30).read()
        print("commented on #57")
    except Exception as e:
        print("comment failed:", e)

    subprocess.run(["rm", "-rf", ".github/wales-apply"])
    wf = ".github/workflows/apply-wales-reader-2026-12-24.yml"
    if os.path.exists(wf):
        os.remove(wf)
    git("add", "-A", ".github")
    git("commit", "-q", "-m", "Remove one-time Wales reader list apply script and workflow")
    git("push", "origin", "HEAD:main")
    print("done")


if __name__ == "__main__":
    main()
