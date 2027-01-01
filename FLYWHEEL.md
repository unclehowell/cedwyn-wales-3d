# Wales 3D flywheel — keeps this webapp updated (owner architecture, 27 Dec 2026)

Canonical: https://bucklerfamily.estate/wales-3d/
Mirror:    https://unclehowell.github.io/cedwyn-wales-3d/
Repo:      unclehowell/cedwyn-wales-3d (root index; Pages serves main)

## The slice
- Centre: catalogue records. This webapp's backend slice is only what the
  tour uses: its 256 stops, nine real map layers, and the catalogue records
  those stops/maps cite.
- Symlink-type sync: slice holds catalogue ID + content hash + as-at date
  and reads from the centre; no forked record text in this repo. Hash
  mismatch means stale; re-sync, never hand-edit the slice.
- RAID-like rebuild: every sliced catalogue record is stored whole (all
  fields, source, hash) so the union of all webapp slices, deduped by
  ID + hash, rebuilds the centre if it is ever lost.
- Client cache: weekly tour data packs keep the last verified client cache
  (since v0.29.0) and assets carry versioned cache keys. No service worker,
  deliberately: a stale tour must never pin itself.
- Build/check: `python3 tools/build_slice.py` writes `data/slice.json`
  (256 stops extracted from the reading list, sha256 per stop and whole);
  `--check` fails if stale. Catalogue record bodies are pending-sync until
  pulled whole from the centre using the stop links in the repo data packs.

## Weekly turn (lodge as a GitHub issue in unclehowell/cedwyn-wales-3d)
1. Re-run the slice builder; if stops or hashes moved, that is a tour
   change — version it, changelog it, never silent.
2. Pull cited catalogue records whole from the centre; compare ID + hash;
   re-sync any that changed; report records cited but missing at centre.
3. Check the mirror serves the same VERSION as the canonical address.
   Mirror behind = release not finished.
4. Check outbound links from the tour (catalogue, chronology, family tree)
   resolve; lodge drift as an issue, fix in the next release.
5. Confirm the tour still begins at 1667, plays continuously, year + one
   line, track colours, nine real maps — regression in any of these blocks
   the release.

## When the main site is down
The mirror above already serves the tour (verified v0.47.0 on 27 Dec 2026
while bucklerfamily.estate was returning the Cloudflare limit error), and
the page footer now names it. Redirecting visitors who hit the limit error
on the main address to the mirror is an apex-router job, not something this
repo can do — queued for whoever owns the router, one rule per webapp.
Catalogue links from the mirror still point at the main address and will
fail while it is down; the tour itself, its stops and maps run from the
mirror.

- v0.70.0 (29 Dec 2026): grey-sheet fix, graduation 0.08-0.96, spacing default 70, skewers/flags, WebMCP joint receptionists. Alignment flywheel daily: farmhouse+barn west anchors first, church second, river last.

- v0.70.0: Ely tube skewer, map-details modal with opacity slider, parcel books (38 parcels, four ledgers, status colours), alignment residuals exposed.

## v0.71.0

Alignment flywheel continues one layer per run; after any pin change regenerate `data/h3-maps.json` and run `tools/check_alignment.py`. Next layer after 1939: undated red-outline.
