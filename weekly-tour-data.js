// The player and the accessible reader load the same verified data index.
// Configuration comes from the app shell, never from event or catalogue text.
const DATA = document.querySelector('meta[name=w3d-data]')?.content || new URL('data/', import.meta.url).href;
const feed = document.querySelector('meta[name=wales-week-index]')?.content;
const remoteRepo = 'https://raw.githubusercontent.com/unclehowell/cedwyn-wales-3d/';
const ID = /^[A-Za-z0-9][A-Za-z0-9_-]{0,100}$/;
const HASH = /^[a-f0-9]{64}$/;
const CACHE = 'cedwyn-wales-weekly-v1';
const AUDIO = 'cedwyn-wales-narration-v1';
const limit = 2_000_000;
const sizeCap = 24_000_000;
let session;

async function cacheFor(name) { try { return await globalThis.caches?.open(name); } catch { return null; } }
async function digest(bytes) {
  const ab = await crypto.subtle.digest('SHA-256',bytes);
  return Array.from(new Uint8Array(ab), x => x.toString(16).padStart(2,'0')).join('');
}
function record(x) { return x && typeof x==='object' && !Array.isArray(x); }
function check(ok) { if (!ok) throw new Error('Invalid Wales tour data'); }
async function body(res, max) {
  check(res?.ok && res.type!=='opaque');
  const count=Number(res.headers.get('content-length'));
  check(Number.isFinite(count) && count<=max);
  const bytes=await res.arrayBuffer(); check(bytes.byteLength<=max); return bytes;
}
const linksAreSafe = links => links==null || Array.isArray(links) && links.every(s=>record(s) && typeof s.t==='string' && (s.u==null || typeof s.u==='string' && /^https?:\/\//i.test(s.u)));
const decode = bytes => JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
async function get(url, options, max=limit) { return body(await fetch(url,options),max); }
function validateIndex(x, local) {
  check(x.schema==='wales-week-index/1' && record(x.timeline) && record(x.revival) && x.revival.schema==='wales-revival-tour/1');
  check(Number.isFinite(x.timeline.start) && Number.isFinite(x.timeline.end) && x.timeline.start<x.timeline.end && record(x.timeline.parcels) && record(x.timeline.holders));
  check(Array.isArray(x.packs) && x.packs.length>0 && x.packs.length<=400);
  check(local ? !x.publicationCommit || /^[a-f0-9]{40}$/.test(x.publicationCommit) : /^[a-f0-9]{40}$/.test(x.publicationCommit));
  let prior=-1, total=0;
  for (const p of x.packs) {
    check(Number.isInteger(p.decade) && p.decade>prior && p.decade%10===0 && p.decade<10000 && HASH.test(p.sha256));
    const y=fmt(p.decade), start=Math.floor(p.decade/50)*50;
    check(p.repo===`wales-weeks-${fmt(start)}-${fmt(start+49)}` && p.branch===`decade-${y}`);
    check(Number.isInteger(p.count) && p.count>0 && p.count<=2400);
    check(Array.isArray(p.slots) && p.slots.length>0 && p.slots.length<=p.count && new Set(p.slots).size===p.slots.length && p.slots.every(s=>/^(?:weeks\/\d{4}\/W(?:0[1-9]|[1-4][0-9]|5[0-3])|no-exact-week\/\d{4})$/.test(s)));
    prior=p.decade; total+=p.count;
  }
  check(total<=20_000);
}
const fmt = value => String(value).padStart(4,'0');
function week(date) {
  check(/^\d{4}-\d{2}-\d{2}$/.test(date));
  const d=new Date(`${date}T00:00:00Z`);
  check(!Number.isNaN(+d) && d.toISOString().slice(0,10)===date);
  d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay()||7));
  const year=d.getUTCFullYear(), start=Date.parse(`${fmt(year)}-01-01T00:00:00Z`);
  return {year,number:Math.ceil((((+d-start)/86400000)+1)/7)};
}
function validateRow(row,pack) {
  const e=row?.event, script=row?.episode, date=row?.weekDate;
  check(record(e) && ID.test(e.id) && typeof e.date==='string' && typeof e.title==='string' && Number.isFinite(e.t));
  check(record(script) && typeof script.summary==='string' && script.summary.trim() && Number.isInteger(row.order));
  check(date===null || typeof date==='string' && Math.abs(e.t-Number(date.slice(0,4)))<2);
  const yr=date===null ? Math.floor(e.t) : week(date).year;
  const slot=date===null?`no-exact-week/${fmt(yr)}`:`weeks/${fmt(yr)}/W${String(week(date).number).padStart(2,'0')}`;
  check(Math.floor(yr/10)*10===pack.decade && pack.slots.includes(slot));
  check(linksAreSafe(e.sources) && linksAreSafe(script.checkedSources));
  check(!e.set || record(e.set) && Object.entries(e.set).every(([id,v])=>ID.test(id) && Array.isArray(v) && v.length===2 && v.every(x=>typeof x==='string')));
  check(!script.parcelIds || Array.isArray(script.parcelIds) && script.parcelIds.every(id=>ID.test(id)));
  check(!script.recordings || record(script.recordings) && Object.entries(script.recordings).every(([lang,h])=>['en','cy','es'].includes(lang) && typeof h==='string' && HASH.test(h)));
  check(script.camera!=='parcel' || script.parcelIds?.length && typeof script.cameraBasis==='string');
}
async function loadIndex(url,bytes,cache,opts,fetchMissing) {
  const mf=decode(bytes);const local=url.origin===location.origin;validateIndex(mf,local);
  const packBase=local?url:new URL(`${mf.publicationCommit}/weekly-publish/`,remoteRepo);
  const packs=new Array(mf.packs.length);
  let next=0,total=0,cacheComplete=!!cache;
  const used=[];
  const recordings=Object.create(null);
  async function runner() {
    while (next<mf.packs.length) {
      const i=next++, r=mf.packs[i], p=new URL(`packs/${r.sha256}.json`,packBase).href;
      used.push(p);
      let payload;
      try {
        payload=await body(await cache?.match(p),limit);
        check(await digest(payload)===r.sha256);
      } catch {
        if (!fetchMissing) throw new Error('Saved tour data unavailable');
        payload=await get(p,opts);
        check(await digest(payload)===r.sha256);
        if (cache) try { await cache.put(p,new Response(payload,{headers:{'content-type':'application/json'}})); } catch { cacheComplete=false; }
      }
      total+=payload.byteLength; check(total<=sizeCap);
      const pack=decode(payload);
      check(pack?.schema==='wales-week-pack/1' && pack.decade===r.decade && Array.isArray(pack.rows) && pack.rows.length===r.count);
      for (const row of pack.rows) validateRow(row,{...pack,slots:r.slots});
      packs[i]=pack.rows;
    }
  }
  await Promise.all(Array.from({length:Math.min(8,mf.packs.length)},runner));
  const rows=packs.flat().sort((a,b)=>a.event.t-b.event.t || a.order-b.order || a.event.id.localeCompare(b.event.id,'en'));
  const ids=new Set(), events=[], episode=Object.create(null), cy=Object.create(null), es=Object.create(null);
  for (const row of rows) {
    const {event:e,episode:s,locales}=row;
    check(!ids.has(e.id)); ids.add(e.id); events.push(e);episode[e.id]=s;
    if(record(locales?.cy)) cy[e.id]=locales.cy;
    if(record(locales?.es)) es[e.id]=locales.es;
    if(s.recordings) recordings[e.id]=Object.fromEntries(Object.entries(s.recordings).map(([lang,hash])=>[lang,{url:new URL(`recordings/${hash}.b64`,packBase).href,hash}]));
  }
  const chains=Object.fromEntries(Object.entries(mf.revival.chains||{}).map(([k,v])=>[k,Array.isArray(v)?v.filter(i=>ids.has(i)):[]]).filter(([,v])=>v.length));
  return {timeline:{...mf.timeline,start:Math.min(mf.timeline.start,events[0].t),end:Math.max(mf.timeline.end,events.at(-1).t),events},revival:{...mf.revival,chains,events:episode},cy,es,cacheComplete,used,recordings};
}
async function weekly(url) {
  // Never accept data URLs, arbitrary path references, redirects or credentials from the feed.
  check(url.origin===location.origin || url.href.startsWith(remoteRepo) && /\/refs\/heads\/wales-weekly-data\/weekly-publish\/index\.json$/.test(url.pathname));
  check(!url.username && !url.password && !url.hash && !url.search);
  const cache=await cacheFor(CACHE);
  const safe={credentials:'omit',redirect:'error'};
  const signal=AbortSignal.timeout(5500);
  try {
    const bytes=await get(url,{...safe,signal,cache:'no-cache'});
    const result=await loadIndex(url,bytes,cache,{...safe,signal,cache:'default'},true);
    if(cache && result.cacheComplete) try { await cache.put(url.href,new Response(bytes,{headers:{'content-type':'application/json'}})); } catch {}
    return result;
  } catch {
    const saved=await body(await cache?.match(url.href),limit);
    return loadIndex(url,saved,cache,safe,false);
  }
}
async function bundled() {
  const r=async (path,otherwise)=>{
    try { const response=await fetch(DATA+path);if(!response.ok)throw new Error('Event records unavailable');return await response.json(); }
    catch(err) { if(otherwise!==undefined)return otherwise;throw err; }
  };
  const [timeline,revival,cy,es]=await Promise.all([r('timeline.json?v=0.28.4'),r('revival-tour.json?v=15',null),r('timeline-cy.json?v=0.28.4',{}),r('timeline-es.json?v=0.28.4',{})]);
  return {timeline,revival,cy,es};
}
export function getTourData() {
  if (!session) session=(feed?weekly(new URL(feed,location.href)).catch(bundled):bundled()).catch(err=>{session=null;throw err;});
  return session;
}
// Cache already published audio only. Captions stay captions when no approved clip exists.
export async function getTourRecording(url,{signal,sha256}={}) {
  const cache=await cacheFor(AUDIO);
  if(signal?.aborted) throw signal.reason;
  const match=await cache?.match(url);
  if(signal?.aborted) throw signal.reason;
  if(match?.ok) {
    if(!sha256) return match.text();
    const bytes=await body(match,1_000_000);
    if(await digest(bytes)===sha256) return new TextDecoder().decode(bytes);
  }
  const opts=sha256?{signal,credentials:'omit',redirect:'error'}:{signal};
  const res=await fetch(url,opts);
  if(!res.ok) throw new Error('Audio unavailable');
  if(!sha256) {
    if(cache) void cache.put(url,res.clone()).catch(()=>{});
    return res.text();
  }
  const bytes=await body(res,1_000_000);
  check(await digest(bytes)===sha256);
  if(cache) try { await cache.put(url,new Response(bytes)); } catch {}
  return new TextDecoder().decode(bytes);
}
