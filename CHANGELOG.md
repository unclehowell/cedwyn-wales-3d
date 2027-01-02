## 0.71.5 — 2027-01-02
- Folds all queued increments into pending PR #90 only (branch release/v0.71.1, never parallel): 0.71.1 catalogue-link fix, 0.71.2 Parcel A/B books + year rail, 0.71.3 280 stops + undated pins, 0.71.4 close-look, 0.71.5 INSPIRE 2027 top layer + 1989 WA231076 pins (house [.613,.427], church [.635,.490], trace error 16.4 m to ~0).
- Year buttons always visible in Interactive (no idle fade), click opens opacity + map details with direct catalogue record link.
- INSPIRE: official HMLR Vale GML download/WFS returned 403 on 2 Jan 2027, so layer ships as labelled extent/H3/skewer scaffold, polygon_count 0, awaiting GML clip — no polygons invented. Indicative extent/general boundaries, not title.

## 0.71.4 — 2027-01-02
- Interactive close-look at current stop: camera to stop subject, parcel illuminated, direct catalogue record link where held.
- Anomaly markers (3) only where held wording flags suspected concealment/destruction/vexatious declaration — suspected, not alleged, none invented.
- Chain-of-custody line per stop where held; otherwise stated not held yet.
- 280 stops unchanged. Folds queued 0.71.2/0.71.3 into PR #90.

## 0.71.3 — 2027-01-01
- Gap audit: 19 catalogue stops added (261 to 280), direct catalogue links, track colours; undated red-outline pins folded in; parcel-book centre updates EV-0009/EV-0711/EV-0007 amber. Queued update to pending PR #90, not live.

## 0.71.2 — 1 Jan 2027
- Parcel A/B books (owner 1 Jan): Cottage = Parcel B, Farmhouse = Parcel A; Bute R1 Farm rents entered in Parcel A book, Cottage rents in Parcel B book, separately, never merged. R1 volumes unread (R1/43-44 settling), so R1 entries amber-suspected; line items link direct to parcel catalogue records EV-3090 (A) / EV-0023 (B). Parcel-book modal catalogue link now direct (?id=), was generic.
- Year rail visibility: rail re-arms 5 s after any touch in Interactive and never fades while the opacity slider is open or rail focused (rendered check: rail faded before selection).

## 0.71.1 — 1 Jan 2027
- Map opacity modal catalogue link fixed (owner 1 Jan 00:55): each year layer links direct to that map's catalogue record (1824 EV-0211, 1841 MED-0217, 1939 EV-0023, red-outline EV-3090, WA231076 EV-0167); layers with no catalogue record state so, no generic/wrong link.

