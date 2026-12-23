#!/usr/bin/env python3
"""Seed local data repositories and materialize data-only release files (no network/write to hosted repos)."""
import argparse, datetime as dt, hashlib, json, re, subprocess
from collections import defaultdict
from pathlib import Path

MONTHS = {v:i for i,v in enumerate('Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(),1)}
ID = re.compile(r'[a-zA-Z0-9][a-zA-Z0-9_-]{0,100}\Z')

def git(root,*args):
    return subprocess.check_output(['git','-C',str(root),*args],stderr=subprocess.STDOUT)

def read(path): return json.loads(path.read_text())
def encode(value): return (json.dumps(value,ensure_ascii=False,separators=(',',':'))+'\n').encode()
def append(path,blob):
    path.parent.mkdir(parents=True,exist_ok=True)
    path.write_bytes(blob)

def calendar_day(label):
    # Historical day/month labels before British adoption of the Gregorian calendar
    # have not been normalized. Never silently put them into proleptic ISO weeks.
    m=re.fullmatch(r'(\d{1,2}) ([A-Z][a-z]{2}) (\d{4})', label or '')
    if not m: return None
    try: day=dt.date(int(m[3]),MONTHS[m[2]],int(m[1]))
    except (ValueError, KeyError): return None
    return day if day>=dt.date(1752,9,14) else None

def bucket(row):
    day=row.get('weekDate')
    e=row['event']; id=e['id']; t=e['t']; assert ID.fullmatch(id) and type(t) in (float,int) and 0<=t<10000
    if day:
        day=dt.date.fromisoformat(day); week=day.isocalendar(); yr=week.year
        assert day.isoformat()==row['weekDate'] and abs(t-day.year)<2, (id,t,day)
        key=f'weeks/{yr:04d}/W{week.week:02d}/{id}.json'
    else:
        yr=int(t); key=f'no-exact-week/{yr:04d}/{id}.json'
    return (yr//50)*50,(yr//10)*10,key

def seed_folders(app,content):
    if content.exists() and any(content.iterdir()): raise SystemExit('Use an empty weekly-content directory.')
    timeline=read(app/'data/timeline.json'); revival=read(app/'data/revival-tour.json'); langs={l:read(app/f'data/timeline-{l}.json') for l in ('cy','es')};
    for order,e in enumerate(timeline['events']):
        id=e['id']; day=calendar_day(revival['events'][id].get('spokenDate') or e.get('date'))
        row={'event':e,'episode':revival['events'][id],'locales':{l:src[id] for l,src in langs.items() if id in src},'order':order,'weekDate':day.isoformat() if day else None}
        if id=='now' or day and abs(e['t']-day.year)>=2: row['weekDate']=None
        half,dec,key=bucket(row); append(content/f'{half:04d}-{half+49:04d}'/f'decade-{dec:04d}'/key,encode(row))
    print(f'Seeded {len(timeline["events"])} event files in one repository.')

def publish_folders(app,content,out,commit,recordings):
    timeline=read(app/'data/timeline.json'); revival=read(app/'data/revival-tour.json')
    releases=[]; seen=set(); decades=defaultdict(list); audio=set()
    for path in sorted(content.rglob('*.json')):
        row=read(path); half,dec,key=bucket(row); id=row['event']['id']
        if id in seen or path.relative_to(content).as_posix()!=f'{half:04d}-{half+49:04d}/decade-{dec:04d}/{key}': raise ValueError((id,path,'duplicate ID or wrong slot'))
        if not row['episode'].get('summary') or type(row['order']) is not int: raise ValueError((id,'summary and order required'))
        if row['episode'].get('camera')=='parcel' and not (row['episode'].get('parcelIds') and row['episode'].get('cameraBasis')): raise ValueError((id,'sourced locator required'))
        clips=row['episode'].get('recordings',{})
        for lang,digest in clips.items():
            if lang not in {'en','cy','es'} or not re.fullmatch(r'[a-f0-9]{64}',digest) or not recordings: raise ValueError((id,'invalid or unavailable recording'))
            blob=(recordings/f'{digest}.b64').read_bytes()
            if not (0<len(blob)<=1_000_000 and hashlib.sha256(blob).hexdigest()==digest and re.fullmatch(rb'[A-Za-z0-9+/=\r\n ]+',blob)): raise ValueError((id,'invalid recording asset'))
            append(out/f'recordings/{digest}.b64',blob); audio.add(digest)
        seen.add(id); decades[dec].append(row)
    all_paths={p for p in content.rglob('*.json') if p.is_file()}
    if len(seen)!=len(all_paths): raise ValueError('Unexpected data path or ID prefix')
    for dec,rows in sorted(decades.items()):
        half=(dec//50)*50
        pack=encode({'schema':'wales-week-pack/1','decade':dec,'rows':rows}); digest=hashlib.sha256(pack).hexdigest(); append(out/f'packs/{digest}.json',pack)
        releases.append({'decade':dec,'repo':f'wales-weeks-{half:04d}-{half+49:04d}','branch':f'decade-{dec:04d}','sha256':digest,'count':len(rows),'slots':sorted(set(bucket(row)[2].rsplit('/',1)[0] for row in rows))})
    if not releases: raise SystemExit('Deny publishing an empty entire tour.')
    manifest={'schema':'wales-week-index/1','timeline':{k:v for k,v in timeline.items() if k!='events'},'revival':{k:v for k,v in revival.items() if k!='events'},'packs':releases}
    if commit:
        if not re.fullmatch(r'[a-f0-9]{40}',commit): raise ValueError('Full payload commit SHA required')
        for ref in releases:
            digest=ref['sha256']; old=git(app,'show',f'{commit}:weekly-publish/packs/{digest}.json')
            if hashlib.sha256(old).hexdigest()!=digest: raise ValueError('Commit has wrong payload bytes')
        for digest in audio:
            if hashlib.sha256(git(app,'show',f'{commit}:weekly-publish/recordings/{digest}.b64')).hexdigest()!=digest: raise ValueError('Commit has wrong recording bytes')
        manifest['publicationCommit']=commit
    index=out/'index.json'; stage=out/'index.json.next'; append(stage,encode(manifest));stage.replace(index)
    print(f'Materialized {len(seen)} events and {len(releases)} non-empty decades, index written last.')


def main():
    p=argparse.ArgumentParser(description=__doc__); p.add_argument('mode',choices=['seed-folders','publish-folders']); p.add_argument('--app',type=Path,required=True); p.add_argument('--repos',type=Path,required=True); p.add_argument('--output',type=Path); p.add_argument('--commit'); p.add_argument('--recordings',type=Path); c=p.parse_args()
    if c.mode=='seed-folders': seed_folders(c.app,c.repos)
    else:
        if c.output is None: p.error('publish-folders requires --output')
        publish_folders(c.app,c.repos,c.output,c.commit,c.recordings)
if __name__=='__main__': main()
