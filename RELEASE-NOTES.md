## 0.71.5
- Pending PR #90 final: 280 stops, Parcel A/B books, catalogue links direct per map, year buttons always visible in Interactive, 1989+undated pins, INSPIRE 2027 scaffold labelled (polygon_count 0, HMLR download 403, awaiting Vale GML clip).

## 0.71.5
Forensic close-look step: Interactive toggle flies to the current stop, illuminates its parcel, shows direct catalogue link, anomaly marker and chain of custody where held. Bugfix: none claimed beyond queued 0.71.3 fixes.

## 0.71.3
- 19 stops added from catalogue records with direct links; undated map pins corrected. Prepared for pending PR #90 preview; not live until rendered apex+mirror.

## 0.71.2
Parcel A farmhouse/farm-rents and Parcel B cottage/cottage-rents books, separate, R1 entries amber until R1/43-44 read; direct catalogue record links; year rail stays usable in Interactive.

## 0.71.1
Bugfix: map catalogue links direct per map, no wrong generic link.

# Wales 3D v0.71.0 — release notes (31 Dec 2026)

- H3 hexagonal addresses, resolution and wireframe on every map layer; skewer pierce hexes highlighted; same hex = same place on every map.
- 1990 redevelopment-site map layer added from planning file 92/00671. No 1972 map in those files; none invented.
- 261 stops, written list equals playback, Today last.
- Bugfixes: 1937/1939 alignment pins, alignment checker, flag 13 opening the wrong parcel book, parcel-book close clipped under header, flags now fade in playback.

Kept: original maps no tint, graduated opacity, exploded spacing, four skewers, dual-db flag default off.

- 2027 top layer (queued into PR #90 v0.71.5, never parallel): HMLR INSPIRE index polygons, indicative extent/general boundaries — not title. Official Vale of Glamorgan GML (OGL, HMLR+OS attribution in modal) clipped to 2000x2000 m tour extent by tools/build_inspire2027.py; MapMyLot checked, not used (5 free lookups/day, boundary files paid, bulk collection forbidden). H3 res10 wireframe toggle + res10/11 cell addresses stored in data/inspire2027.json; skewer pierce farmhouse/barn west/church/Ely with offsets, landmarks never moved, modern-reference drift per older layer in data. WA231076+WA240304 amalgamated 1987 noted; Parcel A/B distinct never additive; tithe 211 orchard analytical unproved.