## 0.71.0 — 31 Dec 2026
- Uber H3 on every map layer (owner 31 Dec 19:19): generated data/h3-maps.json (tools/build_h3_maps.py, real computed indexes) assigns each of the ten layers a wireframe resolution for its extent (res 10-12), its covering hex set, and skewer pierce-point addresses (farmhouse centre, barn west, church, Ely U-bend) at res 11 and 12. Wireframe drawn in world space on each layer in its own colour, pierce hexes ringed in skewer colours; identical hex address = identical place on every map, proving scale/orientation. Map-details modal shows H3 resolution, hex count and pierce addresses.
- New 1990 layer: Great House Farm redevelopment-site location map, GGAT assessment August 1990 Fig.1, from planning file 92/00671. No 1972 map and no 1990 housing layout are in those files (estate layout there is March 1992); no 1972 layer invented. 1990 scale-bar mismatch flagged in its label.
- Verbatim wins (#845): 256 -> 261 stops, five held stops return (1873 owners, 1905 Cardiff note, 1979, 1990 probate, 2011 Mountjoy), July 1877 Adamsdown lease stays in Kissed Frogs quarantine; written list and slice rebuilt from playback lines in playback order, written = spoken, Today last, 25 unsourced marked.
- Alignment pins: 1937 and 1939 flywheel corrections folded in (trace errors to ~0 m); checker fixed to parse barn anchors and least-squares solve all ten maps.
- Flags fade in playback (distance + time), full and legible in Interactive. Parcel-book fixes: boundary flags are click targets (flag 13 opens Parcel 13), markers 34 -> 22 m, book close unclipped/sticky, Escape closes.

## 0.70.0 — 29 Dec 2026
- Thick Ely U-bend tube skewer (48 m radius open cylinder + rim) through the peak/island of the bend, river around it, with farmhouse centre axis, barn-west and church skewers through the stack.
- Alignment re-solved per map from held anchors (farmhouse + barn range/church/Ely/junction where drawn); residuals exposed on the page and in the map-details modal. Barn-west pin not held on map photographs: west skewer visual only, excluded from solve, not guessed.
- Selecting a map year for opacity pops a map-details modal (label, level, solved width/rotation, anchors, residuals, catalogue link) that disappears with the opacity slider. No view reset.
- Parcel books: 38 numbered parcels, four ledgers each (lordship, freehold, tenant/virtual freeholder, occupancy), grey unproved / amber suspected / green confirmed. Select parcel marker/polygon -> book; select line item -> catalogue record modal. Seeded from held elimination register only, GAP/grey explicit, dual-db status explicit, no holders invented.
- 2022 LiDAR replaced: actual 1 m DSM hillshade mosaic (2000x2000, 1 px = 1 m, E315800-317800/N172300-174300) from DataMapWales Welsh Government LiDAR 2020-2023, tile ST1673 flown 1 Apr 2022, OGL v3.0. Finest available at house point is 1 m (no 0.25/0.5 m tile covers it). Drive holds no higher-resolution map image by name.

## 0.69.0 — 29 Dec 2026
- Grey rectangular sheet in Interactive identified as the 14 km green-base plane showing beyond the aerial terrain (with per-level terrain slabs contributing); base group and slabs now hidden in Interactive, aerial landmark terrain is the ground.
- Original maps, solid white paper, no tint: graduated opacity strengthened, top 2022 0.08 most transparent to bottom 1824 0.96 near-solid, bottom-first draw order, near-solid layers write depth.
- Default layer spacing 36 -> 70, visibly exploded sandwich; spacing sliders range 0-240 (was 0-90).
- Four skewers thick and distinct through the stack: farmhouse red, barn west green, church purple, Ely bend blue, each with a ground ring.
- Numbered flags larger flat planes (72x45 m) on thicker poles, total height still 6.6 m under farmhouse top, on the ground.
- Kept: 256 stops, no view reset on year select, year rail.
- WebMCP joint receptionists: .well-known/mcp.json + agent-instructions.md, payload identical both origins except routing, humans apex / agents prefer github.io, failover once both ways.
- README/FLYWHEEL updated; release notes in RELEASE-NOTES.md.

## 0.68.0 — 29 Dec 2026
- Reading list now lists all 256 stops, same count as playback, page and slice (was 237 base-timeline events).
- Stack draw order reversed: 2022 top (opacity 0.15, most transparent) now draws last over 1824 bottom (0.95, least transparent); graduated opacity no longer renders reversed.
- No grey/green overlay sheet in Interactive: green base and per-level terrain slabs off there, original map paper solid, landmark terrain visible around stack.
- Year rail re-arms on any touch/move/wheel in Interactive; selecting a year does not reset the view.

## 0.67.0 — 29 December 2026

- Maps as originally (owner 29 Dec 12:09): no tint, no white-to-
  translucent wireframe treatment; original photograph colours and
  white paper intact, only layer opacity applies.
- Selecting a map year (or opening its opacity) never resets the
  view/camera.
- Anchor skewers visible through the whole stack: farmhouse, barn
  buildings west of the farmhouse, church, and the Ely river bend.
- Interactive opacity graduated by default: top map most transparent
  (0.15) to bottom least transparent (0.95), so looking down the
  stack appears to align. Default layer spacing 36 (exploded
  sandwich from the side); spacing slider unchanged.
- Kept: 256 count, dedupe guard, flags, 1667 wording, subtitles,
  landmark terrain, no white sheet.

## 0.66.0 — 29 December 2026

- One true stop count: 256 everywhere. Three non-event stops
  (1905 Cardiff Corporation note, 1990 probate-date disagreement,
  2011 Mountjoy Cwmbargoed disclaimer) were slipping past the
  fine-comb drop filter because it matched summaries, not titles;
  dropped by id. Exact-duplicate guard added (same date + same line
  renders once). Elias May 4 Sep 1877 appears once.
- Farmhouse skewer always visible in playback and Interactive
  (was hidden until a preset was chosen): thicker bright-red pole
  through the farmhouse on every map plus a ground ring at its foot.
- Boundary flags visible on the ground: larger flat numbered faces
  (38 m wide, still flat at 6.6 m, under the farmhouse top) and
  thicker poles.

## 0.66.0 — 29 December 2026

- Fine-comb (owner 29 Dec 11:18): tour states what exists and what is
  said, attributed plainly. Removed 13 non-event stops (7 GAP stops:
  1667/1877/1910/1916/1928/c.1951/1971; 1873 Owners of Land; July 1877
  Adamsdown lease; 1905 research note; 1979-81 no-record; 1990 death-date
  disagreement; 2011 Cwmbargoed disclaimer). 269 -> 256 stops. Undermining
  riders stripped from remaining stops; later accounts record, family
  account says. Scrutiny on dispossession, not Williams occupancy.
- Interactive normal again: aerial terrain with landmarks like playback,
  normal map stack (0.85 default, per-year opacity still works), white
  sheet removed (14 km base from 0.64.0), sky normal.
- Layer spacing slider on the Interactive surface, live.
- Alignment: skewer through farmhouse every map; barn east of farmhouse
  (28 m E, 4 m S) second anchor where drawn (1824, 1900, 1937, 1939,
  red-outline), least-squares house+barn+church. Barn not separately
  drawn on 1841/1890/1989/2022: church/Ely/junction secondary, not guessed.

## 0.64.0 — 29 December 2026

- Interactive white-sheet fix: the sheet was sky showing past the old
  4.6 km green-base edge once the aerial ground faded to alpha 0 in
  top-down Interactive framing, with the tour override also able to
  hold the near-white pre-1824 LiDAR layer at opacity 1 across the
  mode toggle. Green base enlarged to 14 km, sky hidden and clear
  colour green in Interactive (restored in playback), narrated-layer
  override is playback-only, Interactive entry (including toggled
  before the sandwich loads) resets every map to opacity 0, green
  base opacity 1, small flags on the base; duplicate injected 80 m
  boundary-flag group hidden. Dual-db flag-off module untouched
  (no rendering; not the cause).

## 0.63.0 — 29 December 2026

- Dual central database federation (owner 29 Dec 09:42), flag OFF by
  default: additive Kissed Frogs quarantine slice beside the catalogue
  slice, explicit record status (catalogue = Parcel A/B/A1/C + root-title
  links; Kissed Frogs = quarantine, never silently mixed), dedupe by ID
  with fingerprint-mismatch halt, counts reconciliation, rollback =
  flag off. No visible change with flag off; playback and Interactive
  defaults (maps 0, green base 1) untouched. Shadow/on via
  ?dual_db=shadow|on for verification only.

## 0.62.0 — 29 December 2026

- Clicking a year now visibly opens its opacity slider beside the button
  (fixed position, labelled year + percentage, persists while dragging;
  plain click/keyboard activation works as well as tap). Dragging fades
  that full map layer in/out over the green base.
- Selecting (long-hold) or opening a year's slider frames that layer's
  full extent looking down, so small-extent layers such as the 1900 OS
  crop (~260 m across) fill the view as bold parcel/building/river
  wireframe instead of a small tile at the farmhouse in whole-silhouette
  framing. Slider-raised layers get the same bold treatment as selected.
- Defaults unchanged: Interactive all maps opacity 0, green base 1,
  small flags on the base, playback unchanged.

## 0.61.0 — 28 December 2026

- Owner 23:36: interactive mode defaults every map layer to opacity 0 with
  the green terrain base at opacity 1 as the solid ground; click a year to
  raise that map's opacity from 0, long-hold selects it bold with others at
  their set opacity. Boundary flags much smaller (6.6 m total, under the
  7.2 m farmhouse top) and standing on the green base terrain, not on any
  map layer.

## 0.60.0 — 28 December 2026
- Selected map layer linework now screen-space bold: dilation scales with zoom so parcel, building and river lines stay about 7-9 px wide at pulled-back framing instead of thinning to a hairline; selected edge alpha strengthened.
- Long-hold to select a year: 400 ms to 350 ms.
- Boundary marker flags: alternate radial stagger (60 m out, 26 m higher) so numerals no longer hide each other; equal angular spacing kept.

## 0.59.0 — 28 December 2026
- Boundary flags: bright yellow/pink grounds with bold black numerals, screen-space sizing so numbers stay legible at pulled-back portrait framing; stack framing margin widened so both silhouettes stay in frame.
- Selected layer linework genuinely bold: wider dilation ring plus alpha boost for the selected layer only (parcel, building and river lines thicken).
- Aerial ground fades translucent (0.22) in Interactive stack view; opaque restored in playback and street view.
- Year-button long-hold 480ms → 400ms with 28px drift tolerance.

## 0.58.0 — 28 December 2026
- Interactive and year selection frame the whole stack and both flag silhouettes straight down (portrait fit), instead of staying in playback close-up.
- Selected layer bold; every other layer capped at a quarter strength and at most its calibration opacity. Calibration 0.1–0.9 applies when nothing is selected. Ground translucent in interactive stack view.
- Blue sheets removed: no blue wash in the wireframe shader (river in layer colour), 2022 layer pale silver not sky blue, 1900 green not cyan, Ely ring/pole cream, fill interiors near-invisible.
- Long-hold select robust at 480 ms (pointer capture, no cancel on drift, timestamp fallback); click still opacity.
- Marker flags smaller (64x40) for the pulled-back framing, numbers still readable.

## 0.57.0 — 28 December 2026
- Saturated fills removed: map ink shader is edge-only (fill interiors fade to a faint tint, linework bold in layer colour, river blue only on the line); occupancy parcel overlay defaults to 0 on load and its fills are near-zero with outlines kept; terrain overlay gain and water sky-reflection reduced so no blue wash covers playback; parcel/terrain/base fills near-zero. Calibration 0.1–0.9 stacks faintly looking down.

## 0.56.0 — 28 December 2026
- Wireframe fix: photograph ink threshold tightened so coloured parcel fills and LiDAR hillshade no longer flood as solid colour; only parcel lines, buildings and river read, in layer colour. Terrain slab capped at 0.05, skirt invisible, parcel fill 0.015, year labels half strength, farmhouse marker follows level opacity — calibration 0.1–0.9 now applies to everything on the level. Tree blobs off in Interactive. Numbered boundary flags laid flat and enlarged (120 m) so numbers read looking down, with a self-test count/bounding box.

## 0.55.0 — 28 December 2026
- Wireframe shader fixed: white and coloured parcel fills are transparent; only dark linework, buildings and river render bold in the layer colour (dilated), calibration opacities 0.1-0.9 stack faintly. Terrain/skirt/parcel fill no longer wash solid colour; occupancy overlay clean on load.
- Numbered boundary flags fixed: register coordinates are offsets from the house anchor (were plotted absolute, off-terrain); flags larger, depth-test off, portrait framing pulls back to show terrain and both silhouettes.
- Undated year button full width inside safe area; any touch on the rail re-arms its 5 seconds.

## 0.54.0 — 28 December 2026
- Occupancy/parcel overlay opacity 0 by default on page load (overlay off until switched on).
- Day by day button removed entirely, wherever it is injected from.
- Calibration stack: every map resized and rotated about the house skewer as the fixed centre axis (farm buildings first, church second, Ely U-bend last); selecting a level sets level 1 = 0.1, level 2 = 0.2, … level 9 = 0.9 looking straight down, so buildings, church and river trace through the stack. Sliders still raise any level.
- Wireframe maps: white in every map photograph is now translucent; parcel lines, buildings and river read as bold lines, one bold colour per layer (2022 light blue, 1989 pink, undated yellow, 1939 green, 1937 orange, 1900 cyan, 1890 red, 1841 violet, 1824 yellow), year buttons bordered in their layer colour. Honest per-layer note: retraced parcel polygons are recoloured per layer on all nine; the photograph linework itself is white-to-translucent chroma treatment with coloured edge emphasis on all nine — no layer is claimed as a full hand retrace of every line.

## 0.53.0 — 28 December 2026
- Numbered boundary marker flags on the terrain (owner direction): 40 flags equally spaced on the two silhouettes — 1–24 around Llandough (outer extent of the held 1824 parcels), 25–40 around Leckwith (approximate silhouette, GAP: no Leckwith boundary geometry held yet). Human-scale poles, readable from bird's-eye; owner-directed markers, not national flags.
- Parcel elimination register started (data/parcel-elimination.json): 38 entries — 36 parcels on the 1824 map ordered outer-first by degree of separation, plus Coed Sion Hywel and Leckwith Common. Family working presumption recorded as a hypothesis to be tested parcel by parcel, not a finding: each parcel stands as presumed estate until disproved by an instrument. Unread parcel names are GAP with the settling record named; nothing invented.
- Alignment flywheel folded in: 1824 house pin onto the farm buildings, second pin Ely→church (rotation −34.8° → +0.6°); 1841 house pin onto the farm-building range centre; 1890 junction pin onto the drawn junction with acreage scale (width 259→683 m, rotation −12.3° → +6.4°). Farm buildings first, church second, river last. Pins remain photograph estimates.

## 0.52.0 — 28 December 2026
- Map alignment re-measured on the farm buildings, which do not change: house and church pins moved onto the building centres in the 1824, c.1841, OS 25-inch, OS 1:25,000, 1939 and WA231076 photographs; one house-to-church offset (8 m east, 56 m south) used on every church-pinned map so scale and orientation trace across levels. The c.1841 tithe Ely pin was on the wrong bend (its north arrow points right); moved to the Ely loop south-east of the village in the image. Pins remain photograph estimates, not georeferenced.
- Green square fixed: the 2.6 km green terrain base sat 2 m under the lowest map and its hills rose through the stack, hiding the river and contour lines. It now sits well below the stack, writes no depth, and draws first; per-level green terrain likewise draws under its photograph. River and contours stay visible.

## 0.51.0 — 28 December 2026
- Every chronology event held is now a stop: 32 added, 269 total (was 237), including GAP stops where the missing record itself matters (1667, 1877, 1916, 1928, c.1951, 1971), Knapp June 1950 and the 11 May 1950 sale, Penarth rating records conflict, Cardiff Castle furniture family account dated 28 Dec 2026, Alfred probate 8 Mar 1928, Mountjoy incorporated 27 Feb 1922. Track colours and dots kept; surface unchanged: 1667 start, year + one line, no modals, Interactive stops playback.

## 0.50.3 — 28 December 2026
- Selected year button label readable again (was cream on cream); left buttons vanish completely after 5 seconds, no sliver; Street view button no longer overlaps the Playback/Interactive pill on a phone.

## 0.50.2 — 28 December 2026
- Owner direction: toggling to Interactive stops playback; toggling back to Playback resumes where it stopped.

## 0.50.1 — 28 December 2026
- Interactive toggle fixed: the tour layer override was forcing Playback back on every 600 ms while playing, so Interactive could never be switched on. Interactive now stays on while the tour plays; the narrated era still owns which map layer shows.
- Year label moved below the top options so it no longer overlaps the Playback/Interactive pill on a phone.

## 0.50.0 — 28 December 2026
- Alignment fixed (owner was right: the maps did not align). The photograph offset had the wrong sign north–south, so the house in each map missed the house skewer by up to about 660 m (1841) and 607 m (1824). Now the house pin lands on the skewer and the second pin (Ely bend, or church where the river is off-frame) lands on its world offset on every level, proved map by map by tools/check_alignment.py (worst residual 0.0000 m). Pin positions in the photographs remain estimates; church-pin maps (1900, 1937, 1939, undated, 1989) align house and church exactly, Ely-pin maps (1824, 1841, 2022) align house and river bend.
- Maps ordered 1 = top to 9 = bottom, newest on top: 2022, 1989, Undated, 1939, 1937, 1900, 1890, 1841, 1824. Selecting a year makes every map above it disappear; it and every map below stay (select 3 and 1–2 go).
- Left year buttons only in interactive mode, and only for up to 5 seconds after the screen is touched.

## 0.49.0 — 28 December 2026
- Owner direction: text modals scrapped. No settings, house-evidence, map-panel, Events, Audio or pinch modal; a pinch in playback now simply switches to Interactive. Only year labels and subtitles with a brief description of the event being narrated remain on the tour surface.
- Left buttons are named by map year (1824, 1841, 1890, 1900, 1937, 1939, Undated, 1989, 2022), not 1–9. One click opens that year's opacity; long hold selects that year and every newer map — the inverse of before.
- One farmhouse model only: every map level repeats the longstanding tour farmhouse (12 × 6 × 6.2 m walls, pitched slate roof, chimney, barn) at exactly the same shape and size, never scaled to the photograph. The alternate white-box/red-cone marker and barn glyph are gone; church glyph fixed size.
- Playback/Interactive and Street view sit all the way at the top and disappear together after 3 seconds untouched; the left year buttons disappear with them when nothing is being selected, and return on touch, move or key. Subtitles sit all the way at the bottom, player dock above them.

## 0.48.0 — 27 December 2026
- Share preview fixed: canonical address, Open Graph and large-card Twitter tags with the real Wales tile image, and a description that matches the tour as it now works (237 stops, year and one line, four track colours, nine real map layers) instead of the removed click-a-banner behaviour.
- Stop denominator everywhere it helps: Events panel and button say how many stops there are, each subtitle announces "Stop N of 237" to screen readers, and Share includes the current stop position with its deep link.
- Left and right arrow keys step to the previous and next event (not while typing, in a dialog, or in the reading list); Prev/Next buttons say so.
- Legend corrected: no Union Jack standards or flags are drawn, so the key no longer claims they mark anything; outline colours and green occupation figures are what is shown.
- Mirror fallback named in the footer: https://unclehowell.github.io/cedwyn-wales-3d/ (verified serving v0.47.0 on 27 Dec while the main site was down), so visitors have somewhere to land when bucklerfamily.estate hits its limit. Federated slice manifest, slice builder and flywheel added under data/, tools/ and FLYWHEEL.md.
- Static footer version is current (0.48.0, as of 27 December 2026) even before scripts run, instead of the stale 0.37.1 the script had to patch; reading list heading counts all 237 events and says the tour begins at 1667 with earlier stops behind Prev/scrub.

## 0.47.0 — 27 December 2026
- Playback pinch-zoom locked: a pinch (or ctrl-wheel) in playback no longer zooms the page or camera; it opens a modal — “It looks like you want to interact. Switch modes?” Yes switches to Interactive, No stays in playback.
- On load every map layer is hidden (opacity 0) and both skewer poles are hidden, except the latest/most recent map (2020–22 LiDAR) at opacity 1. Choosing a preset brings the poles back. Playback shows only the narrated era layer, no ghost stack.
- Sandwich expansion is minimal by default (4 m between levels, lowest map 2 m above the green ground) so the map sits as close to the green terrain as possible; Explode slider still opens it up.

## 0.46.0 — 27 December 2026
- Map presets replace solo: left rail 1–9 oldest first, tap preset N shows that map and every higher-numbered (newer) map at opacity 1 with lower numbers at opacity 0, aerial from the top of the house skewer looking straight down, house as universal centre. Long-press still gives that map's opacity slider to fade river/church/farmhouse against the level below.
- Clean terrain base under the stack with no map data on it at all — no parcel silhouettes or outlines, plain green / black / white / invisible only; every map remains aligned/scaled/oriented on the house skewer plus the Ely U-bend skewer (church where the river is off-frame). Church/river may have moved historically — labelled in the panel and preset subtitle; alignment remains a photograph estimate, not georeferenced.
- One standard big year size top-left in playback, interactive and map-preset modes, fading after 10 seconds, with the description as a subtitle. Subtitles and playback narration strip initial year numbers; clock year overlays on the maps are one standard size.
- Interactive street view: no bottom-right controls; joystick bottom-middle only.

## 0.45.0 — 27 December 2026
- Two-skewer map alignment: every level's scale and rotation are now solved from house pin -> house anchor plus a second pin (Ely U-bend apex where the river is in frame, church where it is not), so fading between levels keeps house, church, barn/courtyard west of the house and the Ely bend registered instead of drifting. Several house pins that sat on the church or midway were corrected. Crisp vector silhouettes (house, church cross, barn/courtyard, Ely ring) and cylinder parcel edges stay sharp over the enlarged photographs; texture anisotropy is maxed. Still a photograph estimate, not georeferenced — church/river genuinely moved historically.
- Year overlays at clock positions round the house skewer (oldest 12 o'clock, next 1, ...), big in aerial view, never overlapping. Left rail toggles 1-N oldest first: tap solos that map in aerial view (others opacity 0), long-press/right-click reveals its opacity slider to fade the map below in.
- Green contour base can be green / black / white / invisible (panel select); contours keep their own all-levels toggle.

## 0.44.0 — 27 December 2026
- DataMapWales LiDAR test added to the existing single selector: DTM (bare-earth terrain), DSM (surface features) and hillshade, real Welsh Government LiDAR 2020-2023 1 m COGs clipped to a 3 km Llandough/Dinas Powys window (EPSG:27700 x315500-318500, y170500-173500), OGL v3.0, source links shown with each layer.
- White-polygon test: nodata is 0.0% in all three products in this clip, so the pale polygon in the earlier viewer screenshot was missing/unrendered viewer segments — absence of data, not terrain and not a structure. Missing data renders magenta-hatched, never terrain-coloured; claimed giant structures remain unproved.
- One selector, year + one-line playback, exploded sandwich, OS OpenData and UK H3 preserved. Sources: https://datamap.gov.wales/maps/lidar-viewer/

## 0.43.0 — 27 December 2026
- Exploded sandwich rebuilt as owner directed: every map is its own level with its own flattened terrain model (heightfield slab + skirt, relief ×0.14) and its real photograph draped on that model; hiding a level hides its terrain with it. Levels stack newest (Level 1) above oldest with LiDAR at the bottom, 46 m apart by default (Explode slider 0–90 m): side view is the exploded sandwich, top view aligns every level's house on one vertical line.
- The pole now runs through the HOUSE (Tŷ Mawr anchor), not the church, with a house marker on every level; no 1820 church-move kink. Each photograph is house-anchored with recalibrated width/rotation (several maps were roughly double scale, e.g. OS 25-inch 480 m → 250 m, red-outline 480 m → 150 m, 1939 pink 950 m → 480 m) so aerial alignment is far closer; still a photograph estimate, not georeferenced.
- Map panel fixed: fit-to-content height (no full-screen empty space), large 48 px × close button, Esc and outside-tap also close. Per-level opacity is now a 0–1 slider including 0, so peeling Level 1 (then 2) to opacity 0 reveals the level below as you zoom down into the stack; ◎ flies to a level; Top view / Side view buttons frame the sandwich.
- Contour lines (2 m thin, 10 m bold, marching squares on the heightfield) draw over every level's map, toggled for all levels at once from the panel and synced with the Settings contours checkbox.
- Street view stands on the closest clearly-visible level only: that level is isolated and un-flattened onto the world ground so house and eye height line up; opacity-0/hidden levels are skipped, so peeling to Level 3 makes Level 3 the street level. Street view requires the tour paused — while the tour plays it overrides map/street/interactive controls, ghosts non-era levels to 0.07, and jumps the camera to the narrated era's level on era change.
- OS OpenData PMTiles map, UK H3, track colours, year + one line and continuous playback preserved. Cache keys bumped (levels, map-sandwich, maps-data, timelapse-extras, npc) so v0.43.0 actually serves.

## 0.42.0 — 27 December 2026
- OS OpenData current-day base map added to the existing levels/maps selector: OS Open Zoomstack 2026-12 PMTiles from the Portolan mirror (https://source.coop/portolan-mirrors/os-opendata), OGL v3.0, attribution "Contains OS data © Crown copyright and database right 2026" shown on the map. Lazy-loaded only when selected; tiles are range-read directly from Source Cooperative, bypassing the Cloudflare Worker quota. Historic real-map layers, tour, track colours and UK H3 preserved. Levels cache key bumped so the new selector actually serves.

## 0.41.1 — 27 December 2026
- Corrected the red-outline plan's date to **Undated**; the previous 1970 label was unsupported.
- Removed the stale single-select reference that caused a boot-time error after the new layer controls were created.
- Made the layer panel dismissible by tapping unused panel space, and tightened row sizing on short screens.
- Updated the layer asset cache key and release version to 0.41.1.
- The current-day Google Maps image layer is still outstanding; the highest dated map remains the 1989 WA231076 title plan until a legitimate Google Maps image source is added.

## 0.41.0 — 26 December 2026
- Reversed the map stack so the newer historical plans sit above the older plans, with 2020–22 LiDAR fixed as the bottom reference layer.
- Replaced the single-map/follow/exploded selector with independently visible map rows and per-map opacity presets (0.1–1.0); defaults step by level (0.1, 0.2, …).
- Removed explanatory copy from the map-layer control and fitted the compact layer list to the available screen height.
- The current-day Google Maps image layer is not yet present in the repository and remains to be supplied/added as Level 1.

## 0.40.0 (2026-12-26)
- Owner correction: schematic redraw planes removed. The green contoured terrain is the base level; each of the nine layers is the owner's actual uploaded map photograph (1824 Stewart, c.1841 tithe, 1890 glebe, OS 25-inch, OS 1:25,000, 1939 pink, red-outline, WA231076, LiDAR), cropped of phone/browser chrome, draped over the terrain heightfield and aligned on St Dochdwy's church, with every parcel picked out in a different fluorescent colour (fill + outline traced from the visible boundaries, estimate).
- Zooming out explodes the stack (spacing grows with camera distance) so all nine real maps are visible at once; zoomed in, selecting a layer drops it onto the terrain stack and pushes every layer above it ~1,400 m up, practically out of sight looking up, with smooth height animation.
- Selector is now a map icon at top-left opening a dropdown (All layers exploded / Terrain only / each map, follow-tour-year toggle); the old checkbox panel and 'Map layers' pill are gone. Settings gear stays top-right for tracks/settings. Year flash offset clear of the map icon.
- Alignment remains photograph estimate by church anchor + scale, not georeferenced; do not measure. Tour, subtitles, track colours, continuous playback, NPC rings and computed UK H3 preserved.

## 0.39.1 (2026-12-26)
- Top Playback/Interactive toggle fades after 3s untouched, reappears on touch/move/key. Year flashes top-left when narration begins, fades after 4s. Year description reveals word-by-word bottom-middle as narrated (timing-estimate sync, current word highlighted). Sandwich/H3/close/gear/year-one-line/no-modal/continuous preserved.

## 0.39.0 (2026-12-26)
- Two owner maps added to sandwich in chronological order: c.1841 tithe copy D/D Xif 61/13/1 (Village of Landough, Great House Farm, blue/pink/red/green, parcels to 126; pencil '1812?' unproved as tithe maps post-1836) between 1824 Stewart and 1890 glebe; and 2020-22 Welsh Government LiDAR DataMapWales DTM/DSM (OGL, terrain already LiDAR-based) as top layer. White polygon labelled missing/unrendered LiDAR segments with base map showing, not a structure; giant structures suspected/unproved, settling labelled DTM + HER search. Close/gear fix preserved.

## 0.38.1 (2026-12-26)
- Map layers panel now closes: large 52px ✕ tap target, Esc key, and tap/click outside the panel (backdrop) all close it; a 48px 'Map layers' pill reopens it. Settings gear hidden during the loading screen, shown only after the world is ready. Sandwich layers, computed H3, year + one line, track colours and continuous playback preserved.

## 0.38.0 (2026-12-26)
- Exploded map sandwich: one terrain/map plane per identified map, earliest at the bottom (1824 Stewart plan 19; 1890 glebe plan 27651 OS 160/162/163 = 7.51 acres; OS 25-inch Ty-mawr 70/71/72; OS 1:25,000 1937-1961; 1939 DBDT/123/7 pink 5.30 acres; undated red-outline Ty mawr 70=.800/46=2.500; WA231076 subdivided title plan). Multiselector checkboxes + Go buttons; follow-tour climbs layers as playback year advances; zoomed out layers explode apart, zoomed in only the active layer drapes. Virtual pole through St Dochdwy's church anchor (tithe alignment RMS 6.8 m, church residual 5.6 m), orange kink south for the medieval church demolished 1820, present church 1866. Planes are schematic redraws from owner photographs, labelled estimate, not georeferenced scans and not to be measured. Year + one line, track colours, continuous playback, NPC rings and computed H3 preserved.

## 0.37.2 (2026-12-26)
- UK map is now a camera-following computed H3 grid: drag to move, scroll/pinch to zoom, resolution follows zoom (3-9), cells are real h3-js 4.1.0 indexes (Apache-2.0) for the viewport, bounded at 900 cells (resolution drops until the count fits). Label shows resolution, cell count and the Cedwyn home cell index for spot-checking; window.__w3dH3 exposes res/count/home/cellAt. Playback unchanged: year + one line, no modal, continuous, track colours, NPC ground circles preserved.

## 0.37.1 (2026-12-26)
- 1793 stop updated to completed research: "1793 — Earl of Bute buys the manors of Llandough, Cogan and Kibbor-and-Cardiff (White Friars) from Calvert Richard Jones for £19,000: lordship and chief rents pass, Great House freehold not named." Classification lordship primary, other/multiple secondary (advowsons, chief rents, Kibbor/White Friars); no ownership dot, because the tracks model has no GAP badge and a dot would imply a proved Great House freehold transfer (unnamed messuages remain a GAP in the stop text); no tenant/occupancy change. Updated timeline, revival, Welsh/Spanish locales, subtitles, reading list, weekly-content slot and hash-named weekly pack + index.

## 0.37.0 (2026-12-26)
- Subtitles colour-coded by track (ownership/freehold, lordship, tenant/virtual freeholder, occupancy, other/multiple): primary colour on border and year, dots for every track a stop touches, key in Settings. All 237 stops classified in `data/tracks.json` and in each stop's `tracks`/`primaryTrack` fields; held 244-stop bundle (#57) not published, stop count unchanged.
- 1793 corrected to the provisional lordship wording: "Bute buys Cogan/Cardiff estates; Llandough lordship link to be proved" — no farmhouse/fields conveyance claimed.
- Continuous playback: scrub, Prev/Next, skip and event-stepping while playing keep playing and narrating from the new stop; toggling Interactive or Street View no longer pauses narration or progression; autoplay at 1667 with first-tap audio unlock, and a speech watchdog so a blocked utterance cannot loop the same year.
- All large people removed (standard-bearers, guide figure, idle pottering) and UK/Welsh flags removed. Cast NPCs are human-scale, appear only while the narrator talks about their stop with an animated pulsing ground circle, and disappear after the stop. Year + one line only: substory and people caption lines removed.
- Levels, single gear selector, genuine UK H3 cells and Street View preserved (#64 not duplicated).

## 0.36.0 (2026-12-26)
- Farmhouse and Tŷ Mawr GLB appear only from the 1667 stop through the 6 Dec 1988 demolition stop; hidden on 1535–c.1650 and after demolition. Pre-housing eras stay free of modern housing.
- Guided Playback, Interactive and Street View are mutually exclusive: Interactive and Street View pause narration and the timeline. Narration ducks the background score via the existing `__w3dDuckMusic` hook; mute/stop clears both tracks.
- Single-active historical map dropdown restored in Settings (the v0.35.1 Era-row removal had hidden the npc.js radios). Tour auto-selects the applicable map until the visitor chooses one. Adds Church of England slots EV-0316 (awaiting archival scan) and ECE/6/3/372 plan 27651 (awaiting geometry) without inventing parcels.
- One Google Maps-style Settings panel: trees, roads, terrain, labels, sound, period overlay, go-to, plus a Time-machine 3D world layer switcher (present-day satellite style). Footer version is 0.36.0.
- UK overview draws genuine Uber H3 cells at resolution 4. house-model.js matches issue #42 church-side placement and gravel-yard fade. Trees keep instancing with a slightly richer crown. Map-week flywheel loader sits beside the weekly-content pilot.

## 0.35.1 (2026-12-25)
- Fix audio autoplay regression: narration plays on page load (playing state set before speaking, cancel/speak deferred, voiceschanged + timed retries, first tap/key/click anywhere unlocks and speaks current stop if browser blocked pre-gesture speech).
- One level/map selector only: duplicate Era/map select removed from Settings; selector is a gear icon opening levels 1-12 + UK H3 map + Llandough detail.
- Preserves 1667 start, year + one-line, Street View/people.

## 0.35.0 (2026-12-25)
- Tour begins in 1667 on page load and tries to autoplay (visual playback always; device-voice narration attempted, first tap unlocks it if the browser blocks pre-gesture speech). Prev/Next event and scrub reach all the way back before 1667 and forward to today.
- Levels dropdown: Level 1 latest map/terrain/buildings, then descending eras grouping major parcel redraws, demolition and development (post-demolition, 1988, BP/Ideal, 1950s-70s, 1939-49, 1928, 1877 severance, 1800s tithe, 1700s, 1667 origin, before 1667). Selecting a level jumps to its first stop; terrain/buildings/parcels follow that era, later buildings hidden in earlier levels.
- Separate UK map in the same dropdown: entire UK as Uber H3-style hex wireframe, unpopulated except Llandough/Leckwith (Cedwyn estate) highlighted with landscape; toggle back to Llandough detail.
- Preserves v0.34.0 Street View/people and v0.33.0 year + one-line, no modal.

## 0.34.0 (2026-12-25)
- Street View works: stands with the crowd at the current stop (police line / bailiffs / gate viewpoints), walk up to a figure to see who the record says they are, no walking through walls, leaving Street View no longer freezes the tour.
- Documented people layer restored (people-npcs.js had been truncated, so police, bailiffs and family figures never loaded).
- Street View button no longer overlaps the Playback / Interactive switch.
- Preserves v0.33.0: event-year one-line narration, no detail modal. Merges PR #66 (Claude), completed and deployed on owner instruction 25 Dec 2026.

## 0.33.0 (2026-12-25)
- Owner direction: each stop says what happens in its own year in one line (1667 reworded from a later account to the event year, same flaw class audited across stops); narration and subtitle are marker year + one-liner only, recorded long clips no longer played.
- No detail modal on click: Sources dialog removed; reading list shows year + one line.
- Street View toggle sits next to/under the Playback/Interactive toggle (npc.js now waits for the mode toggle timelapse.js creates after data load).

## 0.30.0 (2026-12-24)
- Narration plays on every stop in English through the device voice; the Welsh and Spanish recordings fall back to the device voice when a clip is missing.
- Keep the floating player clear of the phone bottom browser toolbar and home indicator using the visual viewport and safe-area insets.
- The horseman hides with the player controls after 3 seconds of inactivity and returns on the next touch.

## 0.29.0 (architecture pilot)
- Load weekly chronology packages with last verified client cache. Retain the bundled 0.28.4 chronology as fallback and leave the player layout and scene assets unchanged.

## 0.28.4 (2026-12-22)
- Qualify the March 1965 tenancy offer and source the distinct House of Lords refusal and stay to the later Commission decision.

## 0.28.3 (2026-12-22)
- Correct the citations for four manorial entries and the distinct 1547 Cydwin lease; distinguish the later catalogue description from the original lease.

## 0.28.2 (2026-12-22)
- Tighten existing tenancy, possession, registration and death entries against the Court of Appeal judgment. Separate title document dates from completed registration or amalgamation, and suppress outdated recordings.

## 0.28.1 (2026-12-22)
- Use the official Cadw disclosure to clarify the July inspection photographs; show the separate 2026 publication date and preserve the limits of the 1987 appeal evidence.

## 0.28.0 (2026-12-22)
- Add the period estimate for the farmhouse fabric, two distinct directory entries, and the separate 1941 and 1944 wartime farm records.

## 0.27.9 (2026-12-22)
- Separate press reports of Mountjoy’s 1922 formation from the 1926 estate reorganisation, without depicting a parcel transfer at either stop.

## 0.27.8 (2026-12-22)
- Add the 2005 cemetery excavation report and the 2016 online dietary study as separate publication events.

## 0.27.7 (2026-12-22)
- Keep approved event dates in both tour views; add the catalogue-backed July 1908 death of John Williams ahead of the existing court-leet remembrance.

## 0.27.6 (2026-12-22)
- Distinguish the catalogue’s 1739/40 assignment from the earlier 1547 Cydwin lease, and qualify the 1793 Cogan purchase as manorial context.

## 0.27.5 (2026-12-22)
- Separate November possession, the December legal and listing decisions, and the farmhouse demolition. Add the 1993 archaeology warning and correct the 1994 excavation end in the notes.

## 0.27.4 (2026-12-22)
- Correct the 1824 survey acreage note; retain the surveyed holding name in the event and keep the survey and catalogue figures separate in Sources. Skip older recordings of this event that describe the subtotal as the survey total.

## 0.27.3 (2026-12-22)
- Add the catalogue-backed Cwm Cydfin auction offering and the reported 1908 Bute court leet remembrance.

## 0.27.2 (2026-12-22)
- Add eighteen source-backed stops from the early medieval landscape to the 1992 planning decision. The first two show the landscape without depicting the later farmhouse or church. Keep the 1989 Strasbourg decision attributed to the European Commission; leave that clip silent rather than playing the earlier wrong attribution.

## 0.27.1 (2026-12-22)
- Give all 60 existing events a brief, one-sentence description in the tour and reader; keep detailed evidence and recording transcripts separate.

## 0.27.0 (2026-12-22)
- Keep the 60 historical events and add separate story tracks, source notes and a readable tour without WebGL.
- Follow recorded narration to five sourced map locators, with overview views where the parcel is not established.
- Separate the event card and map mode on phones; improve keyboard and reduced-motion support.
- English remains readable. The existing Welsh and Spanish recordings are available without a live voice service.

## 0.25.0 — 2026-12-21
- Welsh narration for all 60 tour stops (Techiaith Bangor Piper voice, CC0 model, no spend): Audio & Subtitles → Cymraeg. Welsh titles/descriptions as subtitles, per-stop WebVTT in subs/, audio in audio/cy/. English unchanged.

## 0.23.1 — white/grey centre controls (20 Dec 2026)

- Back/skip and play/pause are inline white SVG icons on translucent grey,
  with white borders; no black or orange glyphs or backgrounds anywhere in
  the tour controls. Volume/action/settings icons likewise white/grey SVG.

## 0.23.0 — full-horse guide, white/grey controls, no duplicates (20 Dec 2026)

- Owner's full-horse green-screen image chroma-keyed transparent, replacing
  the cropped guide; slightly bigger.
- Play/pause and bottom bar white/grey; scrubber white on grey, no red.
- Centre ↺10/↻10 seek ±10s within the stop, crossing to previous/next stop
  at the ends so they always move the tour.
- No duplicate controls: top Stops/Audio icons and settings Exit removed;
  Stops / Audio & Subtitles / Share / Next Stop appear once, bottom row.
- Expanded scene modal shows year and description only; tap to close.
  Worker bfe-wales-3d v1.0.12.

## 0.22.0 — Netflix-layout controls; horseman head turns (20 Dec 2026)

- Tour controls rebuilt to the owner's Netflix reference layout, portrait and
  landscape: title top centre, close X top-right, Stops/Audio icons and volume
  top-left, centre large play/pause with circular -10/+10 seek, thin red
  scrubber with round head and time remaining, bottom Stops / Audio &
  Subtitles / Share / Next Stop row. Controls auto-hide while playing.
- Masked horseman guide slightly bigger; animated mouth removed entirely —
  he now turns his head slightly left, right and down from time to time.
  Worker bfe-wales-3d v1.0.11.

## 0.21.0 — silver masked horseman guide (20 Dec 2026)

- Ghost guide replaced, at the owner's request, by an original illustration of
  a silver masked man on a silver armoured horse doing the talking; the mask's
  mouth slit opens with the narration waveform. Asset served as
  masked-guide.webp by the bfe-wales-3d worker (v1.0.10). Netflix-style
  minimal controls unchanged. Issue #55.

## 0.20.0 — realistic figure scale, Netflix auto-hiding player (19 Dec 2026)

- Standard-bearer figures rescaled from ~19 m to ~1.8 m (flags ~1 m wide,
  poles ~2.3 m) so people stand proportionate beside the ~7 m house.
- Single floating bottom player: draggable progress row over settings, play,
  back and next round controls (48 px touch targets); year/title banner at
  top expands to full text.
- While playing and untouched for 3.5 seconds, controls and text overlay
  fade out for a clean full-screen tour; tap, move or key brings them back.
  Chrome stays visible while paused or with settings/modal/text open.

## 0.18.0 — verbatim evidence narration, no anachronistic labels, parcel illumination (18 Dec 2026)

- All 54 stops rewritten as dated-record presentation: what the record states
  or shows, and what is not held. No narrative interpretation; no invented
  quotations. Later records describing earlier years are dated as later records.
- Anachronism sweep: VG41 appears only from its 16 June 1970 registration;
  earlier stops say "the green south of the house". Catalogue IDs removed from
  narration; title numbers used only from their registration dates; Parcel A/B
  map labels no longer used in narration/titles.
- Every stop has narration text; voice cache bumped and device-voice fallback
  added if voice audio fails, so no stop is silent.
- Parcels discussed in a stop are illuminated (pulsing fill + outline) for the
  whole stop, in historic-plan, pre-split and split views.

## 0.17.1 — ghost guide mouth alignment (17 Dec 2026)

- Animated mouth re-centred on the portrait's lips: measured nose ~(60,44),
  lips ~(60.5,50.5), chin ~(60,59) in the 128 × 192 ghost-guide.webp; centre
  moved (64,56) → (60.5,50.5), so it sits under the nose and above the chin
  instead of low on the chin. Open-mouth height capped (max radius 5.1 → 3.2)
  and width widened to match the lip span.

## 0.17.0 — tour completeness: 14 missing stops (17 Dec 2026)

- Timeline grows 40 → 54 stops (data/timeline.json v0.4.0). Added: 1907–08
  air-rifle club/poaching, 1923–24 Peace Petition, 1933 Aerofilms aerial,
  1965 school-site conveyance, 1974 Thomas survey, 1974 petition/HTV film,
  1975 BP Pension Trust → BP Properties conveyance (deed not held, labelled),
  1983 GGAT warehouse fire correction, 1987 CUCAP aerials, Mar 1988 leave
  refused, Apr 1988 eviction attempt, Jul 1988 Cadw barn photo, Apr 1989
  Strasbourg inadmissibility, Apr 1989 listing resurvey.
- Every new stop is dated, graded solid/dashed per existing status rule, and
  linked to its catalogue record (EV-/MR- IDs from the 16 Dec scene-evidence
  map; none invented). Unheld/unviewed material is labelled as such.

## 0.16.1 — quiet classical score and speaking guide (5 Dec 2026)

- Removes the broadband wind and river-noise loops completely.
- Adds a very quiet original piano-like classical progression, generated locally with Web Audio; the Sound control mutes it.
- Adds a transparent animated mouth overlay to the fictional Victorian-style guide portrait. Its opening follows the live narration waveform, with a media-clock fallback.
- Makes the guide's fictional, unidentified status explicit in the code and narration UI.

## 0.13.0 — playback, mobile layout and spectral guide overhaul (29 Nov 2026)

- Playback starts only after an explicit Play action; the initial auto-run no longer races ahead before mobile audio is unlocked.
- Pause pauses the current narration and resume continues that same audio position instead of advancing to another event.
- A readable minimum event dwell prevents the 5× setting from behaving like fast-forward when narration is unavailable or disabled.
- Replaces the tiny illustrated guide with a cinematic, high-detail spectral portrait and a soft animated atmospheric halo.
- Adds a map-first mobile layout: compact top layer controls, a separated bottom transport dock, a compact event caption, and a scrollable event sheet. Safe-area insets and narrow screens are handled explicitly.

## 0.12.3 — complete spoken event narration (28 Nov 2026)

- Fixes the narration path so each event speaks its year, full event title and complete catalogued description before advancing.
- Removes the two-sentence / 360-character client truncation; sends the full description (up to 1,400 characters) to the voice Worker.
- Raises the Worker description limit to 1,400 characters and hashes the complete spoken text into a v6 audio cache key. Old year-only clips and clips from earlier descriptions cannot be replayed.
- Synchronises both tracked Worker source copies and updates the browser module cache-buster.
- Keeps event progression locked until narration audio ends or fails.

## 0.12.1 — narration, mobile transport and historical-count qualification (28 Nov 2026)

- Tightens the illustrated guide's mouth envelope response to reduce visible lag against the narration waveform.
- Clears pending narration and unloads the active clip when automatic narration is switched off, preventing a stale pending flag from blocking event progression.
- Adds mobile transport-bar width guards for the chronology and Options control.
- Qualifies the Stewart-plan count: 44 reconstructed outlines from up to 59 apparent numbered references; the numbering is provisional and must not be presented as 59 confirmed parcels. Records the possible 30/50 handwriting ambiguity.

## 0.12.0 — Character guide and narration-locked event rail (27 Nov 2026)

- Replaces the procedural ghost with the user-supplied illustrated character as a floating, camera-facing guide in the 3D world; mouth movement is driven by the live narration waveform.
- Timeline shows the previous, current and next catalogued event years, with the current year emphasized. Dedicated skip-back and skip-forward controls move between dated events only.
- Automatic event advancement waits for the current narration audio to finish (or fail) before starting another event. The 5× setting remains the default speed for non-narration dwell; it no longer cuts spoken events short.

## 0.11.1 — Event narration includes descriptions

- Fixed narration to speak the event year, title and a concise extract from the catalogued event description, rather than the hard-coded headline alone.
- Passed event narration data from the timeline to the voice Worker and versioned its audio cache to prevent old headline-only clips being replayed.
- Tracked the deployed voice Worker source in this repository.

# Changelog — Wales 3D world

| Version | Date | Change |
|---|---|---|
| 0.11.0 | 27 Nov 2026 | Replaces the tall auto-opening event card with a compact bottom banner showing only the year and event title; selecting the banner pauses playback and opens the complete event record with source links. Default playback is 5×; the playhead jumps directly between dated events so unrecorded years are skipped rather than rendered as empty stops. Closing a record no longer skips its dwell, and resuming playback preserves the current event. |
| 0.10.0 | 26 Nov 2026 | Restores the preserved 1535–today, 40-event looping historical timelapse and adds a floating spectral guide in the 3D scene. The guide's mouth follows the live narration waveform through Web Audio (with a media-clock fallback), floats beside the camera through the tour, and disappears when the timelapse is exited. Base-world place labels are suppressed during playback to prevent duplicate/stale labels. Mobile transport uses a dedicated full-width timeline row; event titles clear the close control. Voice Worker CORS now includes the production apex domain. The voice Worker is not called on page load; the visitor must explicitly tap Hear or start playback before per-event narration begins, avoiding unsolicited AI inference on passive visits. No narration requests or AI inference were made for this change. |
| 0.4.0 | 8 Nov 2026 | The title line in the top bar (Llandough & Leckwith) is replaced by two show/hide toggles, 'Uber H3' and 'buildings' (● on, ○ off). H3 cells now start at resolution 14 (the default) and count up to 15; resolutions 10–12 are gone. The cells are computed in the browser with h3-js 4.1.0 (vendor/, Apache 2.0) and drawn as lines draped on the LiDAR ground round the view centre (about 200 m at res 14, 75 m at res 15), so no cell files are added. Lat/lon to the local frame uses a quadratic fit on the corners of the earlier res-11 cells (0.07 m max residual). Tapping a parcel gives its res-14 cell count. URL options ?h3=0, ?bld=0, ?h3res=15. |
| 0.3.3 | 8 Nov 2026 | three.js through an import map onto the vendored three r160 (/_ext/ on cedwyn.bucklerfamily.estate), Sky and BufferGeometryUtils vendored in vendor/. The +esm CDN paths are gone: the site build stored them with no file type, so browsers refused them as modules and the world could not start inside the main site. Now also served at /terrain/ and the Wales hub's 3D map tile (cedwyn#528). |
| 0.3.2 | 7 Nov 2026 | Site header: this page is webapp 31 of 59 (Virtual Tour · Wales, /wales/ opens it). One line before ghf-boot.js tells the shared header which webapp it is on, so it shows "31 of 59" with ‹ to 30 and › to 32 (cedwyn#497, cedwyn#351). Header only. |
| 0.3.1 | 6 Nov 2026 | Served at bucklerfamily.estate/wales-3d/ straight from this repo's main (Worker bfe-wales-3d, source worker/bfe-wales-3d.js). Record links without a page now open the catalogue at its path, bucklerfamily.estate/catalogue/, instead of the old subdomain. |
| 0.3.0 | 6 Nov 2026 | Own data store: data/central.json holds the catalogue fields (ID, title, date, status, page) of the records the 1841 layer rests on (EV-0211 Stewart survey plan 1824, EV-0215 tithe apportionment c.1841), listed in data/sources.json and pulled read-only from the central catalogue every 6 hours by tools/sync_central.py (.github/workflows/sync-central.yml). Tapping a parcel now lists those records with links to their catalogue pages. |
| 0.2.1 | 5 Nov 2026 | Parcels moved onto the ground: the layer now uses the re-aligned Tithe H3 geometry (v0.2.0 carried an older copy that sat 48–117 m off, RMS 86.5 m; now RMS 6.8 m on 7 fixed control points); tithe 209 Courtyard &c (the house and yard, under the modern Church View Close) added; church label on St Dochdwy's; house label Tŷ Mawr (Great House); ?cam= review cameras |
| 0.2.0 | 4 Nov 2026 | Always clear: weather menu, fog, haze and rain removed; camera far plane 12 km → 40 km, zoom-out 5.2 km → 9 km, so the whole 4 × 4 km area is crisp when zoomed out; H3 cell layer (res 10 / 11 / 12) and the Cedwyn estate plan parcels draped on the ground, each with its own show/hide box in Layers → Parcels (59), All / None, tap a parcel for its details; Whole estate view |
| 0.1.0 | 4 Nov 2026 | First real-terrain world (below) |

## 0.2.1 — 5 Nov 2026
- Cause of the misfit: the v0.2.0 parcel and H3 data were built from a copy of the Tithe H3 parcels saved before the 2 Nov ground re-alignment. That copy was shifted north-west, rotated about 5° and about 13 % too small, so parcels near the River Ely sat up to 117 m off and plan parcel 10 appeared to cross the river.
- Fix: parcels59.json, parcels1841.json and h3cells.json rebuilt from the re-aligned geometry (Tithe H3, data/stewart-parcels.geojson). Parcel shapes are unchanged; only placement moved (one affine, max difference from the Tithe H3 file 0.2 m).
- Control points (before → after, metres): St Dochdwy's Church 83.1 → 5.6; Cwm Cydfin stream mouth at the Ely 52.9 → 4.7; Ely loop apex round parcel 10 105.6 → 7.4; Ely north-west bend 75.9 → 11.2; Ely first bend 80.5 → 5.3; Cwm Cydfin north curve 75.4 → 6.1; field boundary at Penlan Road 116.7 → 5.3. RMS 86.5 → 6.8 m. Reference: OpenStreetMap and the OS six-inch 2nd edition.
- The modern Ely channel round parcel 10 is wider than the parcel's 1841 outline (the parcel's north tip stops about 70 m short of today's loop apex); whether the channel has moved since 1841 is not checked.
- Tithe 209, Courtyard &c (3R 13P; landowner the Marquess of Bute, occupier John Williams, as entered), added as its own parcel: re-traced from the tithe map (Tithe map, National Library of Wales, Places of Wales item 4622411), placed by 18 tithe numbers of parcels already on the layer (RMS 13 m), traced 0.79 ac against 0.83 ac entered. It lies under the modern Church View Close. Its plan (c.1824) number is not read.
- Church label and anchor: St Dochdwy's Church (OSM), not the Baptist chapel 0.9 km south. House label: Tŷ Mawr (Great House).
- Review cameras: ?cam=x,z,distance,elevation,azimuth.

## 0.2.0 — 4 Nov 2026
- Clear sky only. The weather choice is gone; no fog, haze or distance fade at any zoom. The sun still follows the real time at Llandough when it is more than 12° up; otherwise the view opens at midday (Now restores real time).
- Camera: far plane 40 km with a near plane that follows the camera height; zoom out to 9 km; new Whole estate view; estate and parcel views look north like a map.
- H3 layer (on by default, thin white lines): res 11 over the estate and 300 m round it, res 10 the same box, res 12 inside the parcels. Cells from h3 4.x on the same parcel geometry as the Tithe H3 section.
- Parcels (59): plan numbers 1–59 of the c.1824 estate plan as traced in Tithe H3 v0.5.0. 43 drawn polygons (1–4 as one homestead group, 5–17, 19–45, unread A and B), each its own colour and show/hide box; 18 and 46–59 are listed as not placed, since no outline exists for them. Tap a parcel on the ground for plan number, 1841 tithe plot, land use, areas, occupier and landowner as entered, H3 cell counts and grid reference.
- Data: data/parcels59.json, data/h3cells.json (tools/parcels_h3_build.py).

## 0.1.0 — 4 Nov 2026
- New real-terrain world of Llandough, Leckwith and the Cedwyn estate (4 × 4 km, OS grid ST 15–18 / 72–75), alongside the existing Terrain world (kept on the `legacy` branch of unclehowell/terrain; nothing deleted).
- Terrain: Welsh Government LiDAR 2020–22 1 m DTM, resampled to 4 m (1000 × 1000), as four PNG height tiles.
- Contours drawn on the terrain: every 2 m, bold every 10 m. Relief slider (×1 to ×3).
- 6,534 OpenStreetMap buildings extruded, heights from OSM tags or LiDAR (DSM − DTM); pitched roofs on small four-sided buildings.
- 18,651 trees and 15,675 hedge/scrub points from LiDAR canopy heights; roads, rivers (River Ely), woodland and water from OSM.
- Sun and sky from the real date and time at Llandough; time slider; clear / overcast / rain / fog; fog.
- 1841 layer: the 43 Tithe H3 parcels (Stewart plan via the 1841 tithe map) draped on the ground by land use, modern buildings faded.
- WorldBackend interface (ThreeBackend live, Genie4Backend stub, flag off); "steer the world" text box (local parser); procedural sound (wind, rain, River Ely, church bell on the hour).

- 2027 top layer (queued into PR #90 v0.71.4, never parallel): HMLR INSPIRE index polygons, indicative extent/general boundaries — not title. Official Vale of Glamorgan GML (OGL, HMLR+OS attribution in modal) clipped to 2000x2000 m tour extent by tools/build_inspire2027.py; MapMyLot checked, not used (5 free lookups/day, boundary files paid, bulk collection forbidden). H3 res10 wireframe toggle + res10/11 cell addresses stored in data/inspire2027.json; skewer pierce farmhouse/barn west/church/Ely with offsets, landmarks never moved, modern-reference drift per older layer in data. WA231076+WA240304 amalgamated 1987 noted; Parcel A/B distinct never additive; tithe 211 orchard analytical unproved.
