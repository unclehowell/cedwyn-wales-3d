import { chooseSubtitle } from './tour-subtitles.mjs?v=1';
import { getTourData, getTourRecording } from './weekly-tour-data.js?v=1';
import { farmhouseShouldShow } from './farmhouse-era.js?v=0.37.1';
// Wales 3D tour v0.23.0 — white/grey Netflix-layout controls, no duplicate controls;
// v0.37.0: no large guide figure; narration is voice + subtitle only.
// The 3D world stays orbitable. Optional subtitles describe each stop without interrupting playback.
// Data: timeline.json, family-parcels.geojson and parcels59.json (59 historical plan references; 44 drawn outlines).
// Status shown on every event: solid = a record has been seen; dashed = the family's case or a record not yet seen.
// URL: ?tl=0 starts the normal world with the timelapse off; ?tl=pause opens it paused.
const DATA = (document.querySelector('meta[name=w3d-data]') || {}).content || new URL('data/', import.meta.url).href;
const Q = new URLSearchParams(location.search);
const $ = s => document.querySelector(s);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const ready = () => window.__w3d ? Promise.resolve(window.__w3d) : new Promise(r => addEventListener('w3d:ready', () => r(window.__w3d), { once: true }));

(async function () {
  const [W, {timeline:TL, revival:SCRIPT, cy:CY, es:ES, recordings:RECORDINGS}, TRACKDATA, GJ, HIST] = await Promise.all([ready(), getTourData(), fetch(DATA + 'tracks.json?v=0.37.1').then(r => r.ok ? r.json() : null).catch(() => null), fetch(DATA + 'family-parcels.geojson?v=0.8.0').then(r => r.json()), fetch(DATA + 'parcels59.json?v=0.8.0').then(r => r.json())]);
  const { THREE, scene, camera, controls, world, ovl } = W;
  const root = $('#w3d'); if (!root) return;
  let EV = TL.events, START = TL.start, END = TL.end;
  // v0.54.0 (owner 28 Dec): every chronology event held, GAP stops included,
  // merged in date order with track colours; nothing invented.
  const EXTRA_STOPS = [
    {"id": "x1812", "t": 1812, "date": "1812", "title": "An 1812 sale offers 43 lots totalling 2,017 acres. Unsourced.", "category": "chronology", "tracks": ["ownership", "lordship"], "primaryTrack": "ownership"},
    {"id": "x1851", "t": 1851, "date": "1851", "title": "Daniel Thomas begins the Llandough lime works. Unsourced.", "category": "chronology", "tracks": ["tenant", "occupancy"], "primaryTrack": "tenant"},
    {"id": "x1877dbdt16", "t": 1877.7, "date": "Sep 1877", "title": "The catalogue lists a second John Williams lease, September 1877, reference DBDT/1/6. Unsourced.", "category": "chronology", "tracks": ["tenant", "occupancy"], "primaryTrack": "tenant"},
    {"id": "x1877dbdt18", "t": 1877.9, "date": "Nov 1877", "title": "The catalogue lists DBDT/18/1 and a William Morris lease, DBDT/18/2, November 1877. Unsourced.", "category": "chronology", "tracks": ["other", "tenant"], "primaryTrack": "other"},
    {"id": "x1890furniture", "t": 1890.5, "date": "Late 1800s (family account, 28 Dec 2026)", "title": "Family account, stated 28 December 2026: the family got Cardiff Castle furniture in the late 1800s when the castle was redecorated. Unsourced.", "category": "chronology", "tracks": ["occupancy", "other"], "primaryTrack": "occupancy"},
    {"id": "x1922mountjoy", "t": 1922.15, "date": "27 Feb 1922", "title": "Mountjoy Limited is incorporated on 27 February 1922, not 1926. Unsourced.", "category": "chronology", "tracks": ["lordship", "ownership"], "primaryTrack": "lordship"},
    {"id": "x1927alfred", "t": 1927.95, "date": "14 Dec 1927", "title": "Alfred dies on 14 December 1927. Unsourced.", "category": "chronology", "tracks": ["tenant", "occupancy"], "primaryTrack": "tenant"},
    {"id": "x1928probate", "t": 1928.18, "date": "8 Mar 1928", "title": "Alfred's probate is granted 8 March 1928; effects £37,022 8s 4d. Unsourced.", "category": "chronology", "tracks": ["other", "tenant"], "primaryTrack": "other"},
    {"id": "x1937dthomas", "t": 1937, "date": "1937", "title": "D. Thomas is recorded at Llandough Farm in 1937. Unsourced.", "category": "chronology", "tracks": ["occupancy", "tenant"], "primaryTrack": "occupancy"},
    {"id": "x1939pink", "t": 1939.4, "date": "May 1939", "title": "The 1939 pink plan land, Parcel B, measures 5.30 acres. Unsourced.", "category": "chronology", "tracks": ["ownership", "tenant"], "primaryTrack": "ownership"},
    {"id": "x1949furniture", "t": 1949.45, "date": "Jun 1949", "title": "Cardiff Castle contents are sold by Stephenson and Alexander in June 1949. Unsourced.", "category": "chronology", "tracks": ["other", "occupancy"], "primaryTrack": "other"},
    {"id": "x1950knappsale", "t": 1950.36, "date": "11 May 1950", "title": "W.C.W. Knapp and Son auction Cardiff leaseholds at the Royal Hotel to close estates. Unsourced.", "category": "chronology", "tracks": ["other", "ownership"], "primaryTrack": "other"},
    {"id": "x1950knapp", "t": 1950.45, "date": "Jun 1950 (family account)", "title": "Mary's account, suspected: Mr Knapp brought Bruce Sutherland in June 1950 and blanket-box farm papers, including the farm agreement, were taken to Knapp. Unsourced.", "category": "chronology", "tracks": ["occupancy", "tenant", "ownership"], "primaryTrack": "occupancy"},
    {"id": "x1958gazette", "t": 1958.83, "date": "31 Oct 1958", "title": "The Gazette records the Leckwith compulsory purchase order confirmed on 8 September 1958. Unsourced.", "category": "chronology", "tracks": ["ownership", "occupancy"], "primaryTrack": "ownership"},
    {"id": "x1958commons", "t": 1958.9, "date": "25 Nov 1958", "title": "The Commons record of 25 November 1958 concerns the Leckwith common land. Unsourced.", "category": "chronology", "tracks": ["ownership", "lordship"], "primaryTrack": "ownership"},
    {"id": "x1974partheard", "t": 1974.6, "date": "1974", "title": "The 1974 possession case is part-heard and never finally heard; possession is not ownership. Unsourced.", "category": "chronology", "tracks": ["occupancy", "ownership"], "primaryTrack": "occupancy"},
    {"id": "x1981cefn", "t": 1981.3, "date": "Apr 1981", "title": "BP sells about 4,600 Cardiff house freeholds in April 1981. Unsourced.", "category": "chronology", "tracks": ["ownership"], "primaryTrack": "ownership"},
    {"id": "x1982wa231076", "t": 1982.91, "date": "30 Nov 1982", "title": "Title WA231076 is registered on 30 November 1982. Unsourced.", "category": "chronology", "tracks": ["ownership", "occupancy"], "primaryTrack": "ownership"},
    {"id": "x1983wa240304", "t": 1983.15, "date": "23 Feb 1983", "title": "Title WA240304 follows on 23 February 1983, a month before Mary Williams dies. Unsourced.", "category": "chronology", "tracks": ["ownership", "occupancy"], "primaryTrack": "ownership"},
    {"id": "x1983mary", "t": 1983.23, "date": "26 Mar 1983", "title": "Mary Williams dies on 26 March 1983, still in the farmhouse story's centre. Unsourced.", "category": "chronology", "tracks": ["occupancy"], "primaryTrack": "occupancy"},
    {"id": "x1987amalg", "t": 1987.09, "date": "2 Feb 1987", "title": "The land titles are amalgamated on 2 February 1987. Unsourced; the catalogue lists only an application.", "category": "chronology", "tracks": ["ownership"], "primaryTrack": "ownership"},
    {"id": "x1994s25", "t": 1994.3, "date": "21 Apr 1994", "title": "The section 25 excavation licence expires on 21 April 1994 and is not renewed. Unsourced.", "category": "chronology", "tracks": ["other", "ownership"], "primaryTrack": "other"},
    {"id": "x2015gld", "t": 2015, "date": "2015", "title": "The Government Legal Department file on Western Ground Rents is destroyed in 2015. Unsourced.", "category": "chronology", "tracks": ["other", "ownership"], "primaryTrack": "other"},
    {"id": "x2026glamorgan", "t": 2026.96, "date": "18 Dec 2026", "title": "Glamorgan Archives' catalogue lists Penarth rate books 1900–1972, arrears 1928–1945 and valuation lists 1927–1957, UDPE/T/30–32. Unsourced.", "category": "chronology", "tracks": ["other", "tenant", "occupancy"], "primaryTrack": "other"},
    {"id": "x2026cadw", "t": 2026.94, "date": "8 Dec 2026", "title": "Cadw and the Welsh Government declare the family vexatious until 8 June 2027; new issues are still to be considered. Unsourced.", "category": "chronology", "tracks": ["other"], "primaryTrack": "other"},
    {"id": "c1536bridge", "t": 1536, "date": "1536", "title": "A stone bridge, Leckwith Old Bridge, crosses the Ely by 1536.", "category": "chronology", "tracks": ["other", "occupancy"], "primaryTrack": "other", "catalogue_ids": ["EV-0828"], "catalogue_links": ["https://bucklerfamily.estate/catalogue/?id=EV-0828"]},
    {"id": "c1647chancery", "t": 1647, "date": "1647", "title": "A Chancery suit names Llandough in 1647.", "category": "chronology", "tracks": ["lordship", "ownership"], "primaryTrack": "lordship", "catalogue_ids": ["EV-0670"], "catalogue_links": ["https://bucklerfamily.estate/catalogue/?id=EV-0670"]},
    {"id": "c1648chancery", "t": 1648, "date": "1648", "title": "A Chancery suit names Llandough in 1648.", "category": "chronology", "tracks": ["lordship", "ownership"], "primaryTrack": "lordship", "catalogue_ids": ["EV-0670"], "catalogue_links": ["https://bucklerfamily.estate/catalogue/?id=EV-0670"]},
    {"id": "c1679probate", "t": 1679, "date": "1679–1809", "title": "Llandough probate records run 1679 to 1809, including Williams entries.", "category": "chronology", "tracks": ["occupancy", "ownership"], "primaryTrack": "occupancy", "catalogue_ids": ["EV-0651"], "catalogue_links": ["https://bucklerfamily.estate/catalogue/?id=EV-0651"]},
    {"id": "c1701chancery", "t": 1701, "date": "1701", "title": "A Chancery suit names Llandough in 1701.", "category": "chronology", "tracks": ["lordship", "ownership"], "primaryTrack": "lordship", "catalogue_ids": ["EV-0670"], "catalogue_links": ["https://bucklerfamily.estate/catalogue/?id=EV-0670"]},
    {"id": "c1858dock", "t": 1858, "date": "1858–66", "title": "Penarth Harbour Dock and Railway conveyances take Llandough land, 1858 to 1866.", "category": "chronology", "tracks": ["ownership", "lordship"], "primaryTrack": "ownership", "catalogue_ids": ["EV-0671"], "catalogue_links": ["https://bucklerfamily.estate/catalogue/?id=EV-0671"]},
    {"id": "c1865church", "t": 1865, "date": "1865–67", "title": "St Dochdwy's Church is rebuilt, 1865 to 1867.", "category": "chronology", "tracks": ["other", "occupancy"], "primaryTrack": "other", "catalogue_ids": ["EV-0664"], "catalogue_links": ["https://bucklerfamily.estate/catalogue/?id=EV-0664"]},
    {"id": "c1877receipts", "t": 1877.5, "date": "1877", "title": "The Bute trustees' abstract records receipts and payments for 1877.", "category": "chronology", "tracks": ["tenant", "lordship"], "primaryTrack": "tenant", "catalogue_ids": ["EV-0007"], "catalogue_links": ["https://bucklerfamily.estate/catalogue/?id=EV-0007"]},
    {"id": "c1886commons", "t": 1886, "date": "1886", "title": "Canton and Ely Commons are compulsorily acquired in 1886, over £18,000 to commoners and the lord of the manor.", "category": "chronology", "tracks": ["lordship", "ownership"], "primaryTrack": "lordship", "catalogue_ids": ["EV-0679"], "catalogue_links": ["https://bucklerfamily.estate/catalogue/?id=EV-0679"]},
    {"id": "c1891occupation", "t": 1891, "date": "1891–1955", "title": "Family tree planting and other acts of occupation on Parcel A are recorded from 1891 to 1955 and after.", "category": "chronology", "tracks": ["occupancy", "ownership"], "primaryTrack": "occupancy", "catalogue_ids": ["EV-0009"], "catalogue_links": ["https://bucklerfamily.estate/catalogue/?id=EV-0009"]},
    {"id": "c1899moors", "t": 1899, "date": "1899", "title": "River Ely and Llandough Moors land conveyances are recorded in 1899.", "category": "chronology", "tracks": ["ownership"], "primaryTrack": "ownership", "catalogue_ids": ["EV-0702"], "catalogue_links": ["https://bucklerfamily.estate/catalogue/?id=EV-0702"]},
    {"id": "c1904sewer", "t": 1904, "date": "1904–05", "title": "Lord Bute's representatives convey land for the Cardiff Western Sewer, 1904 to 1905.", "category": "chronology", "tracks": ["ownership", "lordship"], "primaryTrack": "ownership", "catalogue_ids": ["EV-0618"], "catalogue_links": ["https://bucklerfamily.estate/catalogue/?id=EV-0618"]},
    {"id": "c1906bazaar", "t": 1906.5, "date": "1906", "title": "The Llandough Village Bazaar is held in 1906.", "category": "chronology", "tracks": ["occupancy", "other"], "primaryTrack": "occupancy", "catalogue_ids": ["EV-0648"], "catalogue_links": ["https://bucklerfamily.estate/catalogue/?id=EV-0648"]},
    {"id": "c1926copyhold", "t": 1926, "date": "1 Jan 1926", "title": "On 1 January 1926 all copyhold becomes freehold by law, manorial incidents to be extinguished within ten years.", "category": "chronology", "tracks": ["lordship", "ownership", "tenant"], "primaryTrack": "lordship", "catalogue_ids": ["EV-0616"], "catalogue_links": ["https://bucklerfamily.estate/catalogue/?id=EV-0616"]},
    {"id": "c1957ely", "t": 1957, "date": "1957–60", "title": "The River Ely is diverted at Leckwith in a £31,000 scheme, 1957 to 1960.", "category": "chronology", "tracks": ["other", "ownership"], "primaryTrack": "other", "catalogue_ids": ["EV-2050", "EV-2051", "EV-0673"], "catalogue_links": ["https://bucklerfamily.estate/catalogue/?id=EV-2050", "https://bucklerfamily.estate/catalogue/?id=EV-2051", "https://bucklerfamily.estate/catalogue/?id=EV-0673"]},
    {"id": "c1971tymawr", "t": 1971, "date": "1971", "title": "The Ordnance Survey sheet of 1971 reads “Ty Mawr Farm”.", "category": "chronology", "tracks": ["occupancy", "other"], "primaryTrack": "occupancy", "catalogue_ids": ["EV-2047"], "catalogue_links": ["https://bucklerfamily.estate/catalogue/?id=EV-2047"]},
    {"id": "c1980villa", "t": 1980.29, "date": "17 Apr 1980", "title": "The Llandough Roman villa dig is reported on 17 April 1980.", "category": "chronology", "tracks": ["other"], "primaryTrack": "other", "catalogue_ids": ["EV-0055"], "catalogue_links": ["https://bucklerfamily.estate/catalogue/?id=EV-0055"]},
    {"id": "c1994finds", "t": 1994.6, "date": "1994", "title": "Coins, tokens and worked flint from the 1994 Great House Farm excavation are given to the museum.", "category": "chronology", "tracks": ["other", "occupancy"], "primaryTrack": "other", "catalogue_ids": ["EV-0646"], "catalogue_links": ["https://bucklerfamily.estate/catalogue/?id=EV-0646"]},
    {"id": "c2024vg41", "t": 2024.35, "date": "8 May 2024", "title": "Llandough Community Council deals with the Village Green 41 deeds on 8 May 2024.", "category": "chronology", "tracks": ["ownership", "occupancy"], "primaryTrack": "ownership", "catalogue_ids": ["EV-0711"], "catalogue_links": ["https://bucklerfamily.estate/catalogue/?id=EV-0711"]},
  ];
  EV = EV.concat(EXTRA_STOPS).sort((a, b) => (a.t ?? 0) - (b.t ?? 0));
  // v0.67.0 fine-comb (owner 29 Dec): the tour states what exists and what
  // is said, attributed plainly. Non-event stops that only say what does
  // not exist are removed; undermining riders are stripped from the rest.
  // Scrutiny falls on what dispossessed the Williams family, not on their
  // occupancy or claim. Nothing invented; held wording kept.
  // Verbatim wins (31 Dec 2026). Only e1877julylease stays out: the record is Adamsdown Square, Cardiff (Kissed Frogs quarantine).
  EV = EV.filter(e => e.id !== 'e1877julylease');
  EV.forEach(e => { if (e.id === 'e1988summons') e.t = 1988.918; if (e.id === 'now') e.t = 2026.999; });
  EV.sort((a, b) => (a.t ?? 0) - (b.t ?? 0));
  END = Math.max(END, 2026.999);
  // v0.67.0: exact-duplicate guard (same date + same line) so no stop
  // can render twice; one true count everywhere (256).
  { const seen = new Set(); EV = EV.filter(e => { const k = (e.date||'') + '|' + (e.title||'').trim().toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; }); }
  window.__w3dStopCount = EV.length;
  // v0.71.5 forensic close-look (owner 2 Jan): anomaly markers ONLY where
  // held wording itself flags suspected concealment/destruction — suspected,
  // not alleged, nothing invented. Chain of custody only where held.
  const ANOMALY = {
    x1950knapp: 'Suspected concealment — family account: blanket-box farm papers taken to Knapp, June 1950',
    x2015gld: 'Anomaly — Government Legal Department file destroyed in 2015',
    x2026cadw: 'Anomaly — family declared vexatious until 8 June 2027; new issues still considered'
  };
  const CUSTODY = {
    c1994finds: 'Chain of custody: excavation finds given to the museum (catalogue record EV-0646)',
    x1950knapp: 'Chain of custody: farm papers to Knapp, June 1950 (family account, suspected)',
    x2015gld: 'Chain of custody: file destroyed in 2015 — chain ends there on held wording'
  };
  window.__w3dAnomalyCount = Object.keys(ANOMALY).length;
  const script = SCRIPT?.schema === 'wales-revival-tour/1' ? SCRIPT.events : {};
  const episode = e => e && Object.hasOwn(script,e.id) ? script[e.id] : {};
  const displayTitle = e => cyOf(e)?.title_cy || esOf(e)?.title_es || episode(e).title || e.title.replace(/^(?:By\s+)?\d{4}(?:[–-]\d{2,4})?\s*·\s*/, '').replace(/^Today\s*·\s*/, '');
  // v0.33.0 (owner 25 Dec 2026): a stop says what happens in its own year, in one line.
  // Later accounts about an earlier year are reworded to the event year; no detail beyond
  // marker year + one-liner is spoken or shown in a modal.
  const ONE_LINE = {
    e1793: 'Earl of Bute buys the manors of Llandough, Cogan and Kibbor-and-Cardiff (White Friars) from Calvert Richard Jones for \u00a319,000: lordship and chief rents pass, Great House freehold not named.',
    e1855landfarm: '1904 report dates John Williams\u2019s Llandough Farm tenancy to 1855; Llandough Farm is a separate farm from Great House Farm. An 1886 obituary says Thomas Rees held Llandough Farm until his death.',
    e1904audit: 'Bute rent audit reports John Williams of Llandough Farm, tenant since 1855. Matching him to Great House Farm is an inference; an 1886 obituary says Thomas Rees held Llandough Farm until his death.',
    e1905cardiff: 'Research note links Cardiff Corporation to rights at Cedwyn; deeds not copied.',
    e1983fire: 'The South Wales Echo reports a fire at the archaeological trust\u2019s warehouse, not a house fire.',
    e1988s: 'BP Pension Trust reportedly sells a wider Welsh portfolio to Intercontinental Land; the reporting does not state that it included the Great House Farm site.'
  };
  const oneLine = e => ONE_LINE[e.id] || episode(e).summary || e.title || '';
  const stripInitialYear = s => String(s || '')
    .replace(/^\s*(?:By\s+)?(?:c\.\s*)?\d{3,4}(?:\s*[–-]\s*\d{2,4})?\s*(?:[·.:\-—]\s*)?/i, '')
    .replace(/^\s*(?:in|of)\s+\d{3,4}\b\s*(?:[·.:\-—]\s*)?/i, '')
    .trim().replace(/^([a-z])/, (m, c) => c.toUpperCase());

  // v0.37.0: subtitle colour-coding by track. Four tracks centred on occupancy
  // of the manor, plus other/multiple. Primary track drives the colour; every
  // track a stop touches is shown as a dot. Data: data/tracks.json and each
  // stop's tracks/primaryTrack fields; category fallback for bundled data.
  const TRACKS = {
    ownership: { label: 'Ownership / freehold', colour: '#f2c14e' },
    lordship: { label: 'Lordship', colour: '#b388ff' },
    tenant: { label: 'Tenant / virtual freeholder', colour: '#2fb5a8' },
    occupancy: { label: 'Occupancy', colour: '#4ade80' },
    other: { label: 'Other / multiple', colour: '#9aa7b8' }
  };
  const trackOf = e => {
    const fromData = TRACKDATA && TRACKDATA.stops && TRACKDATA.stops[e.id];
    let tracks = (Array.isArray(e.tracks) && e.tracks.length ? e.tracks : fromData && fromData.tracks) || null;
    let primary = e.primaryTrack || (fromData && fromData.primary) || null;
    if (!tracks || !TRACKS[primary]) {
      const s = ((episode(e).lane || '') + ' | ' + (e.category || '')).toLowerCase();
      primary = /manor court|manorial|lordship/.test(s) && !/lease/.test(s) ? 'lordship'
        : /lease|tenancy|tenant/.test(s) ? 'tenant'
        : /freehold|title|conveyance|registration|parcel/.test(s) ? 'ownership'
        : /occupation|possession|family|farm life|census/.test(s) ? 'occupancy' : 'other';
      tracks = [primary];
    }
    tracks = tracks.filter(x => TRACKS[x]);
    if (!tracks.includes(primary)) tracks.unshift(primary);
    return { tracks, primary, colour: TRACKS[primary].colour, label: TRACKS[primary].label };
  };
  const summaryOf = e => oneLine(e);
  const narrationText = e => oneLine(e);
  const displayDate = e => episode(e).spokenDate || e.date;
  const histPlanIdx = EV.findIndex(e => e.id === 'e1824'), histIdx = EV.findIndex(e => e.id === 'e1841');
  const demIdx = EV.findIndex(e => e.demolish), modIdx = EV.findIndex(e => e.modern), splitIdx = EV.findIndex(e => e.id === 'e1877');

  // ---------- parcels in world coordinates ----------
  const polys = GJ.features.map(f => {
    const rings = f.geometry.coordinates.map(r => r.map(([lng, lat]) => W.llToXZ(lat, lng)));
    let sx = 0, sz = 0; rings[0].forEach(p => { sx += p[0]; sz += p[1]; });
    return { id: f.properties.id, traced: f.properties.confidence === 'traced' && f.properties.recon === false, rings, c: [sx / rings[0].length, sz / rings[0].length] };
  });

  // Historic plan outlines share the terrain's local X/Z coordinate frame (E-317000, 174000-N).
  const histParcels = (HIST.parcels || []).map(p => {
    const rings = Array.isArray(p.rings) ? p.rings : [];
    const ring = rings[0] || [];
    let sx = 0, sz = 0; ring.forEach(([x, z]) => { sx += x; sz += z; });
    const owners = (p.owner || '').split(';').map(v => v.trim()).filter(Boolean);
    const occupiers = (p.occ || '').split(';').map(v => v.trim()).filter(Boolean);
    const familyCount = occupiers.filter(v => /Williams/i.test(v)).length;
    const familyOccupier = occupiers.length > 0 && familyCount === occupiers.length;
    const mixedFamily = familyCount > 0 && familyCount < occupiers.length;
    const ownerSet = [...new Set(owners)];
    const owner = ownerSet.length === 1 ? ownerSet[0] : '';
    const ownerColour = /Bute/i.test(owner) ? '#c58a2d' : /(Evans|Glebe)/i.test(owner) ? '#8658aa' : /Railway/i.test(owner) ? '#667d9f' : '#7a8794';
    return { ...p, id: String(p.id || p.label || ''), rings, c: ring.length ? [sx / ring.length, sz / ring.length] : null,
      owners, occupiers, familyOccupier, mixedFamily, owner, ownerSet, ownerColour };
  });
  const histDrawn = histParcels.filter(p => p.rings.length && p.rings[0].length >= 3);
  const histBB = { x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9 };
  histDrawn.forEach(p => p.rings[0].forEach(([x, z]) => { histBB.x0 = Math.min(histBB.x0, x); histBB.x1 = Math.max(histBB.x1, x); histBB.z0 = Math.min(histBB.z0, z); histBB.z1 = Math.max(histBB.z1, z); }));
  const histCx = (histBB.x0 + histBB.x1) / 2, histCz = (histBB.z0 + histBB.z1) / 2;
  const histSpan = Math.max(histBB.x1 - histBB.x0, histBB.z1 - histBB.z0);
  const bb = { x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9 };
  polys.forEach(p => p.rings[0].forEach(([x, z]) => { bb.x0 = Math.min(bb.x0, x); bb.x1 = Math.max(bb.x1, x); bb.z0 = Math.min(bb.z0, z); bb.z1 = Math.max(bb.z1, z); }));
  const cx = (bb.x0 + bb.x1) / 2, cz = (bb.z0 + bb.z1) / 2, span = Math.max(bb.x1 - bb.x0, bb.z1 - bb.z0);
  const ah = world.anchors.tymawr || [cx, cz];
  W.views.tl_overview = [cx, cz, Math.max(370, span * 2.22), 72, 0];
  W.views.tl_aerial = [cx, cz, Math.max(220, span * 1.35), 63, 0];   // tighter north-up framing so the cast reads on phones
  W.views.tl_house = [ah[0], ah[1], 105, 24, 140];
  W.views.tl_history = [histCx, histCz, Math.max(2100, histSpan * 1.5), 63, 0];

  // ---------- state of the land for a given event index ----------
  const initial = () => Object.fromEntries(polys.map(p => [p.id, { h: 'unknown', s: 'dashed' }]));
  function foldTo(k) { const cur = initial(); for (let i = 0; i <= k; i++) Object.entries(EV[i].set || {}).forEach(([id, [h, s]]) => { cur[id] = { h, s }; }); return cur; }
  const noteFor = k => { const o = {}; for (let i = 0; i <= k; i++) Object.assign(o, EV[i].note || {}); return o; };
  let cur = foldTo(-1), curNote = {}, split = false, planMode = false, historyInfo = false;

  // ---------- overlay drawing (the terrain's overlay texture) ----------
  const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };
  const dark = hex => { const n = parseInt(hex.slice(1), 16); return `rgb(${(n >> 16) * 0.45 | 0},${(n >> 8 & 255) * 0.45 | 0},${(n & 255) * 0.45 | 0})`; };
  let litParcels = [];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let followCamera = !reducedMotion;
  function showCue(cue) {
    const next = cue?.parcels || [];
    if (litParcels === next || (!litParcels.length && !next.length)) return;
    litParcels = next; redraw();
  }
  function frameCue(cue) {
    if (!cue || !followCamera || cue.framed) return;
    cue.framed = true;
    if (!cue.parcels.length) { W.flyTo('tl_overview'); return; }
    const points = polys.filter(p => cue.parcels.includes(p.id)).flatMap(p => p.rings[0]);
    const x = points.map(p => p[0]), z = points.map(p => p[1]);
    const x0 = Math.min(...x), x1 = Math.max(...x), z0 = Math.min(...z), z1 = Math.max(...z);
    const aspectCompensation = Math.max(1, .78 / Math.max(.35,camera.aspect));
    const range = Math.max(135, Math.max(x1-x0,z1-z0) * 1.60 * aspectCompensation);
    W.views.tl_parcelCue = [(x0+x1)/2, (z0+z1)/2, range, 69, 0];
    W.flyTo('tl_parcelCue');
  }
  function parcelIdsFor(e) {
    const row = episode(e), ids = row.parcelIds || [];
    return row.camera === 'parcel' && row.cameraBasis && ids.every(id => polys.some(p => p.id === id && p.traced)) ? ids : [];
  }

  function custom(g, X, Y, S) {
    const path = p => { g.beginPath(); p.rings.forEach(r => { r.forEach(([x, z], i) => i ? g.lineTo(X(x), Y(z)) : g.moveTo(X(x), Y(z))); g.closePath(); }); };
    if (EV[currentEvent]?.landscapeContext) return;
    if (planMode) {
      histDrawn.forEach(p => {
        path(p);
        const fill = !historyInfo ? TL.holders.unknown.col : p.familyOccupier ? '#21864e' : p.mixedFamily ? '#a78a44' : '#778493';
        g.fillStyle = rgba(fill, historyInfo ? (p.familyOccupier ? 0.05 : 0.025) : 0.015);
        g.fill('evenodd');
        g.lineJoin = 'round'; g.lineWidth = historyInfo ? 2.8 : 2.0;
        g.strokeStyle = historyInfo ? p.ownerColour : 'rgba(220,230,240,.8)';
        const uncertain = !p.read || p.read === 'unclear' || p.read === 'not read' || p.mixedFamily || p.ownerSet.length > 1;
        g.setLineDash(uncertain ? [10, 7] : []); g.stroke(); g.setLineDash([]);
      });
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 11px system-ui,sans-serif';
      histDrawn.forEach(p => {
        const label = p.label || p.id;
        g.lineWidth = 3; g.strokeStyle = 'rgba(0,0,0,.85)'; g.strokeText(label, X(p.c[0]), Y(p.c[1]));
        g.fillStyle = '#fff'; g.fillText(label, X(p.c[0]), Y(p.c[1]));
      });
      if (!historyInfo) {
        const label = '1824 Stewart survey · 59 references · 44 mapped outlines';
        g.font = '700 18px system-ui,sans-serif'; g.lineWidth = 5; g.strokeStyle = 'rgba(0,0,0,.8)';
        g.strokeText(label, X(histCx), Y(histBB.z0 - 45)); g.fillStyle = '#fff'; g.fillText(label, X(histCx), Y(histBB.z0 - 45));
      }
    } else if (!split) {
      polys.forEach(p => { path(p); const hot = litParcels.includes(p.id);
        g.fillStyle = hot ? 'rgba(109,236,255,0.10)' : rgba(TL.holders.unknown.col, 0.04); g.fill('evenodd');
        if (hot) { g.lineJoin='round'; g.lineWidth=9; g.strokeStyle='#d4fbff'; g.stroke(); } });
    } else polys.forEach(p => {
      const c = cur[p.id], H = TL.holders[c.h]; path(p); const hot0 = litParcels.includes(p.id); g.fillStyle = hot0 ? 'rgba(109,236,255,0.10)' : rgba(H.col, 0.06); g.fill('evenodd');
      const hot = hot0;
      g.lineJoin = 'round'; g.lineWidth = hot ? 9 : 5; g.strokeStyle = hot ? '#d4fbff' : dark(H.col); g.setLineDash(c.s === 'dashed' ? [24, 15] : []); g.stroke(); g.setLineDash([]);
    });
    if (!planMode) {
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 15px system-ui,sans-serif';
      polys.forEach(p => { if (!split && (p.id !== 'AM' || root.clientWidth <= 360)) return; const t = split ? TL.parcels[p.id] : 'Tŷ Mawr · historic extent not mapped';
        g.lineWidth = 4; g.strokeStyle = 'rgba(0,0,0,.8)'; g.strokeText(t, X(p.c[0]), Y(p.c[1])); g.fillStyle = '#fff'; g.fillText(t, X(p.c[0]), Y(p.c[1])); });
    }
  }
  const redraw = () => W.drawOverlay();

  // ---------- primitive stage: church, farmhouse (until 1988), rubble, dust ----------
  const stage = new THREE.Group(); stage.visible = false; scene.add(stage);
  const M = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.95, flatShading: true });
  const wall = M(0xe6dfcc), slate = M(0x4a4f57), stone = M(0xb4ada0), brick = M(0x8a5a44), rub = M(0x8c8576);
  function gable(w, d, h, mat) { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return new THREE.Mesh(g, mat); }
  function box(w, h, d, mat, baseAtZero) { const g = new THREE.BoxGeometry(w, h, d); g.translate(0, baseAtZero ? h / 2 : 0, 0); return new THREE.Mesh(g, mat); }
  const placeAt = (grp, x, z, rot) => { grp.position.set(x, W.hAt(x, z), z); grp.rotation.y = rot || 0; };
  // church (St Dochdwy's): nave, tower, roof. Stands throughout; the OSM buildings replace it once they are switched on.
  const church = new THREE.Group(); { const nave = box(14, 6, 7, stone, true); nave.position.y = -2; nave.scale.y = 1; church.add(nave);
    const r = gable(8.4, 14.4, 3.2, slate); r.rotation.y = Math.PI / 2; r.position.y = 4; church.add(r);
    const tw = box(5, 12, 5, stone, true); tw.position.set(-9, -2, 0); church.add(tw);
    const tr = gable(5.6, 5.6, 2.6, slate); tr.position.set(-9, 10, 0); church.add(tr); }
  if (world.anchors.church) placeAt(church, world.anchors.church[0], world.anchors.church[1], 0.1); else church.visible = false;
  stage.add(church);
  // farmhouse (Great House, Tŷ Mawr): a stand-in block with a pitched roof, at the OS anchor point
  const house = new THREE.Group(); placeAt(house, ah[0], ah[1], -0.3);
  const hWalls = box(12, 6, 6.2, wall, true); hWalls.position.y = -2; hWalls.scale.y = 1; house.add(hWalls);
  const hRoof = gable(7.6, 12.8, 3.2, slate); hRoof.rotation.y = Math.PI / 2; hRoof.position.y = 4; house.add(hRoof);
  const chim = box(1, 3, 1, brick, true); chim.position.set(4.5, 4, 0); house.add(chim);
  const barn = box(8, 4, 5, wall, true); barn.position.set(-10, -2, 6); house.add(barn);
  const bRoof = gable(6, 8.6, 2, slate); bRoof.rotation.y = Math.PI / 2; bRoof.position.set(-10, 2, 6); house.add(bRoof);
  const rubble = new THREE.Group(); for (let i = 0; i < 18; i++) { const b = box(0.8 + Math.random() * 1.8, 0.4 + Math.random() * 0.9, 0.8 + Math.random() * 1.6, rub, true);
    b.position.set((Math.random() - 0.5) * 15, -0.6, (Math.random() - 0.5) * 9); b.rotation.set(Math.random() * 0.4, Math.random() * 3, Math.random() * 0.4); rubble.add(b); }
  rubble.visible = false; house.add(rubble); stage.add(house);
  const NP = 90, dpos = new Float32Array(NP * 3), dvel = new Float32Array(NP * 3);
  const dust = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(dpos, 3)),
    new THREE.PointsMaterial({ color: 0xbdb6a6, size: 7, transparent: true, opacity: 0, depthWrite: false })); dust.frustumCulled = false; dust.visible = false; stage.add(dust);
  let demoAt = 0, dustAt = 0;
  function setDemo(p) { const e = p * p * (3 - 2 * p); hWalls.scale.y = 1 - 0.86 * e; hRoof.position.y = 4 - 3.4 * e; hRoof.rotation.x = 0.55 * e; hRoof.rotation.z = 0.2 * e;
    hRoof.scale.setScalar(1 - 0.35 * e); hRoof.visible = p < 0.92; chim.visible = p < 0.4; barn.scale.y = 1 - 0.8 * e; bRoof.visible = p < 0.7; bRoof.position.y = 2 - 1.6 * e; rubble.visible = p > 0.45; rubble.scale.setScalar(0.2 + 0.8 * Math.min(1, p * 1.2)); }
  function startDust() { const base = house.position; for (let i = 0; i < NP; i++) { dpos[i * 3] = base.x + (Math.random() - 0.5) * 12; dpos[i * 3 + 1] = base.y + Math.random() * 3; dpos[i * 3 + 2] = base.z + (Math.random() - 0.5) * 8;
      dvel[i * 3] = (Math.random() - 0.5) * 2.2; dvel[i * 3 + 1] = 1.2 + Math.random() * 3; dvel[i * 3 + 2] = (Math.random() - 0.5) * 2.2; }
    dust.geometry.attributes.position.needsUpdate = true; dust.visible = true; dustAt = performance.now(); }
  function houseOnFor(k) { return farmhouseShouldShow(EV[k], { index: k, demIdx }); }
  function houseState(demolished, modernOn, houseOn = !modernOn) {
    demoAt = 0; dust.visible = false;
    house.visible = !!houseOn && !modernOn;
    church.visible = !modernOn;
    [hWalls, hRoof, chim, barn, bRoof].forEach(o => { o.visible = true; });
    setDemo(demolished ? 1 : 0);
    if (world.houseLabel) world.houseLabel.visible = house.visible && !on && W.state.labels;
  }


  // ---------- small cast figures for the current stop only (v0.37.0) ----------
  // Figures are visual markers only, not evidence that soldiers were physically present.
  const soldierLayer = new THREE.Group(); soldierLayer.visible = false; scene.add(soldierLayer);
  const soldierMaterials = {
    family: new THREE.MeshStandardMaterial({ color: 0x20844a, roughness: 0.8 }),
    familyDark: new THREE.MeshStandardMaterial({ color: 0x145d34, roughness: 0.85 }),
    red: new THREE.MeshStandardMaterial({ color: 0xa72836, roughness: 0.8 }),
    blue: new THREE.MeshStandardMaterial({ color: 0x233f70, roughness: 0.85 }),
    white: new THREE.MeshStandardMaterial({ color: 0xe8e5dc, roughness: 0.8 }),
    boots: new THREE.MeshStandardMaterial({ color: 0x29241f, roughness: 1 }),
    skin: new THREE.MeshStandardMaterial({ color: 0xd5a17b, roughness: 0.95 })
  };
  const soldierGeometry = {
    boot: new THREE.BoxGeometry(1.25, 0.62, 1.8), leg: new THREE.CylinderGeometry(0.48, 0.58, 2.0, 7),
    torso: new THREE.CylinderGeometry(0.92, 1.18, 2.8, 8), head: new THREE.SphereGeometry(0.78, 10, 8),
    cap: new THREE.CylinderGeometry(0.86, 0.92, 0.42, 8), arm: new THREE.CylinderGeometry(0.34, 0.42, 2.15, 7),
    strap2: new THREE.BoxGeometry(0.1, 0.1, 0.1),
    strap: new THREE.BoxGeometry(2.15, 0.28, 0.12), belt: new THREE.BoxGeometry(2.15, 0.26, 1.75)
  };
  function soldierMesh(group, geometry, material, x, y, z, rx, ry, rz) {
    const m = new THREE.Mesh(geometry, material); m.position.set(x || 0, y || 0, z || 0);
    m.rotation.set(rx || 0, ry || 0, rz || 0); group.add(m); return m;
  }
  function pointForParcel(id, slot, radius) {
    const p = polys.find(v => v.id === id) || polys[0];
    const a = (slot || 0) * 2.399 + (radius ? 0.6 : 0), r = radius ? radius * (slot ? 8 : 3) : 0;
    return [p.c[0] + Math.cos(a) * r, p.c[1] + Math.sin(a) * r];
  }
  function createSoldier(kind, parcelId, slot, holder, plant, anchor, figureScale) {
    const family = kind === 'family', group = new THREE.Group();
    const jacket = family ? soldierMaterials.family : soldierMaterials.red;
    const trousers = family ? soldierMaterials.familyDark : soldierMaterials.blue;
    soldierMesh(group, soldierGeometry.boot, soldierMaterials.boots, -0.5, 0.35, 0.15);
    soldierMesh(group, soldierGeometry.boot, soldierMaterials.boots, 0.5, 0.35, 0.15);
    soldierMesh(group, soldierGeometry.leg, trousers, -0.5, 1.45, 0);
    soldierMesh(group, soldierGeometry.leg, trousers, 0.5, 1.45, 0);
    soldierMesh(group, soldierGeometry.torso, jacket, 0, 3.45, 0);
    soldierMesh(group, soldierGeometry.head, soldierMaterials.skin, 0, 5.35, 0.02);
    soldierMesh(group, soldierGeometry.cap, family ? soldierMaterials.familyDark : soldierMaterials.blue, 0, 6.05, 0);
    soldierMesh(group, soldierGeometry.arm, jacket, -1.15, 3.75, 0, 0, 0, -0.18);
    soldierMesh(group, soldierGeometry.arm, jacket, 1.15, 3.9, 0, 0, 0, 0.38);
    if (!family) {
      soldierMesh(group, soldierGeometry.strap, soldierMaterials.white, -0.05, 3.55, 0.94, 0, 0, -0.55);
      soldierMesh(group, soldierGeometry.belt, soldierMaterials.white, 0, 2.35, 0);
    }
    // v0.37.0: no UK/Welsh flags and no large people. Cast figures are
    // human-scale (about 1.9 m) and appear only for their stop (syncSoldiers).
    group.scale.setScalar(figureScale || 0.30);
    const pos = anchor || pointForParcel(parcelId, slot, family ? 1 : 0);
    group.position.set(pos[0], W.hAt(pos[0], pos[1]) + (plant ? -1.2 : 0), pos[1]); soldierLayer.add(group);
    return { group, kind, parcelId, holder, slot: slot || 0, targetId: parcelId,
      from: null, to: null, moveAt: 0, moveMs: 0, plantAt: 0,
      phase: (slot || 0) * 1.7 + (family ? 0.4 : 1.2) };
  }
  function moveSoldier(actor, x, z, duration) {
    actor.from = actor.group.position.clone(); actor.to = new THREE.Vector3(x, W.hAt(x, z) + 0.35, z);
    actor.moveAt = performance.now(); actor.moveMs = duration || 1800;
  }
  function placeSoldier(actor, x, z) {
    actor.group.position.set(x, W.hAt(x, z) + 0.35, z); actor.from = actor.to = null; actor.moveAt = 0;
  }
  const familyStartIdx = EV.findIndex(e => Array.isArray(e.occupancy && e.occupancy.family));
  const familyExitIdx = demIdx;
  const familyStartIds = familyStartIdx >= 0
    ? EV[familyStartIdx].occupancy.family.filter(id => polys.some(p => p.id === id)) : [];
  const familyActors = [], britishActors = {}, historicalActors = [];
  let historicalActorsBuilt = false;
  function familyOccupancyAt(k) {
    let current = [];
    for (let j = 0; j <= k; j++) if (Array.isArray(EV[j].occupancy && EV[j].occupancy.family)) current = EV[j].occupancy.family.slice();
    return current;
  }
  function familyTargetFor(actor, slot, k) {
    if (familyExitIdx >= 0 && k >= familyExitIdx) return { id: 'off', off: true };
    const occupied = familyOccupancyAt(k).filter(id => polys.some(p => p.id === id));
    const id = occupied.length ? occupied[Math.min(slot, occupied.length - 1)] : 'AM';
    return { id, off: false };
  }
  function offLandPoint(slot) { return [cx - span * 0.78 + (slot - 1) * 8, cz + span * 0.78 + (slot - 1) * 6]; }
  function removeSoldier(actor) { if (actor && actor.group.parent) actor.group.parent.remove(actor.group); }

  function syncSoldiers(k, animate) {
    const stateAt = foldTo(k), historicPlan = planMode, historicInfo = historyInfo;
    if (k < familyStartIdx) {
      while (familyActors.length) removeSoldier(familyActors.pop());
    } else {
      while (familyActors.length < familyStartIds.length) {
        const n = familyActors.length, id = familyStartIds[n];
        familyActors.push(createSoldier('family', id, n, 'Williams family · occupation', false));
      }
      const castTracks = EV[k] ? trackOf(EV[k]).tracks : [];
      familyActors.forEach((actor, n) => {
        actor.group.visible = !historicPlan && castTracks.some(x => x === 'occupancy' || x === 'tenant');
        const target = familyTargetFor(actor, n, k);
        const pt = target.off ? offLandPoint(n) : pointForParcel(target.id, n, 1);
        if (actor.targetId !== target.id) {
          actor.targetId = target.id;
          if (animate) moveSoldier(actor, pt[0], pt[1], target.off ? 3600 : 1900);
          else placeSoldier(actor, pt[0], pt[1]);
        } else if (!animate && !actor.from) placeSoldier(actor, pt[0], pt[1]);
      });
    }
    polys.forEach((p, n) => {
      const h = stateAt[p.id] ? stateAt[p.id].h : 'unknown';
      if (h === 'family' || h === 'unknown') {
        if (britishActors[p.id]) { removeSoldier(britishActors[p.id]); delete britishActors[p.id]; }
        return;
      }
      if (!britishActors[p.id] || britishActors[p.id].holder !== h) {
        if (britishActors[p.id]) removeSoldier(britishActors[p.id]);
        britishActors[p.id] = createSoldier('british', p.id, n, h, animate);
      }
    });
    Object.values(britishActors).forEach(actor => { actor.group.visible = !historicPlan && (EV[k] ? trackOf(EV[k]).tracks : []).some(x => x === 'ownership' || x === 'lordship'); });

    if (historicInfo && !historicalActorsBuilt) {
      histDrawn.forEach((p, n) => {
        const spread = 4.5;
        if (p.familyOccupier) {
          historicalActors.push(createSoldier('family', 'historic-family-' + p.id, n, 'Williams family · occupier c.1841',
            false, [p.c[0] - spread, p.c[1] - spread], 0.30));
        }
        p.ownerSet.forEach((owner, k) => {
          historicalActors.push(createSoldier('british', 'historic-owner-' + p.id, n, owner,
            !!animate, [p.c[0] + spread + k * 2, p.c[1] + spread], 0.30));
        });
      });
      historicalActorsBuilt = true;
    }
    historicalActors.forEach(actor => { actor.group.visible = historicInfo; });
  }
  function updateSoldierActors(now) {
    familyActors.concat(Object.values(britishActors), historicalActors).forEach(actor => {
      if (actor.from && actor.to) {
        const p = Math.min(1, (now - actor.moveAt) / actor.moveMs), e = p * p * (3 - 2 * p);
        actor.group.position.lerpVectors(actor.from, actor.to, e);
        actor.group.position.y += Math.sin(p * Math.PI * 8) * (1 - p) * 0.35;
        if (p >= 1) { actor.from = actor.to = null; actor.moveAt = 0; }
      }
      // gentle idle sway only; figures leave with their stop
    });
  }

  // ---------- modern buildings (OpenStreetMap) are gated by year ----------
  let fadeAt = 0;
  const bmat = () => { const b = world.buildings; return b ? [b.mesh.material, b.keepMesh && b.keepMesh.material].filter(Boolean) : []; };
  function setModern(on, animate) { world.gate = on ? true : false; bmat().forEach(m => { m.transparent = true; m.opacity = on && animate ? 0 : 1; }); fadeAt = on && animate ? performance.now() : 0; W.applyBld(); }

  // ---------- UI ----------
  root.classList.add('tl');
  const firstYear = String(Math.floor(START));
  const bar = el('div'); bar.id = 'tlbar'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Timelapse ' + firstYear + ' to today');
  const svgIcon = paths => '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + paths + '</svg>';
  const playIcon = playing => svgIcon(playing
    ? '<rect x="6" y="4" width="4.5" height="16" rx="1" fill="currentColor"/><rect x="13.5" y="4" width="4.5" height="16" rx="1" fill="currentColor"/>'
    : '<path d="M8 5v14l11-7z" fill="currentColor"/>');
  const seekIcon = forward => svgIcon('<path d="' + (forward ? 'M12 5a7 7 0 1 1-6.3 4' : 'M12 5a7 7 0 1 0 6.3 4') + '" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="' + (forward ? 'M18.8 3.8v5h-5' : 'M5.2 3.8v5h5') + '" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>');
  const play = el('button'); play.id = 'tlplay'; play.type = 'button'; play.innerHTML = playIcon(false); play.setAttribute('aria-pressed', 'false'); play.title = 'Play or pause the tour (space)'; play.setAttribute('aria-label', 'Play or pause the tour');
  const chronology = el('div'); chronology.id = 'tlchronology'; chronology.setAttribute('aria-label', 'Previous, current and next event years');
  const previousYear = el('span', 'tlyear-neighbour', '—'); previousYear.id = 'tlprevyear';
  const year = el('span', null, firstYear); year.id = 'tlyear'; year.setAttribute('aria-live', 'off');
  const nextYear = el('span', 'tlyear-neighbour', '—'); nextYear.id = 'tlnextyear';
  chronology.append(previousYear, year, nextYear);
  const skipBack = el('button', 'tlskip'); skipBack.id = 'tlback'; skipBack.type = 'button'; skipBack.innerHTML = seekIcon(false) + '<span class="tlnf-seek-num">10</span>'; skipBack.title = 'Back 10 seconds'; skipBack.setAttribute('aria-label', 'Back 10 seconds');
  const skipForward = el('button', 'tlskip'); skipForward.id = 'tlfwd'; skipForward.type = 'button'; skipForward.innerHTML = seekIcon(true) + '<span class="tlnf-seek-num">10</span>'; skipForward.title = 'Forward 10 seconds'; skipForward.setAttribute('aria-label', 'Forward 10 seconds');
  let nfTitle = null, nfTime = null, nextStopBtn = null, stopsPanel = null;
  const track = el('div'); track.id = 'tltrack'; track.setAttribute('role', 'slider'); track.setAttribute('aria-label', 'Year'); track.setAttribute('aria-valuemin', START); track.setAttribute('aria-valuemax', Math.floor(END)); track.tabIndex = 0;
  const fill = el('div'); fill.id = 'tlfill'; const head = el('div'); head.id = 'tlhead'; track.append(fill);
  const pct = t => ((t - START) / (END - START) * 100);
  const yearOf = e => e ? (e.id === 'now' ? 'Today' : String(Math.floor(e.t))) : '—';
  function updateYearTriplet() {
    const k = currentEvent;
    const active = k >= 0 ? EV[k] : EV[0];
    year.textContent = active ? yearOf(active) : '—';
    previousYear.textContent = k > 0 ? yearOf(EV[k - 1]) : '—';
    nextYear.textContent = k >= 0 && k < EV.length - 1 ? yearOf(EV[k + 1]) : (k < 0 && EV.length > 1 ? yearOf(EV[1]) : '—');
    skipBack.disabled = false; skipForward.disabled = false;
    if (nextStopBtn) nextStopBtn.disabled = k >= EV.length - 1;
    if (stopsPanel) stopsPanel.querySelectorAll('[data-event-index]').forEach(b => b.classList.toggle('current', Number(b.dataset.eventIndex) === k));
  }
  const ticks = EV.map((e, i) => { const b = el('button', 'tltick' + (e.status === 'dashed' ? ' dashed' : '')); b.type = 'button'; b.style.left = pct(e.t) + '%'; b.title = e.title + ' · ' + trackOf(e).label; b.setAttribute('aria-label', e.title); b.style.setProperty('--track', trackOf(e).colour); b.dataset.track = trackOf(e).primary;
    b.addEventListener('click', ev => { ev.stopPropagation(); seekEvent(i); }); b.addEventListener('pointerdown', ev => ev.stopPropagation()); track.append(b); return b; });
  track.append(head);
  const ends = el('div'); ends.id = 'tlends'; ends.append(el('span', null, firstYear), el('span', null, 'today')); ends.style.top = '-2px'; track.append(ends);
  const speed = el('select'); speed.id = 'tlspd'; speed.setAttribute('aria-label', 'Speed'); [['1', '1×'], ['2', '2×'], ['4', '4×'], ['5', '5×']].forEach(([v, t]) => { const o = el('option', null, t); o.value = v; if (v === '1') o.selected = true; speed.append(o); }); speed.value = '1';
  const speedL = el('label', 'tloption'); speedL.append(el('span', null, 'Speed'), speed);
  const loopL = el('label', 'tloption'); const loop = el('input'); loop.type = 'checkbox'; loop.checked = false; loopL.append(loop, 'Loop');
  const parL = el('label', 'tloption'); const parOn = el('input'); parOn.type = 'checkbox'; parOn.checked = false; // owner: default occupancy overlay 0 on load parL.append(parOn, 'Parcels');
  let narrationOn = true, audioUnlocked = false, currentEvent = -1, voiceSequence = 0, voiceCue = null;
  const currentCue = cue => !!(on && cue && cue === voiceCue && cue.seq === voiceSequence && EV[currentEvent]?.id === cue.id);
  // v0.30.0: device speech synthesis narrates every stop that has no recorded clip, including all English stops.
  const synth = (typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined') ? window.speechSynthesis : null;
  const SYNTH_LANG = { en: 'en-GB', cy: 'cy-GB', es: 'es-ES' };
  let synthUtterance = null, synthActive = false, synthVoices = [];
  function loadSynthVoices() { try { synthVoices = synth ? (synth.getVoices() || []) : []; } catch { synthVoices = []; } }
  if (synth) { loadSynthVoices(); try { synth.addEventListener?.('voiceschanged', () => { loadSynthVoices(); if (playing && audioUnlocked && !synthActive && currentEvent >= 0 && voiceCue?.failed) speakHeadline(EV[currentEvent].id); }); } catch { /* older Safari */ } }
  function pickSynthVoice(lang) {
    const tag = (SYNTH_LANG[lang] || lang || 'en-GB').toLowerCase(), base = tag.split('-')[0];
    const list = synthVoices.length ? synthVoices : (synth ? (synth.getVoices?.() || []) : []);
    const norm = v => String(v.lang || '').toLowerCase().replace('_', '-');
    return list.find(v => norm(v) === tag) || list.find(v => norm(v).startsWith(base + '-')) || list.find(v => norm(v).startsWith(base)) || null;
  }
  function duckScore(onDuck) { try { window.__w3dDuckMusic?.(!!onDuck); } catch { /* score optional */ } }
  function narrationIsLive() { return synthActive || (!voiceAudio.paused && !voiceAudio.ended && !!voiceAudio.src); }
  function cancelSynth() {
    synthActive = false; synthUtterance = null;
    if (!synth) return;
    try { synth.cancel(); } catch { /* no speech on this device */ }
    if (!narrationIsLive()) duckScore(false);
  }
  function speakWithSynth(text, lang, cue) {
    if (!synth || !text) return false;
    cancelSynth();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = SYNTH_LANG[lang] || lang || 'en-GB';
    const v = pickSynthVoice(lang); if (v) { u.voice = v; if (v.lang) u.lang = v.lang; }
    u.rate = 0.97; u.pitch = 1;
    synthUtterance = u; synthActive = true;
    if (cue) { cue.kind = 'synth'; cue.failed = false; }
    voicePending = false;
    const done = () => {
      if (synthUtterance !== u) return;
      synthUtterance = null; synthActive = false;
      showCue(null);
      if (cue && currentCue(cue) && currentEvent >= 0) {
        const elapsed = readStartedAt ? (performance.now() - readStartedAt) / 1000 : readTime(EV[currentEvent]);
        dwell = Math.max(0, readTime(EV[currentEvent]) - elapsed) + POST_GAP;
        hearNowBtn.textContent = 'Hear';
        narrationStatus.textContent = 'Ready';
      }
    };
    cue.synthStartedAt = performance.now(); cue.synthSpoke = false;
    u.addEventListener('start', () => { cue.synthSpoke = true;
      if (cue && !currentCue(cue)) return;
      synthActive = true; voicePending = false;
      duckScore(true);
      hearNowBtn.textContent = 'Playing';
      narrationStatus.textContent = 'Playing narration';
      if (cue) { frameCue(cue); showCue(cue); }
    });
    u.addEventListener('end', () => { duckScore(false); done(); });
    u.addEventListener('error', ev => {
      if (synthUtterance !== u) return;
      synthUtterance = null; synthActive = false; showCue(null); duckScore(false);
      if (!cue || !currentCue(cue)) return;
      cue.failed = true;
      if (playing && currentEvent >= 0) { dwell = Math.max(dwell, readTime(EV[currentEvent])); readStartedAt = performance.now(); readPausedAt = 0; }
      narrationStatus.textContent = ev?.error === 'not-allowed' ? 'Playback blocked · tap Hear to retry' : 'Audio unavailable · you can still read this event';
      hearNowBtn.textContent = 'Retry';
    });
    const start = () => {
      try { synth.speak(u); } catch { synthUtterance = null; synthActive = false; return; }
      if (cue && currentCue(cue)) { frameCue(cue); showCue(cue); }
    };
    // v0.35.1: cancel() then speak() in same tick drops utterance (Chrome); always defer + resume
    setTimeout(() => { try { synth.resume(); } catch {} start(); }, 90);
    return true;
  }
  function resetVoice() {
    const oldUrl = voiceCue?.url;
    voiceCue?.controller?.abort();
    voiceSequence++; voiceCue = null; voicePending = false; showCue(null);
    cancelSynth();
    voiceAudio.pause(); voiceAudio.removeAttribute('src'); voiceAudio.load();
    if (oldUrl) URL.revokeObjectURL(oldUrl);
    duckScore(false);
  }
  function syncCue() {
    const cue = voiceCue;
    if (!currentCue(cue) || cue.failed || voiceAudio.currentSrc !== cue.url || voiceAudio.paused || voiceAudio.ended || voiceAudio.seeking || voiceAudio.readyState < 2) return;
    voicePending = false; frameCue(cue); showCue(cue);
  }
  let readStartedAt = 0, readPausedAt = 0;
  let tourLang = ['cy','es'].includes(Q.get('lang')) ? Q.get('lang') : (['cy','es'].includes(localStorage.getItem('w3d-lang')) ? localStorage.getItem('w3d-lang') : 'en');
  const cyOf = e => (tourLang === 'cy' && CY && CY[e.id]) ? CY[e.id] : null;
  const esOf = e => (tourLang === 'es' && ES && ES[e.id]) ? ES[e.id] : null;
  const voiceAudio = el('audio'); voiceAudio.id = 'tlvoiceaudio'; voiceAudio.preload = 'none'; voiceAudio.crossOrigin = 'anonymous';
  voiceAudio.playsInline = true; voiceAudio.setAttribute('playsinline', ''); voiceAudio.setAttribute('webkit-playsinline', '');
  voiceAudio.addEventListener('error', () => {
    if (!currentCue(voiceCue) || voiceAudio.src !== voiceCue.url) return;
    voiceCue.failed = true; voicePending = false; showCue(null);
    if (playing && currentEvent >= 0) {
      dwell = Math.max(dwell, readTime(EV[currentEvent]));
      readStartedAt = performance.now(); readPausedAt = 0;
    }
    narrationStatus.textContent = 'Audio unavailable · you can still read this event'; hearNowBtn.textContent = 'Retry';
  });
  for (const type of ['playing','seeked']) voiceAudio.addEventListener(type, () => { duckScore(true); syncCue(); });
  for (const type of ['waiting','pause','seeking','emptied','abort']) voiceAudio.addEventListener(type, () => { showCue(null); if (voiceAudio.paused) duckScore(false); });
  voiceAudio.addEventListener('ended', () => {
    duckScore(false);
    if (!voiceAudio.ended || !currentCue(voiceCue)) return;
    voicePending = false; showCue(null);
    if (playing && currentEvent >= 0) {
      const elapsed = readStartedAt ? (performance.now() - readStartedAt) / 1000 : readTime(EV[currentEvent]);
      dwell = Math.max(0, readTime(EV[currentEvent]) - elapsed) + POST_GAP;
    }
  });
  root.append(voiceAudio);

  // ---------- floating illustrated tour guide ----------
  // This is a fictional, uncredited Victorian-style guide illustration, not a portrait
  // of a named Llandough resident or a person identified in the historical record.
  const guideLayer = new THREE.Group(); guideLayer.visible = false;
  guideLayer.name = 'Fictional illustrated tour guide'; scene.add(guideLayer);
  guideLayer.userData.identity = 'Fictional illustrated guide; no historical identity assigned';
  const guide = new THREE.Group(); guideLayer.add(guide);
  const guideTexture=new THREE.Texture(); // guide image not loaded (large person removed)
  const glowCanvas=document.createElement('canvas');glowCanvas.width=256;glowCanvas.height=256;
  const glowContext=glowCanvas.getContext('2d'),glowGradient=glowContext.createRadialGradient(128,128,12,128,128,126);
  glowGradient.addColorStop(0,'rgba(177,218,255,0.28)');glowGradient.addColorStop(0.42,'rgba(126,185,239,0.12)');glowGradient.addColorStop(1,'rgba(80,140,210,0)');
  glowContext.fillStyle=glowGradient;glowContext.fillRect(0,0,256,256);
  const glowTexture=new THREE.CanvasTexture(glowCanvas);glowTexture.colorSpace=THREE.SRGBColorSpace;
  const guideGlow=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTexture,transparent:true,depthTest:false,depthWrite:false,opacity:0.2}));
  guideGlow.scale.set(4.9,4.9,1);guideGlow.renderOrder=9999;guide.add(guideGlow);
  const guideImage=new THREE.Sprite(new THREE.SpriteMaterial({map:guideTexture,transparent:true,depthTest:false,depthWrite:false,opacity:0.88}));
  guideImage.scale.set(2.72,4.76,1);guideImage.position.y=-0.02;guideImage.renderOrder=10000;guide.add(guideImage);

  // No animated mouth (owner 20 Dec 2026): the horseman turns his head slightly
  // left, right and down from time to time instead. The guide is one sprite, so the
  // turn is a subtle whole-figure sway/tilt centred on the head and shoulders.
  let guideHeadTurn = 0;

  let guidePhone = matchMedia('(max-width: 700px)').matches;
  const guideOffset = new THREE.Vector3();
  addEventListener('resize', () => { guidePhone = matchMedia('(max-width: 700px)').matches; });

  let voiceContext = null, voiceAnalyser = null, voiceSource = null, voiceSamples = null;
  let voiceMeterUnavailable = false, guideLevel = 0;
  function enableVoiceMeter() {
    if (voiceMeterUnavailable) return false;
    if (!voiceContext) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) { voiceMeterUnavailable = true; return false; }
      try {
        voiceContext = new AudioCtx();
        voiceAnalyser = voiceContext.createAnalyser(); voiceAnalyser.fftSize = 256;
        voiceAnalyser.smoothingTimeConstant = 0.42;
        voiceSource = voiceContext.createMediaElementSource(voiceAudio);
        voiceSource.connect(voiceAnalyser); voiceAnalyser.connect(voiceContext.destination);
        voiceSamples = new Uint8Array(voiceAnalyser.fftSize);
      } catch (err) {
        voiceMeterUnavailable = true; console.warn('Ghost guide audio analyser unavailable:', err); return false;
      }
    }
    if (voiceContext.state === 'suspended') voiceContext.resume().catch(err => console.warn('Ghost guide audio context:', err));
    return !!voiceAnalyser;
  }
  function updateGuide(now) { guideLayer.visible = false; return; // v0.37.0: large guide figure removed from the model
    // v0.30.0: the horseman is part of the player chrome: he hides with the controller bar
    // after idle and returns the moment the visitor touches the screen again.
    const barEl = document.getElementById('tlbar');
    const controlsHidden = !barEl || barEl.classList.contains('tl-idle') || document.body.classList.contains('w3d-interactive');
    guideLayer.visible = on && !controlsHidden;
    if (controlsHidden) return;
    // Keep the guide just beyond the camera near plane, scaling with the view so it remains
    // visible both in the close farmhouse view and in the high, whole-estate overview.
    const distance = Math.max(23, camera.near + 15);
    const halfHeight = distance * Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
    const halfWidth = halfHeight * camera.aspect;
    guideOffset.set(halfWidth * (guidePhone ? 0.58 : 0.44), -halfHeight * (guidePhone ? 0.10 : 0.20), -distance);
    guide.scale.setScalar(halfHeight * (guidePhone ? 0.19 : 0.235));
    camera.updateMatrixWorld(true);
    guideLayer.position.copy(guideOffset).applyMatrix4(camera.matrixWorld);
    guideLayer.quaternion.copy(camera.quaternion);
    const speaking = (!voiceAudio.paused && !voiceAudio.ended) || synthActive;
    let amplitude = 0;
    if (speaking && voiceAnalyser && voiceContext && voiceContext.state === 'running') {
      voiceAnalyser.getByteTimeDomainData(voiceSamples);
      let sum = 0;
      for (let i = 0; i < voiceSamples.length; i++) { const v = (voiceSamples[i] - 128) / 128; sum += v * v; }
      const rms = Math.sqrt(sum / voiceSamples.length);
      amplitude = Math.max(0, Math.min(1, (rms - 0.012) * 12));
    } else if (speaking) {
      // Graceful fallback for browsers without Web Audio or device speech synthesis: use the real clock.
      amplitude = 0.16 + 0.16 * Math.abs(Math.sin((synthActive ? now : voiceAudio.currentTime * 1000) * 0.014));
    }
    const envelope = amplitude > guideLevel ? 0.82 : 0.48;
    guideLevel += (amplitude - guideLevel) * envelope;
    // Occasional slight head turns: a slow left/right sway with a rarer downward dip.
    const sway = Math.sin(now * 0.00042) * 0.6 + Math.sin(now * 0.00017 + 1.3) * 0.4;
    const dip = Math.pow(Math.max(0, Math.sin(now * 0.00029 + 2.1)), 8);
    if (reducedMotion) { guideLevel = 0; return; }
    guideHeadTurn = sway;
    guide.position.x = sway * 0.075;
    guide.position.y = Math.sin(now * 0.0011) * 0.045 - dip * 0.07;
    guide.rotation.z = sway * 0.028 - dip * 0.012;
    guideImage.material.rotation = sway * 0.02;
    guideImage.position.x = sway * 0.045;
    guideImage.material.opacity = speaking ? 0.98 : 0.92 + Math.sin(now * 0.0014) * 0.02;
    guideGlow.material.opacity = speaking ? 0.28 + guideLevel * 0.12 : 0.15 + Math.sin(now * 0.0012) * 0.025;
  }

  const narrationStatus = el('small', 'tlnarrationstatus', 'Narration');
  const hearNowBtn = el('button', 'tlvoicebtn', 'Hear');
  hearNowBtn.id = 'tlvoice'; hearNowBtn.type = 'button'; hearNowBtn.title = 'Enable narration and play the current event';
  voiceAudio.addEventListener('ended', () => { if (currentCue(voiceCue)) { hearNowBtn.textContent = 'Hear'; narrationStatus.textContent = 'Ready'; } });
  voiceAudio.addEventListener('playing', () => { if (currentCue(voiceCue) && !voiceAudio.paused) { hearNowBtn.textContent = 'Playing'; narrationStatus.textContent = 'Playing narration'; } });
  const narrationBtn = el('button', 'tloptionbtn', 'Auto narration: On'); narrationBtn.type = 'button';
  narrationBtn.title = 'Turn automatic narration on or off';
  const exit = el('button', 'tloptionbtn', 'Exit'); exit.type = 'button'; exit.title = 'Leave the timelapse and return to the normal world';
  const more = el('details'); more.id = 'tlmore'; more.append(el('summary', null, 'Options'));
  const moreBody = el('div'); moreBody.className = 'tlmorebody';
  const followLabel = el('label','tloption'); const follow = el('input'); follow.type = 'checkbox'; follow.checked = followCamera;
  followLabel.append(follow, 'Camera follows narration'); follow.onchange = () => { followCamera = follow.checked; W.cancelFlight?.(); if (followCamera) { if (currentCue(voiceCue) && !voiceAudio.paused && !voiceAudio.ended) {voiceCue.framed=false; syncCue();} else W.flyTo('tl_overview'); } };
  moreBody.append(speedL, loopL, parL, narrationBtn, followLabel); more.append(moreBody);
  // ---------- Netflix-layout overlay (owner reference 20 Dec 2026) ----------
  bar.classList.add('tlnf');
  const volumeWrap = el('label', 'tlnf-volume');
  const volumeIcon = el('span'); const speakerIcon = muted => svgIcon('<path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/>' + (muted ? '<path d="M16 9l6 6M22 9l-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' : '<path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>')); volumeIcon.innerHTML = speakerIcon(false); volumeIcon.setAttribute('aria-hidden', 'true');
  const volume = el('input'); volume.type = 'range'; volume.min = '0'; volume.max = '1'; volume.step = '0.01'; volume.value = '1';
  volume.setAttribute('aria-label', 'Volume');
  volume.addEventListener('input', () => { voiceAudio.volume = Number(volume.value); voiceAudio.muted = Number(volume.value) === 0; volumeIcon.innerHTML = speakerIcon(voiceAudio.muted); });
  volumeWrap.append(volumeIcon, volume);
  nfTitle = el('div', 'tlnf-title', 'Wales in 3D'); nfTitle.id = 'tlnftitle';
  const closeBtn = el('button', 'tlnf-close', '×'); closeBtn.type = 'button';
  closeBtn.title = 'Close tour'; closeBtn.setAttribute('aria-label', 'Close tour');
  closeBtn.addEventListener('click', () => setMode(false));
  const nfCentre = el('div', 'tlnf-centre');
  nfCentre.append(skipBack, play, skipForward);
  const nfBottom = el('div', 'tlnf-bottom');
  const nfScrub = el('div', 'tlnf-scrub');
  nfTime = el('span', 'tlnf-time', '—'); nfTime.id = 'tlnftime'; nfTime.setAttribute('aria-label', 'Time remaining');
  nfScrub.append(track, nfTime);
  const nfActions = el('div', 'tlnf-actions');
  const mkAction = (icon, label) => { const b = el('button', 'tlnf-action'); b.type = 'button'; const i = el('span', 'tlnf-action-icon'); i.innerHTML = icon; b.append(i, el('span', null, label)); return b; };
  const stopsBtn = mkAction(svgIcon('<rect x="4" y="4" width="7" height="7" fill="currentColor"/><rect x="13" y="4" width="7" height="7" fill="currentColor"/><rect x="4" y="13" width="7" height="7" fill="currentColor"/><rect x="13" y="13" width="7" height="7" fill="currentColor"/>'), 'Events');
  const audioBtn = mkAction(svgIcon('<rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M7 12h4M13 12h4M7 15.5h7" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'), 'Audio & Subtitles');
  const shareBtn = mkAction(svgIcon('<path d="M12 16V4m0 0L7 9m5-5 5 5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 13v7h14v-7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>'), 'Share');
  nextStopBtn = mkAction(svgIcon('<path d="M6 5v14l9-7z" fill="currentColor"/><rect x="16" y="5" width="3" height="14" fill="currentColor"/>'), 'Next Event');
  const prevStopBtn = mkAction(svgIcon('<rect x="5" y="5" width="3" height="14" fill="currentColor"/><path d="M18 5v14l-9-7z" fill="currentColor"/>'), 'Prev Event'); prevStopBtn.setAttribute('aria-label','Previous Event'); prevStopBtn.lastChild.textContent='Prev'; nfActions.append(prevStopBtn, nextStopBtn); /* owner 28 Dec: no Events/Audio/Share panels */
  const fsBtn = el('button','tlnf-icon','⛶'); fsBtn.type='button'; fsBtn.title='Fullscreen'; fsBtn.setAttribute('aria-label','Fullscreen');
  fsBtn.addEventListener('click',()=>{ const r=document.getElementById('w3d'); if(document.fullscreenElement) document.exitFullscreen(); else if(r.requestFullscreen) r.requestFullscreen(); });
  audioBtn.setAttribute('aria-label', 'Audio & Subtitles'); audioBtn.lastChild.textContent = 'Audio';
  nextStopBtn.setAttribute('aria-label', 'Next Event'); nextStopBtn.title = 'Next event (right arrow)'; prevStopBtn.title = 'Previous event (left arrow)'; nextStopBtn.lastChild.textContent = 'Next';
  /* settings gear scrapped (owner 28 Dec: no text modals) */
  const modeWrap=el('label','w3d-mode-toggle'); modeWrap.innerHTML='<span>Playback</span><input type="checkbox" id="w3dmode" aria-label="Interactive mode"><span class="w3d-mode-track"><span class="w3d-mode-thumb"></span></span><span>Interactive</span>';
  let wasPlayingBeforeExplore = false;
  function pauseTourForExplore() {
    // Owner 28 Dec: toggling to Interactive stops playback — same outcome,
    // less fuss. Returning to Playback resumes where it stopped.
    wasPlayingBeforeExplore = playing;
    if (playing) setPlaying(false);
  }
  function setExploreMode(interactive) {
    const input = modeWrap.querySelector('input');
    if (input && input.checked !== interactive) input.checked = interactive;
    document.body.classList.toggle('w3d-interactive', interactive);
    bar.classList.toggle('tl-interactive', interactive);
    if (interactive) {
      pauseTourForExplore();
      window.__w3dNarrationChrome?.flashYear?.(year.textContent?.trim());
      if (window.__w3dStreet?.active) { /* street view stays inside interactive */ }
    } else {
      if (window.__w3dStreet?.active) window.__w3dStreet.exit();
      if (wasPlayingBeforeExplore) { wasPlayingBeforeExplore = false; setPlaying(true); }
    }
    window.__w3dMode = interactive ? (window.__w3dStreet?.active ? 'street' : 'interactive') : 'guided';
  }
  modeWrap.querySelector('input').addEventListener('change', e => setExploreMode(e.target.checked));
  window.__w3dSetMode = mode => {
    if (mode === 'guided') { window.__w3dStreet?.exit?.(); setExploreMode(false); return; }
    if (mode === 'interactive') { window.__w3dStreet?.exit?.(); setExploreMode(true); return; }
    if (mode === 'street') { setExploreMode(true); window.__w3dStreet?.enter?.(); window.__w3dMode = 'street'; }
  };
  // Playback pinch-zoom lock (owner 27 Dec): pinch / ctrl-wheel in playback
  // must not zoom page or camera. Offer to switch to Interactive instead.
  if (controls) controls.enableZoom = false; // playback on load
  const pinchDlg = document.createElement('dialog'); pinchDlg.id = 'w3dpinchdlg';
  pinchDlg.setAttribute('aria-label', 'Switch to interactive mode?');
  pinchDlg.innerHTML = '<p>It looks like you want to interact. Switch modes?</p><div><button type="button" id="w3dpinchyes">Yes</button><button type="button" id="w3dpinchno">No</button></div>';
  const pinchStyle = document.createElement('style');
  pinchStyle.textContent = '#w3dpinchdlg{border:1px solid #7d90ad;border-radius:16px;background:rgba(10,16,26,.97);color:#fff;padding:22px;max-width:min(340px,calc(100vw - 40px));text-align:center;font:600 17px system-ui,sans-serif;box-shadow:0 18px 50px rgba(0,0,0,.6)}#w3dpinchdlg::backdrop{background:rgba(0,0,0,.45)}#w3dpinchdlg p{margin:0 0 18px;line-height:1.35}#w3dpinchdlg div{display:flex;gap:12px;justify-content:center}#w3dpinchdlg button{min-width:104px;min-height:52px;border-radius:12px;border:1px solid #7d90ad;font:800 16px system-ui,sans-serif;cursor:pointer}#w3dpinchyes{background:#ffe9a8;color:#101722}#w3dpinchno{background:#e8eef7;color:#101722}';
  document.head.append(pinchStyle); root.append(pinchDlg);
  let pinchSuppressUntil = 0;
  const inPlayback = () => !document.body.classList.contains('w3d-interactive');
  function offerInteract(e) {
    if (!inPlayback()) return;
    if (e) { e.preventDefault(); e.stopPropagation(); }
    // Owner 28 Dec: no text modal. A pinch in playback simply switches to
    // Interactive — that is what the gesture is asking for.
    if (controls) controls.enableZoom = true;
    setExploreMode(true);
  }
  pinchDlg.querySelector('#w3dpinchyes').addEventListener('click', () => { pinchDlg.close(); if (controls) controls.enableZoom = true; setExploreMode(true); });
  pinchDlg.querySelector('#w3dpinchno').addEventListener('click', () => { pinchDlg.close(); pinchSuppressUntil = performance.now() + 2500; if (controls) controls.enableZoom = false; });
  pinchDlg.addEventListener('cancel', () => { pinchSuppressUntil = performance.now() + 2500; });
  const onPinchTouch = e => { if (e.touches && e.touches.length >= 2 && root.contains(e.target)) offerInteract(e); };
  document.addEventListener('touchstart', onPinchTouch, { passive: false, capture: true });
  document.addEventListener('touchmove', onPinchTouch, { passive: false, capture: true });
  document.addEventListener('gesturestart', e => { if (root.contains(e.target)) offerInteract(e); }, { passive: false, capture: true });
  document.addEventListener('wheel', e => { if (e.ctrlKey && root.contains(e.target)) offerInteract(e); }, { passive: false, capture: true });
  new MutationObserver(() => { if (controls) controls.enableZoom = !inPlayback(); }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  window.__w3dPinchLock = { dialog: pinchDlg, offer: offerInteract, get locked() { return inPlayback() && controls?.enableZoom === false; } };
  const cc = el('button','tl-cc'); cc.type = 'button'; cc.id = 'tlcc';
  cc.setAttribute('aria-label', 'Subtitles'); cc.setAttribute('aria-controls', 'tlsubtitle');
  const ccMark = el('span', null, 'CC'); ccMark.setAttribute('aria-hidden', 'true'); cc.append(ccMark);
  let subtitlesEnabled = true;
  try { subtitlesEnabled = localStorage.getItem('w3d-subtitles') !== 'off'; } catch { /* optional storage */ }
  function syncSubtitle() {
    cc.setAttribute('aria-pressed', String(subtitlesEnabled));
    cc.title = subtitlesEnabled ? 'Turn subtitles off' : 'Turn subtitles on';
    banner.hidden = !subtitlesEnabled || !on || currentEvent < 0;
  }
  cc.addEventListener('click', () => {
    subtitlesEnabled = !subtitlesEnabled;
    try { localStorage.setItem('w3d-subtitles', subtitlesEnabled ? 'on' : 'off'); } catch { /* in-memory setting still works */ }
    syncSubtitle();
  });
  modeWrap.classList.add('w3d-floating-mode'); modeWrap.hidden = true; root.append(modeWrap);
  const dock = el('div','tl-floating-dock'); dock.setAttribute('role','group'); dock.setAttribute('aria-label','Tour player controls');
  const transportRow = el('div','tl-floating-transport');
  const transportAux = el('div','tl-floating-aux'); transportAux.append(cc, closeBtn);
  transportRow.append(fsBtn, nfCentre, transportAux);
  dock.append(nfTitle, nfScrub, transportRow, nfActions); nfBottom.classList.add('tl-floating-bottom'); nfBottom.append(dock);
  new ResizeObserver(() => bar.style.setProperty('--tour-dock-height', `${nfBottom.offsetHeight}px`)).observe(nfBottom);
  stopsPanel = el('div', 'tlnf-stops'); stopsPanel.hidden = true;
  stopsPanel.setAttribute('role', 'dialog'); stopsPanel.setAttribute('aria-label', 'Tour events');
  stopsPanel.append(el('h2', null, 'Events · ' + EV.length + ' stops'));
  stopsBtn.setAttribute('aria-label', 'Events, ' + EV.length + ' stops');
  const indexButton = i => { const e=EV[i], b=el('button','tlnf-stop',displayDate(e)+' · '+displayTitle(e)); b.type='button'; b.dataset.eventIndex=String(i); b.dataset.track=trackOf(e).primary; b.style.borderLeft='5px solid '+trackOf(e).colour; b.onclick=()=>{ stopsPanel.hidden=true; seekEvent(i); stopsBtn.focus(); }; return b; };
  const tracks = el('details','tlstorytracks'); tracks.append(el('summary',null,'Story tracks'));
  const lanes = {manorial:'Manorial title',cydwinLeasehold:'Cydwin leasehold',occupationAndTenancy:'Family occupation and tenancy',documentedFreeholdAndRegistry:'Freehold and title records',separateProceedings:'Possession and court proceedings',separateCommonAndGreen:'Common and village green',corporateChanges:'Corporate changes'};
  for (const [key,name] of Object.entries(lanes)) {
    const list=el('details'); list.append(el('summary',null,name));
    for (const id of (SCRIPT?.chains?.[key] || [])) { const i=EV.findIndex(e=>e.id===id); if(i>=0) list.append(indexButton(i)); }
    tracks.append(list);
  }
  if (SCRIPT?.chains) stopsPanel.append(tracks);
  EV.forEach((_,i)=>stopsPanel.append(indexButton(i)));
  const toggleStops = () => { audioPanel.hidden = true; stopsPanel.hidden = !stopsPanel.hidden; if(stopsPanel.hidden) stopsBtn.focus(); else stopsBtn.focus(); };
  stopsBtn.addEventListener('click', toggleStops);
  const audioPanel = el('div', 'tlnf-stops'); audioPanel.hidden = true;
  audioPanel.setAttribute('role', 'dialog'); audioPanel.setAttribute('aria-label', 'Audio and subtitles');
  audioPanel.append(el('h2', null, 'Audio & Subtitles'));
  const langBtns = {};
  [['en', 'English'], ['cy', 'Cymraeg'], ['es', 'Español']].forEach(([code, label]) => {
    const b = el('button', 'tlnf-stop', label); b.type = 'button'; b.dataset.lang = code;
    b.addEventListener('click', () => {
      tourLang = code; localStorage.setItem('w3d-lang', code);
      Object.values(langBtns).forEach(x => x.setAttribute('aria-pressed', String(x.dataset.lang === code)));
      audioPanel.hidden = true;
      audioBtn.focus();
      if (currentEvent >= 0) updateBanner(currentEvent);
      audioUnlocked = true; narrationOn = true;
      if (playing) speakHeadline(currentHeadlineId(), true);
      else { resetVoice(); hearNowBtn.textContent = 'Hear'; narrationStatus.textContent = code === 'en' ? 'English captions' : 'Tap Hear or press Play'; }
    });
    langBtns[code] = b; audioPanel.append(b);
  });
  Object.values(langBtns).forEach(x => x.setAttribute('aria-pressed', String(x.dataset.lang === tourLang)));
  const openAudioSettings = () => { audioPanel.hidden = !audioPanel.hidden; stopsPanel.hidden = true; if (!audioPanel.hidden) langBtns[tourLang].focus(); };
  audioPanel.append(el('p', null, 'Use CC to show or hide event subtitles. Choose Cymraeg or Español for available recorded audio.'), volumeWrap, hearNowBtn, narrationStatus, followLabel, speedL, loopL, narrationBtn);
  audioBtn.addEventListener('click', openAudioSettings);
  shareBtn.addEventListener('click', async () => {
    const shareData = { title: document.title, text: nfTitle.textContent + (currentEvent >= 0 ? ' (stop ' + (currentEvent + 1) + ' of ' + EV.length + ')' : ''), url: location.href };
    try {
      if (navigator.share) await navigator.share(shareData);
      else { await navigator.clipboard.writeText(location.href); shareBtn.lastChild.textContent = 'Copied'; setTimeout(() => { shareBtn.lastChild.textContent = 'Share'; }, 1800); }
    } catch (err) { /* visitor cancelled the share sheet */ }
  });
  nextStopBtn.addEventListener('click', () => seekEvent(Math.min(EV.length - 1, currentEvent + 1)));
  prevStopBtn.addEventListener('click', () => seekEvent(Math.max(0, currentEvent - 1)));
  bar.append(nfBottom, stopsPanel, audioPanel, chronology); root.append(bar);
  const tlSettingsHost = document.getElementById('w3dtlsettings');
  if (tlSettingsHost) { more.open = true; tlSettingsHost.append(more); } else { bar.append(more); }
  const legend = el('details'); legend.id = 'tllegend'; const legendTitle = el('summary', null, 'Subtitle track key & land');
  const legendBody = el('div'); legendBody.className = 'tllegendbody'; legend.append(legendTitle, legendBody); moreBody.append(legend);
  legend.open = true; more.open = !!tlSettingsHost;
  const creditDetails = $('#w3dcred'); if (creditDetails) creditDetails.open = false;
  const banner = el('div', 'tl-subtitle'); banner.id = 'tlsubtitle'; banner.hidden = true;
  banner.setAttribute('aria-live', 'polite'); banner.setAttribute('aria-atomic', 'true');
  const subtitleDate = el('span','tl-subtitle-date');
  const subtitleSummary = el('span','tl-subtitle-summary');
  const subtitleTracks = el('span','tl-subtitle-tracks'); subtitleTracks.setAttribute('aria-hidden','true');
  subtitleDate.hidden = true; banner.append(subtitleTracks, subtitleDate, subtitleSummary); nfBottom.prepend(banner);

  function updateLegend() {
    legendBody.replaceChildren();
    legendBody.append(el('b', null, 'Subtitle colour = track'));
    Object.values(TRACKS).forEach(tr => { const d = el('div'); const sw = el('i','d'); sw.style.background = tr.colour; d.append(sw, tr.label); legendBody.append(d); });
    legendBody.append(el('small', null, 'The subtitle border and year take the primary track colour. Dots before the year show every track that stop touches, so a multi-track stop keeps its primary colour and still shows the others. Grey is other / multiple with no single primary track.'));
    if (planMode) {
      legendBody.append(el('b', null, historyInfo ? 'c.1841 · occupation and landowner join' : '1824 · Stewart estate-plan outlines'));
      if (historyInfo) {
        const rows = [
          ['#21864e', 'Williams occupier recorded across this mapped group'],
          ['#c58a2d', 'Bute Estate · apportionment landowner column'],
          ['#8658aa', 'Evans / glebe · apportionment landowner column'],
          ['#778493', 'Other / mixed occupiers or ownership not uniquely joined']
        ];
        rows.forEach(([colour,label]) => { const d=el('div'); const sw=el('i','d'); sw.style.background=colour; d.append(sw,label); legendBody.append(d); });
        legendBody.append(el('small', null, histDrawn.length + ' outlines drawn from ' + histParcels.length + ' plan references; ' + (histParcels.length - histDrawn.length) + ' are unread or not placed. Labels identify plan references, not always one-to-one tithe plots. Dashed boundaries indicate unread, mixed or composite joins. Apportionment “owner” is not proof of registered freehold. Green figures mark Williams occupation; the outline colours above mark the recorded landowner / estate interest. There are no flags or standards.'));
      } else {
        const d=el('div'),sw=el('i','d'); sw.style.background=TL.holders.unknown.col; d.append(sw,'Historical estate-plan outlines · owner and occupier state not yet applied'); legendBody.append(d);
        legendBody.append(el('small',null,'The estate-plan reconstruction identifies ' + histParcels.length + ' references, of which ' + histDrawn.length + ' have drawable outlines. The remaining entries are unread or not placed; they stay listed rather than being given invented boundaries.'));
      }
    } else if (!split) {
      legendBody.append(el('b', null, 'Earlier landscape · extent unresolved'));
      const d = el('div'); const i = el('i', 'd'); i.style.background = rgba(TL.holders.unknown.col, 0.28); d.append(i, 'Historic farm extent not mapped; lordship and freehold records are separate'); legendBody.append(d);
    } else {
      legendBody.append(el('b', null, 'Mapped parties and interests'));
      polys.forEach(p => { const c = cur[p.id], H = TL.holders[c.h], d = el('div'); const i = el('i', c.s === 'dashed' ? 'd' : ''); i.style.background = rgba(H.col, 0.8); i.style.borderColor = dark(H.col);
        d.append(i, TL.parcels[p.id] + ' · ' + H.short + (curNote[p.id] ? ' (' + curNote[p.id] + ')' : '')); legendBody.append(d); });
    }
    legendBody.append(el('small', null, 'Colours show parties or interests identified in dated sources; they are not blanket findings of freehold title. Small cast figures appear only while the narrator is talking about their stop, then leave. There are no UK or Welsh flags. Court orders, tenancy offers and village-green registration do not themselves convey freehold. All figures are symbolic.'));
  }
  // v0.33.0: no detail modal on click; a stop shows marker year + one line only.
  const READ_WPS = 3, READ_SETTLE = 3, POST_GAP = 3;
  function readTime(e) {
    const words = (displayTitle(e) + ' ' + summaryOf(e)).trim().split(/\s+/).filter(Boolean).length;
    return READ_SETTLE + words / READ_WPS;
  }
  function dwellFor(e) { return Math.max(readTime(e), (e.dwell || (6.5 + String(e.text || '').length / 110)) / Number(speed.value)); }
  let voicePending = false;

  // v0.71.5 Interactive close-look: camera to the current stop's subject,
  // parcel illuminated, direct catalogue record link, anomaly marker and
  // chain-of-custody line where held.
  const closeLook = el('section','w3d-closelook'); closeLook.id='w3dcloselook'; closeLook.hidden=true;
  closeLook.setAttribute('aria-label','Close look at current stop');
  const clStyle=document.createElement('style');
  clStyle.textContent='#w3dcloselook{position:absolute;left:12px;bottom:96px;z-index:40;max-width:min(420px,calc(100vw - 24px));background:rgba(8,14,24,.92);color:#fff;border:1px solid rgba(255,255,255,.35);border-radius:14px;padding:12px 14px;font:500 14px/1.45 system-ui,sans-serif;box-shadow:0 10px 34px rgba(0,0,0,.5)}#w3dcloselook h3{margin:0 0 4px;font-size:16px}#w3dcloselook p{margin:4px 0}#w3dcloselook a{color:#9fd8ff;font-weight:700}.w3d-anomaly{display:inline-block;background:#7a1f1f;color:#ffd7d7;border:1px solid #ff8a8a;border-radius:999px;padding:2px 10px;font-weight:800}';
  document.head.append(clStyle); root.append(closeLook);
  function renderCloseLook() {
    const interactive = document.body.classList.contains('w3d-interactive');
    const e = currentEvent >= 0 ? EV[currentEvent] : null;
    closeLook.hidden = !(interactive && e);
    if (!interactive || !e) return;
    const ids = parcelIdsFor(e);
    if (ids.length) { showCue({parcels: ids}); const pts = polys.filter(x=>ids.includes(x.id)).flatMap(x=>x.rings[0]);
      const xs=pts.map(q=>q[0]), zs=pts.map(q=>q[1]);
      W.views.tl_closelook=[(Math.min(...xs)+Math.max(...xs))/2,(Math.min(...zs)+Math.max(...zs))/2,Math.max(120,Math.max(Math.max(...xs)-Math.min(...xs),Math.max(...zs)-Math.min(...zs))*1.5),58,20];
    } else { W.views.tl_closelook=[ah[0],ah[1],150,42,140]; }
    W.flyTo('tl_closelook');
    const links=(e.catalogue_links||[]).map((u,i)=>'<a href="'+u+'">Catalogue record '+(e.catalogue_ids?.[i]||'')+'</a>').join(' · ');
    const custody = CUSTODY[e.id] || (e.catalogue_ids?.length ? 'Chain of custody: held as catalogue record '+e.catalogue_ids.join(', ') : 'Chain of custody: no custody line held for this stop yet');
    closeLook.innerHTML='<h3>Close look · '+displayDate(e)+' · stop '+(currentEvent+1)+' of '+EV.length+'</h3>'
      +'<p>'+stripInitialYear(oneLine(e))+'</p>'
      +(ANOMALY[e.id] ? '<p><span class="w3d-anomaly">⚠ '+ANOMALY[e.id]+' (suspected, not alleged)</span></p>' : '')
      +'<p>'+custody+'</p>'
      +(links ? '<p>'+links+'</p>' : '<p>No direct catalogue record link held for this stop yet.</p>');
  }
  window.__w3dCloseLook = renderCloseLook;
  new MutationObserver(()=>renderCloseLook()).observe(document.body,{attributes:true,attributeFilter:['class']});

  function updateBanner(i) {
    const e = Number.isInteger(i) && i >= 0 ? EV[i] : null;
    if (e) {
      const date = displayDate(e);
      const localizedTitle = cyOf(e)?.title_cy || esOf(e)?.title_es;
      const subtitle = { text: stripInitialYear(oneLine(e)), lang: 'en' };
      subtitleDate.textContent = ''; // year shown big top-left, not in the subtitle
      subtitleSummary.textContent = subtitle.text;
      const tr = trackOf(e);
      banner.dataset.track = tr.primary;
      banner.dataset.tracks = tr.tracks.join(' ');
      banner.style.borderLeft = '6px solid ' + tr.colour;
      banner.style.boxShadow = 'inset 0 0 0 1px ' + tr.colour + '66, 0 4px 18px rgba(0,0,0,.35)';
      subtitleDate.style.color = tr.colour;
      subtitleTracks.replaceChildren(...tr.tracks.map(x => { const d = el('i','tl-track-dot'); d.style.background = TRACKS[x].colour; d.title = TRACKS[x].label; return d; }));
      banner.setAttribute('aria-label', 'Stop ' + (i + 1) + ' of ' + EV.length + '. ' + tr.label + (tr.tracks.length > 1 ? ' (also ' + tr.tracks.filter(x => x !== tr.primary).map(x => TRACKS[x].label).join(', ') + ')' : '') + ': ' + date + ' · ' + subtitle.text);
      subtitleSummary.lang = subtitle.lang;
      if (nfTitle) nfTitle.textContent = date + ' · ' + displayTitle(e);
    }
    syncSubtitle();
    if (document.body.classList.contains('w3d-interactive')) renderCloseLook();
  }

  function speakHeadline(eventId, force = false) {
    if ((!narrationOn && !force) || !eventId) return;
    const event = EV.find(item => item.id === eventId);
    if (!event) return;
    const row = episode(event);
    resetVoice();
    const lang = tourLang, clip = null; // v0.33.0: recorded clips carry more than the one-liner; device voice reads year + one line only
    const body = stripInitialYear(oneLine(event));
    const speech = body; // no initial year number in narration; year is on screen
    if (!clip && !speech) {
      narrationStatus.textContent = 'Written record · no narration for this event';
      hearNowBtn.textContent = 'Hear';
      return;
    }
    const requestSequence = voiceSequence;
    const cue = voiceCue = {id:eventId, seq:requestSequence, url:null, parcels:parcelIdsFor(event), framed:false, controller:new AbortController(), kind:'synth', text:speech};
    if (lang === 'en' && !clip) {
      // No English recordings: speak every stop with the device voice.
      if (speakWithSynth(speech, lang, cue)) {
        narrationStatus.textContent = 'Playing narration…'; hearNowBtn.textContent = 'Playing';
      } else {
        narrationStatus.textContent = 'Narration unavailable on this device · you can still read this event';
        hearNowBtn.textContent = 'Hear';
      }
      return;
    }
    enableVoiceMeter();
    narrationStatus.textContent = 'Loading narration…'; hearNowBtn.textContent = 'Loading';
    voicePending = true;
    const timer = setTimeout(() => cue.controller.abort(), 8000);
    getTourRecording(clip?.url || new URL('audio/' + lang + '-b64/' + eventId + '.b64?v=0.26.0', import.meta.url).href,{signal:cue.controller.signal,sha256:clip?.hash})
      .then(b64 => {
        if (!currentCue(cue)) return;
        const bin = atob(b64.replace(/\s+/g, ''));
        const bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
        cue.url = URL.createObjectURL(new Blob([bytes], {type:'audio/mpeg'}));
        cue.kind = 'audio';
        voiceAudio.src = cue.url;
        return voiceAudio.play();
      })
      .catch(err => {
        if (!currentCue(cue) || cue.failed) return;
        voicePending = false; showCue(null);
        // A missing recording (for example on a newer stop) falls back to the device voice.
        if (speech && speakWithSynth(speech, lang, cue)) {
          narrationStatus.textContent = 'Playing narration…'; hearNowBtn.textContent = 'Playing';
          return;
        }
        cue.failed = true; cue.kind = 'failed';
        narrationStatus.textContent = err?.name === 'NotAllowedError' ? 'Playback blocked · tap Hear to retry' : 'Audio unavailable · you can still read this event';
        hearNowBtn.textContent = 'Retry';
      }).finally(() => clearTimeout(timer));
  }
  function narrateHeadline(eventId) {
    if (!playing || !audioUnlocked) {
      narrationStatus.textContent = 'Tap Hear or press Play';
      hearNowBtn.textContent = 'Hear';
      return;
    }
    speakHeadline(eventId);
  }
  function currentHeadlineId() {
    if (currentEvent >= 0) return EV[currentEvent].id;
    const next = EV.find(e => e.t >= t - 0.01);
    return next ? next.id : EV[EV.length - 1].id;
  }
  hearNowBtn.addEventListener('click', () => {
    audioUnlocked = true; narrationOn = true;
    if (hearNowBtn.textContent === 'Resume narration') {
      if (synthActive && synth && synth.paused) { try { synth.resume(); } catch { /* ignore */ } hearNowBtn.textContent = 'Playing'; narrationStatus.textContent = 'Playing narration'; return; }
      if (currentCue(voiceCue) && !voiceCue.failed && !voiceAudio.ended && voiceAudio.currentTime > 0 && voiceAudio.paused) { resumeNarration(); return; }
    }
    speakHeadline(currentHeadlineId(), true);
  });
  narrationBtn.addEventListener('click', () => {
    narrationOn = !narrationOn;
    narrationBtn.textContent = narrationOn ? 'Auto narration: On' : 'Auto narration: Off';
    if (!narrationOn) { resetVoice(); hearNowBtn.textContent = 'Hear'; if (followCamera) W.flyTo('tl_overview'); narrationStatus.textContent = 'Auto narration off · use Hear to play a headline'; }
    else { narrationStatus.textContent = 'Auto narration on · tap Hear headline to test'; }
  });

  // ---------- control ----------
  let on = false, playing = false, finished = false, t = START, idx = 0, last = performance.now(), dwell = 0;
  syncSubtitle();
  function resumeNarration() {
    const cue = voiceCue;
    voicePending = true;
    const resume = voiceAudio.play();
    if (resume && typeof resume.catch === 'function') resume.catch(err => {
      if (!currentCue(cue) || cue.failed || (err.name === 'AbortError' && voiceAudio.paused)) return;
      voicePending = false; cue.failed = true; hearNowBtn.textContent = 'Retry';
      narrationStatus.textContent = 'Audio could not resume · use Hear to retry';
      console.warn('Timelapse audio resume:', err);
    });
  }
  function setPlaying(p) {
    playing = p;
    if (p && nfTime) { nfTime.setAttribute('aria-label', 'Time remaining'); nfTime.removeAttribute('aria-live'); }
    const cueActive = !!(voiceCue && !voiceCue.failed && currentCue(voiceCue) && (voiceCue.kind === 'synth' ? synthActive : (!!voiceAudio.src && !voiceAudio.ended)));
    if (!p) {
      if (readStartedAt && !readPausedAt) readPausedAt = performance.now();
      if (voicePending && !voiceCue?.url) resetVoice();
      if (synthActive && synth && !synth.paused) { try { synth.pause(); } catch { /* ignore */ } }
      voiceAudio.pause(); voicePending = false; duckScore(false);
      if (cueActive) {
        hearNowBtn.textContent = (voiceCue.kind === 'synth' || voiceAudio.currentTime > 0) ? 'Resume narration' : 'Hear';
        narrationStatus.textContent = 'Paused · resume to continue this narration';
      }
    } else {
      if (readPausedAt) { readStartedAt += performance.now() - readPausedAt; readPausedAt = 0; }
      if (voiceCue && currentCue(voiceCue) && !voiceCue.failed && voiceCue.kind === 'synth' && synth && synth.paused) {
        try { synth.resume(); } catch { /* ignore */ }
        hearNowBtn.textContent = 'Playing'; narrationStatus.textContent = 'Playing narration';
      } else if (currentCue(voiceCue) && !voiceCue.failed && voiceAudio.src && !voiceAudio.ended && voiceAudio.paused) resumeNarration();
    }
    play.innerHTML = playIcon(p); play.setAttribute('aria-pressed', String(p));
  }
  function applyInstant(k) { // state of the world after events 0..k, no animation
    cur = foldTo(k); curNote = noteFor(k); split = k >= splitIdx;
    planMode = k >= histPlanIdx && k < splitIdx; historyInfo = k >= histIdx && k < splitIdx;
    const dem = demIdx >= 0 && k >= demIdx, mod = modIdx >= 0 && k >= modIdx;
    const landscapeOnly = EV[k]?.landscapeContext === true;
    const houseOn = houseOnFor(k);
    root.classList.toggle('tl-landscape-only', landscapeOnly);
    if (W.setHouseVisible) W.setHouseVisible(houseOn);
    houseState(dem && houseOn, mod, houseOn); if (landscapeOnly || !houseOn) { house.visible = false; if (landscapeOnly) church.visible = false; } setModern(mod, false); syncSoldiers(k, false); showCue(null); redraw(); updateLegend();
    if (W.state) { W.state.sat = (EV[k]?.t || 0) >= 1994; W.applyLayers?.(); }
  }
  function trigger(i) {
    const e = EV[i]; currentEvent = i;
    const wasLandscape = EV[i - 1]?.landscapeContext === true;
    const landscapeOnly = e.landscapeContext === true;
    const houseOn = houseOnFor(i);
    root.classList.toggle('tl-landscape-only', landscapeOnly);
    if (W.setHouseVisible) W.setHouseVisible(houseOn);
    if (landscapeOnly || !houseOn) { house.visible = false; if (landscapeOnly) church.visible = false; }
    else if (wasLandscape || !house.visible) houseState(false, false, true);
    cur = foldTo(i); curNote = noteFor(i); split = i >= splitIdx;
    planMode = i >= histPlanIdx && i < splitIdx; historyInfo = i >= histIdx && i < splitIdx; if (i === 0) { split = false; applyInstant(0); split = false; redraw(); updateLegend(); }
    resetVoice();
    if (followCamera) W.flyTo('tl_overview');
    if (e.demolish) { houseState(false, false, true); demoAt = performance.now(); startDust(); }
    if (e.modern) { house.visible = false; church.visible = false; rubble.visible = false; setModern(true, true); }
    if (!houseOnFor(i) && !e.demolish) { house.visible = false; rubble.visible = false; }
    if (W.state) { W.state.sat = (e.t || 0) >= 1994; W.applyLayers?.(); }
    syncSoldiers(i, true); redraw(); updateLegend();
    updateBanner(i);
    readStartedAt = performance.now(); readPausedAt = 0;
    narrateHeadline(e.id); dwell = dwellFor(e); updateYearTriplet();
  }
  function seek(nt, opts) { finished = false;
    // v0.37.0: scrubbing while playing keeps playing from the new stop.
    const wasPlaying = playing;
    resetVoice(); readStartedAt = readPausedAt = 0; dwell = 0;
    t = Math.max(START, Math.min(END, nt)); let k = -1; EV.forEach((e, i) => { if (e.t <= t) k = i; }); idx = k + 1; currentEvent = k; updateBanner(k); applyInstant(k); if(followCamera) W.flyTo('tl_overview'); updateYearTriplet();
    if (k < splitIdx) { split = false; redraw(); updateLegend(); }
    if (wasPlaying && k >= 0) {
      if (opts && opts.deferNarration) { dwell = dwellFor(EV[k]); }
      else { trigger(k); }
      setPlaying(true); last = performance.now();
    }
  }
  function seekEvent(i) { finished = false; if (i < 0 || i >= EV.length) return; if (!on) setMode(true); const wasPlaying = playing; dwell = 0; applyInstant(i - 1); if (i < splitIdx) { split = false; } t = EV[i].t; idx = i + 1; trigger(i); if (wasPlaying) { setPlaying(true); last = performance.now(); } }
  function seekSeconds(delta) {
    if (currentEvent < 0) { if (delta > 0 && EV.length) seekEvent(0); return; }
    const hasAudio = voiceAudio.src && Number.isFinite(voiceAudio.duration) && voiceAudio.duration > 0;
    if (hasAudio) {
      const target = voiceAudio.currentTime + delta;
      if (target >= voiceAudio.duration) { seekEvent(Math.min(EV.length - 1, currentEvent + 1)); if (!playing) setPlaying(true); return; }
      if (target < 0) { seekEvent(Math.max(0, currentEvent - 1)); if (!playing) setPlaying(true); return; }
      voiceAudio.currentTime = target;
      dwell = Math.max(0.05, dwell - delta);
      if (voiceAudio.paused && playing) voiceAudio.play().catch(()=>{});
    } else if (delta > 0) { seekEvent(Math.min(EV.length - 1, currentEvent + 1)); }
    else { seekEvent(Math.max(0, currentEvent - 1)); }
    if (nfTime) { nfTime.style.transform = 'scale(1.25)'; setTimeout(() => { nfTime.style.transform = ''; }, 180); }
  }
  [skipBack, skipForward, play].forEach(b => b.addEventListener('pointerdown', ev => ev.stopPropagation()));
  skipBack.addEventListener('click', ev => { ev.stopPropagation(); seekSeconds(-10); });
  skipForward.addEventListener('click', ev => { ev.stopPropagation(); seekSeconds(10); });
  function endOfRun() {
    if (loop.checked) { t = START; idx = 0; applyInstant(-1); split = false; redraw(); updateLegend(); trigger(0); idx = 1; }
    else { finished = true; setPlaying(false); narrationStatus.textContent = 'End of tour · press Play to start again'; if (nfTime) { nfTime.setAttribute('aria-label', 'End of tour'); nfTime.setAttribute('aria-live', 'polite'); } }
  }
  function setMode(m) {
    on = m; root.classList.toggle('tl', m); bar.hidden = !m; modeWrap.hidden = !m; stage.visible = m; soldierLayer.visible = !!m; guideLayer.visible = false; legend.hidden = !m; syncSubtitle();
    if (world.labels) world.labels.forEach(l => { l.visible = !m && W.state.labels; }); bar.querySelectorAll('#tltrack,#tlchronology,#tlback,#tlfwd,#tlmore').forEach(n => n.hidden = !m);
    exit.textContent = m ? 'Exit' : '⏱ Timelapse'; exit.title = m ? 'Leave the timelapse and return to the normal world' : 'Open the ' + firstYear + ' to today land, lordship and occupation timelapse';
    if (m) { ovl.custom = parOn.checked ? custom : () => {}; seek(t); } else { setPlaying(false); resetVoice(); W.cancelFlight?.(); if (W.setHouseVisible) W.setHouseVisible(null); ovl.custom = null; world.gate = undefined; bmat().forEach(mm => { mm.opacity = 1; }); W.applyBld(); redraw(); }
  }
  play.addEventListener('click', () => {
 audioUnlocked=true;if(!on)setMode(true);if(playing){setPlaying(false);return;}
 if (finished) { seek(START); seekEvent(0); }
 const resumeCurrent=currentEvent>=0&&((!!voiceAudio.getAttribute('src')&&!voiceAudio.ended&&!voiceCue?.failed)||(!!synthUtterance&&!!synth&&synth.paused));
 if(resumeCurrent){dwell=Math.max(dwell,dwellFor(EV[currentEvent]));idx=Math.max(idx,currentEvent+1);}
    else if(currentEvent>=0 && !resumeCurrent){
      const e=EV[currentEvent]; dwell=dwellFor(e); idx=currentEvent+1;
      readStartedAt=performance.now(); readPausedAt=0;
      speakHeadline(e.id);
    }
    else if(dwell<=0&&idx<EV.length){const nextIndex=idx;t=EV[nextIndex].t;trigger(nextIndex);idx=nextIndex+1;}
 else if(dwell>0&&currentEvent<0&&idx<EV.length){const nextIndex=idx;t=EV[nextIndex].t;trigger(nextIndex);idx=nextIndex+1;}
 setPlaying(true);last=performance.now();
 });
  exit.addEventListener('click', () => setMode(!on));
  parOn.addEventListener('change', () => { if (on) { ovl.custom = parOn.checked ? custom : () => {}; redraw(); } });
  const trackT = ev => { const r = track.getBoundingClientRect(); return START + Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)) * (END - START); };
  let dragging = false; track.addEventListener('pointerdown', ev => { dragging = true; track.setPointerCapture(ev.pointerId); seek(trackT(ev), { deferNarration: true }); });
  track.addEventListener('pointermove', ev => { if (dragging) seek(trackT(ev), { deferNarration: true }); }); track.addEventListener('pointerup', () => { const wasPlaying = playing; dragging = false; if (wasPlaying && currentEvent >= 0) { trigger(currentEvent); setPlaying(true); last = performance.now(); } });
  track.addEventListener('keydown', ev => { if (ev.key === 'ArrowRight') { seek(t + 1); ev.preventDefault(); } else if (ev.key === 'ArrowLeft') { seek(t - 1); ev.preventDefault(); } });
  addEventListener('keydown', ev => { if ((ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') && on && !document.querySelector('dialog[open]') && !ev.target.closest?.('input, textarea, select, [contenteditable], .tlnf-stops, #wales-reading, #tltrack')) { ev.preventDefault(); seekEvent(Math.max(0, Math.min(EV.length - 1, currentEvent + (ev.key === 'ArrowRight' ? 1 : -1)))); } else if (ev.code === 'Space' && on && !document.querySelector('dialog[open]') && !ev.target.closest?.('input, textarea, select, button, a, summary, [contenteditable], .tlnf-stops, #wales-reading')) { ev.preventDefault(); play.click(); } else if (ev.key === 'Escape' && !document.querySelector('dialog[open]')) { if (!stopsPanel.hidden) { stopsPanel.hidden = true; stopsBtn.focus(); } else if (!audioPanel.hidden) { audioPanel.hidden = true; audioBtn.focus(); } } });

  // ---------- the loop ----------
  function frameTl(now) {
    requestAnimationFrame(frameTl); const dt = Math.min(0.1, (now - last) / 1000); last = now; if (!on) return;
    if (world.labels) world.labels.forEach(l => { l.visible = false; });
    if (playing && !dragging) {
      if (synthActive && voiceCue && voiceCue.kind === 'synth' && currentEvent >= 0 &&
          performance.now() - (voiceCue.synthStartedAt || 0) > (readTime(EV[currentEvent]) + 8) * 1000) {
        // Blocked or silently dropped speech: do not loop this year forever.
        cancelSynth(); if (voiceCue) voiceCue.failed = true; dwell = Math.min(Math.max(dwell, 0.05), POST_GAP);
      }
      const narrationBusy = narrationOn && audioUnlocked && (voicePending || synthActive || (!voiceAudio.paused && !voiceAudio.ended));
      if (narrationBusy) {
        // 5× controls the normal dwell, but cannot cut off an event's spoken description.
        dwell = Math.max(dwell, 0.05);
      } else if (dwell > 0) {
        dwell -= dt;
        if (dwell <= 0) {
          dwell = 0;
          if (idx < EV.length) { t = EV[idx].t; trigger(idx++); }
          else endOfRun();
        }
      } else if (idx < EV.length) {
        // Event-to-event playback: jump straight to the next dated record. Years with no
        // timeline entry are never rendered as empty stops or given an artificial dwell.
        t = EV[idx].t; trigger(idx++);
      } else endOfRun();
    }
    updateYearTriplet();
    if (nfTime) {
      let remain = Math.max(0, dwell);
      for (let i = Math.max(idx, currentEvent + 1); i < EV.length; i++) remain += dwellFor(EV[i]);
      const rs = Math.round(remain), rh = Math.floor(rs / 3600), rm = Math.floor((rs % 3600) / 60), rsec = rs % 60;
      nfTime.textContent = finished ? 'Tour complete' : rh > 0 ? rh + ':' + String(rm).padStart(2, '0') + ':' + String(rsec).padStart(2, '0') : rm + ':' + String(rsec).padStart(2, '0');
    }
    fill.style.width = pct(t) + '%'; head.style.left = pct(t) + '%'; track.setAttribute('aria-valuenow', Math.floor(t));
    ticks.forEach((b, i) => b.classList.toggle('on', i === currentEvent));
    if (demoAt) { const p = Math.min(1, (now - demoAt) / 4200); setDemo(p); if (p >= 1) demoAt = 0; }
    if (dust.visible) { const q = (now - dustAt) / 6000; if (q >= 1) dust.visible = false; else { for (let i = 0; i < NP; i++) { dpos[i * 3] += dvel[i * 3] * dt; dpos[i * 3 + 1] += dvel[i * 3 + 1] * dt; dpos[i * 3 + 2] += dvel[i * 3 + 2] * dt; }
      dust.geometry.attributes.position.needsUpdate = true; dust.material.opacity = Math.min(0.55, q * 6) * (1 - q); dust.material.size = 7 + q * 14; } }
    if (fadeAt) { const k = Math.min(1, (now - fadeAt) / 3000); bmat().forEach(m => { m.opacity = k; }); if (k >= 1) fadeAt = 0; }
    updateSoldierActors(now);
  }
  requestAnimationFrame(frameTl);

  window.__tl = { updateGuideForRender: now => { if (on) updateGuide(now); }, get start(){return START;}, get end(){return END;}, get currentEventId(){return EV[currentEvent]?.id || null;}, get currentEventIndex(){return currentEvent;}, get currentYear(){return EV[currentEvent]?.t ?? null;}, get playing(){return playing;}, get narratedParcelIds(){return litParcels.slice();}, get cameraFollowsNarration(){return followCamera;}, seek, seekEvent, play: () => { if (!playing) play.click(); }, stop: () => { if (playing) play.click(); else { resetVoice(); duckScore(false); } }, events: EV, get t() { return t; }, get on() { return on; }, mapLayer: 'today', setMap: id => { window.__tl.mapLayer = id; window.__w3dMaps?.apply?.(id, { fromTour: true }); }, get houseVisible() { return house.visible; }, get guideTalking() { return (!voiceAudio.paused && !voiceAudio.ended) || synthActive; }, get guideLevel() { return guideLevel; }, get guideMouthOpen() { return 0; }, get guideHeadTurn() { return guideHeadTurn; }, get guideScale() { return guide.scale.x; }, get guideIdentity() { return guideLayer.userData.identity; }, get guideVisible() { return guideLayer.visible; }, get guideTextureReady() { return !!(guideTexture.image && guideTexture.image.complete); }, get guideTextureSize() { return guideTexture.image ? [guideTexture.image.naturalWidth, guideTexture.image.naturalHeight] : null; }, get guidePosition() { return guideLayer.position.toArray(); } };
  setMode(Q.get('tl') !== '0'); if (Q.get('tl') === '0') { year.hidden = true; }
  if (on) {
    const entry = EV.findIndex(e=>e.id===location.hash.slice(1));
    const start1667 = EV.findIndex(e=>e.id==='e1667');
    seekEvent(entry >= 0 ? entry : (start1667 >= 0 ? start1667 : 0)); setPlaying(false);
    // v0.35.0 owner: begin in 1667 on load, try to autoplay. Visual playback always
    // starts; device-voice narration is attempted and, if the browser blocks it
    // before a gesture, the first tap/keypress unlocks narration for the current stop.
    if (entry < 0 && Q.get('tl') !== 'pause') {
      // v0.35.1: audio must play on load too. Set playing first (speakHeadline
      // before setPlaying was paused/cancelled), attempt immediately, retry
      // while not speaking, and first tap/key/click anywhere unlocks+speak
      // current stop without needing Play. Browsers blocking pre-gesture
      // speech get instant speech on that first interaction.
      let autoplaySpokeFor = null; const trySpeak = () => { if (playing && !synthActive && currentEvent >= 0 && autoplaySpokeFor !== EV[currentEvent].id) { autoplaySpokeFor = EV[currentEvent].id; audioUnlocked = true; speakHeadline(EV[currentEvent].id); } };
      setTimeout(() => { try { audioUnlocked = true; setPlaying(true); last = performance.now(); trySpeak(); [600,1400,2600].forEach(ms=>setTimeout(trySpeak,ms)); } catch { setPlaying(false); } }, 350);
      let unlockedOnce = false; const unlock = () => { audioUnlocked = true; try { synth?.resume(); } catch {} if (!unlockedOnce) { unlockedOnce = true; if (playing && !synthActive) trySpeak(); } };
      ['pointerdown','touchstart','click','keydown'].forEach(ev=>addEventListener(ev, unlock, { passive: true }));
    }
    addEventListener('hashchange', () => { const i=EV.findIndex(e=>e.id===location.hash.slice(1)); if (i>=0) seekEvent(i); });
  }
})().catch(e => {
  console.warn('timelapse:', e);
  const info = document.querySelector('#w3dinfo');
  if (info) info.textContent = 'The guided timeline could not start: ' + (e && e.message ? e.message : String(e));
  const root = document.querySelector('#w3d');
  if (root) root.dataset.timelapseError = String(e && e.stack || e);
});
