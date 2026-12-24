
## 2026-12-24 07:27 UTC - no-JS reading list carries all 237 stops

Goal: the page's own fallback list (`<noscript>`, `<ol id="wales-reading-static">`), which crawlers and readers with JavaScript off see, should list every tour stop, not the 100 pre-shortening items.

Change: rebuilt from the 237 weekly-content rows on main, sorted by (event.t, order, event.id) as the reader sorts, each item as `<strong>date</strong> · episode.summary` with the tour's own one-line summaries.

Result: KEPT. Static list 237 items (was 100), page 131756 characters (was 116853).
