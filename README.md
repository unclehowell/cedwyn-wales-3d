## v0.71.5
- PR #90 final bundle; see CHANGELOG 0.71.1-0.71.5 increments.

## v0.71.5
Interactive close-look, anomaly markers (suspected, not alleged) and chain-of-custody lines on the 280-stop guided tour. Preview on PR #90 before deploy; auto-merge after 4h idle.

# Wales 3D world

The Wales 3D world webapp of [bucklerfamily.estate](https://bucklerfamily.estate/wales-3d/), in its own repository.

It was split out of `unclehowell/cedwyn` (branch `section/wales-3d`) on 5 Nov 2026, because that repository holds about 290 branches
(~43 GB with history) and a job on one webapp should never need the rest. This repository is a few MB
(27 files, 3.1 MB at the split).

## Get the code

```
git clone --depth 1 https://github.com/unclehowell/cedwyn-wales-3d.git
```

## Where to send changes (read this first)

The current estate split inventory lists this app as `mode: split-repo` and `deploy: repo`. **This repository's `main` branch is the app source of truth.**

1. Make app changes on a feature branch in this repository.
2. Open the pull request into this repository's `main`.
3. The estate build reads this repository directly for `deploy: repo` apps (see `tools/assemble.py` in `unclehowell/cedwyn`). It records the source commit and fails the build if the repository cannot be read; it does not fall back to a legacy branch.
4. Do not submit app changes to the retained `section/wales-3d` branch in `unclehowell/cedwyn`. The central `sync-split-repos` workflow deliberately skips entries with `deploy: repo`; that branch is not this app's development or deployment source.

The local `mirror.yml` is mode-gated. While this app remains `split-repo`, it must not copy the old branch over this repository's `main`.

`SPLIT.json` records the source commit copied at the initial split; it is historical provenance, not a current sync indicator.

## Previews and production deployment

Cloudflare Pages project `cedwyn-wales-3d` is connected directly to this GitHub repository. **Pushes to `main` deploy production; pushes to feature branches deploy previews.** Preview deployments are enabled for all branches.

For a pull request, Cloudflare Pages posts the preview link as a PR comment. Cloudflare generates the branch hostname (long branch names can be shortened), so use the URL reported by the Pages deployment or its PR comment rather than constructing a hostname from the full Git branch name.

This Git integration is the deployment path. Do not add `CLOUDFLARE_API_TOKEN` or `CLOUDFLARE_ACCOUNT_ID` repository secrets, or use a second Wrangler-based preview workflow.

## History before the split

The full history stays on the old branch: https://github.com/unclehowell/cedwyn/commits/section/wales-3d

Latest commits on `section/wales-3d` at the split:

| Date | Commit | Change |
| --- | --- | --- |
| 2026-11-05 | `887c2ce` | section/wales-3d: note the Cloudflare staging preview URL in README |
| 2026-11-04 | `5e21829` | Wales 3D v0.2.0: parcels and H3 cell data from Tithe H3, changelog and build tool |
| 2026-11-04 | `bc960a7` | Wales 3D v0.2.0: always clear (no weather, fog or haze), far zoom-out, H3 and parcels layers |
| 2026-11-04 | `1e57ae2` | Wales 3D v0.1.0: site wrapper (main data-scope wales online, ghf-boot) so the page sits in the Cedwyn chrome — |
| 2026-11-04 | `b0ccbec` | Wales 3D v0.1.0: three.js via jsDelivr ESM (no import map, survives the site build), data path from the script |
| 2026-11-04 | `6d2dbfb` | Wales 3D v0.1.0: data buildings-2.json |
| 2026-11-04 | `3eaaadd` | Wales 3D v0.1.0: data buildings-1.json |
| 2026-11-04 | `04b22d2` | Wales 3D v0.1.0: data buildings-0.json |
| 2026-11-04 | `57c0961` | Wales 3D v0.1.0: data cover2m.png |
| 2026-11-04 | `8fd21a6` | Wales 3D v0.1.0: data dtm4m-11.png |
| 2026-11-04 | `ec048be` | Wales 3D v0.1.0: data dtm4m-10.png |
| 2026-11-04 | `ba1ce87` | Wales 3D v0.1.0: data dtm4m-01.png |

Never force-push; never delete the old branch.

## Current release

- Version: 0.70.0 (29 Dec 2026). See CHANGELOG.md and RELEASE-NOTES.md.
- Canonical: https://bucklerfamily.estate/wales-3d/ · Mirror: https://unclehowell.github.io/cedwyn-wales-3d/
- 256 stops, nine original map layers (no tint, white paper intact), graduated opacity top most transparent to bottom least, exploded-sandwich spacing slider, four anchor skewers (farmhouse, barn west, church, Ely bend), numbered flags on the ground.
- Agents: .well-known/mcp.json + agent-instructions.md (joint receptionists; humans apex, agents prefer github.io, failover both ways).
- Dual database: catalogue slice data/slice.json + Kissed Frogs quarantine slice, status explicit, never silently mixed; flag default off.

- v0.70.0: Ely tube skewer, map-details modal with opacity slider, parcel books (38 parcels, four ledgers, status colours), alignment residuals exposed.

## v0.71.3

Ten map layers (1824-2022 plus 1990 redevelopment site), each with Uber H3 wireframe, resolution and skewer pierce-point hex addresses in `data/h3-maps.json` (regenerate: `python3 tools/build_h3_maps.py`, needs h3 + pyproj). 280 tour stops, written list equals playback.

- 2027 top layer (queued into PR #90 v0.71.5, never parallel): HMLR INSPIRE index polygons, indicative extent/general boundaries — not title. Official Vale of Glamorgan GML (OGL, HMLR+OS attribution in modal) clipped to 2000x2000 m tour extent by tools/build_inspire2027.py; MapMyLot checked, not used (5 free lookups/day, boundary files paid, bulk collection forbidden). H3 res10 wireframe toggle + res10/11 cell addresses stored in data/inspire2027.json; skewer pierce farmhouse/barn west/church/Ely with offsets, landmarks never moved, modern-reference drift per older layer in data. WA231076+WA240304 amalgamated 1987 noted; Parcel A/B distinct never additive; tithe 211 orchard analytical unproved.
