import functools, os, threading
from pathlib import Path
from urllib.parse import urlparse
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
root=Path(os.environ['WALES_REPO']); three=Path(os.environ['THREE_PACKAGE']); cross=os.environ.get('CROSS_APP_ROOT'); guide=root/'deploy'/'masked-guide.b64'; out=Path(os.environ.get('SHOTS_DIR','/tmp/wales-review')); out.mkdir(parents=True,exist_ok=True)
import base64,json
server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(SimpleHTTPRequestHandler,directory=str(root))); threading.Thread(target=server.serve_forever,daemon=True).start(); base=f'http://127.0.0.1:{server.server_port}'; guide_bytes=base64.b64decode(guide.read_bytes()); voice_calls=[]
def route(r):
 u=urlparse(r.request.url); f=None
 if u.path.endswith('/build/three.module.min.js'): f=three/'build/three.module.min.js'
 elif '/examples/jsm/' in u.path: f=three/'examples/jsm'/u.path.split('/examples/jsm/',1)[1]
 if f and f.is_file(): return r.fulfill(path=f,content_type='text/javascript')
 if u.path=='/masked-guide.webp': return r.fulfill(body=guide_bytes,content_type='image/webp')
 if cross and u.path.startswith('/argentina-3d/'):
  remote=Path(cross)/u.path.removeprefix('/argentina-3d/'); ext=remote.suffix
  if ext in {'.js','.glb'} and remote.is_file(): return r.fulfill(path=remote,content_type='text/javascript' if ext=='.js' else 'model/gltf-binary')
 if 'timelapse-voice' in u.netloc: voice_calls.append(r.request.url);return r.abort()
 if r.request.url.startswith(base): return r.continue_()
 return r.abort()

import hashlib,shutil,subprocess,tempfile
from playwright.sync_api import expect
with tempfile.TemporaryDirectory(prefix='wales-slot-test-') as tmp, sync_playwright() as pw:
 temp=Path(tmp); content=temp/'weekly-content'; shutil.copytree(root/'weekly-content',content); added=temp/'release-with-slot'
 f=content/'2050-2099/decade-2050/weeks/2051/W02/eTestSlot.json';f.parent.mkdir(parents=True); clip=(root/'audio'/'es-b64'/'e1939.b64').read_bytes(); cliphash=hashlib.sha256(clip).hexdigest(); clips=temp/'clip-fixture'; clips.mkdir(); (clips/f'{cliphash}.b64').write_bytes(clip); f.write_text(json.dumps({'event':{'id':'eTestSlot','t':2051.04,'date':'9 Jan 2051','title':'Synthetic fixture only','text':'Offline test.'},'episode':{'title':'Synthetic fixture only','summary':'This synthetic slot exists only in the offline test.','speech':None,'audio':'not-recorded','camera':'wide','recordings':{'es':cliphash}},'locales':{},'order':9999,'weekDate':'2051-01-09'}));
 subprocess.run(['python',str(root/'tools/weekly-content.py'),'publish-folders','--app',str(root),'--repos',str(content),'--output',str(added),'--recordings',str(clips)],check=True)
 pristine=root/'weekly-publish'; old=json.loads((pristine/'index.json').read_text()); new=json.loads((added/'index.json').read_text()); assert len(old['packs'])==28 and len(new['packs'])==29 and new['packs'][-1]['slots']==['weeks/2051/W02']; assert set(x['sha256'] for x in old['packs'])<set(x['sha256'] for x in new['packs']); newhash=new['packs'][-1]['sha256']
 b=pw.chromium.launch(args=['--no-sandbox','--disable-webgl']); widths={'width':390,'height':844}; c=b.new_context(viewport=widths); state={'variant':'original','remote':False}; network=[]
 def data_route(r):
  u=urlparse(r.request.url); hit=u.path.startswith('/weekly-publish/') or (u.netloc=='raw.githubusercontent.com' and '/weekly-publish/' in u.path)
  if not hit: return route(r)
  network.append(u.path)
  remote=u.netloc=='raw.githubusercontent.com'; assert remote==state['remote']
  if state['variant']=='down': return r.abort()
  f=u.path.split('/weekly-publish/',1)[1]
  if remote and f!='index.json': assert u.path.startswith('/unclehowell/cedwyn-wales-3d/'+'1'*40+'/weekly-publish/packs/')
  if state['variant']=='corrupt' and f==f'packs/{newhash}.json': return r.fulfill(status=200,content_type='application/json',body='{}')
  folder=added if state['variant'] in ('new','corrupt') else pristine
  if remote and f=='index.json': return r.fulfill(status=200,content_type='application/json',headers={'access-control-allow-origin':'*'},body=json.dumps({**old,'publicationCommit':'1'*40}))
  return r.fulfill(status=200,headers={'access-control-allow-origin':'*'},content_type='application/json',path=folder/f)
 c.route('**/*',data_route);p=c.new_page()
 def check(variant,count):
  state['variant']=variant; p.goto(base+'/?tl=0&fixture='+variant+'#wales-reading');print('CASE',variant,'requests',len(network),flush=True);expect(p.locator('#wales-reading-list > li')).to_have_count(count,timeout=15000);
  ids=p.evaluate("async()=>{const d=await (await import('/weekly-tour-data.js?v=1')).getTourData();return d.timeline.events.map(e=>e.id)}")
  assert len(ids)==count and ('eTestSlot' in ids)==(count==96); return ids
 initial=check('original',95); assert initial==[e['id'] for e in json.loads((root/'data/timeline.json').read_text())['events']]; assert len(network)==29
 assert check('corrupt',95)==initial; assert check('new',96)[-1]=='eTestSlot'
 async_clip="async()=>{const m=await import('/weekly-tour-data.js?v=1');const d=await m.getTourData();const c=d.recordings.eTestSlot.es;return (await m.getTourRecording(c.url,{sha256:c.hash})).length}"
 assert p.evaluate(async_clip)==len(clip); assert check('down',96)[-1]=='eTestSlot'; assert p.evaluate(async_clip)==len(clip); assert sum('/recordings/' in u for u in network)==1; assert check('original',95)==initial
 # Fresh client with no working index uses bundled copy, not partial remote data.
 c2=b.new_context(); c2.route('**/*',data_route); state['variant']='down'; fallback=c2.new_page(); fallback.goto(base+'/?tl=0#wales-reading');expect(fallback.locator('#wales-reading-list > li')).to_have_count(95,timeout=15000);c2.close()
 # Mock the approved remote URL shape: no external requests, only pinned pack paths.
 c3=b.new_context(); state.update(variant='original',remote=True); stable='https://raw.githubusercontent.com/unclehowell/cedwyn-wales-3d/refs/heads/wales-weekly-data/weekly-publish/index.json'
 def remote_route(r):
  if urlparse(r.request.url).path=='/': return r.fulfill(content_type='text/html',body=(root/'index.html').read_text().replace('./weekly-publish/index.json',stable))
  return data_route(r)
 c3.route('**/*',remote_route); remote=c3.new_page();remote.goto(base+'/?tl=0#wales-reading');expect(remote.locator('#wales-reading-list > li')).to_have_count(95,timeout=15000); c3.close();
 assert not voice_calls; b.close();print('PASS: honest slot parity, independent add/remove, verified-cache retention on corrupt/offline, cold bundled fallback, and commit-pinned remote paths (mocked), and verified data-only audio with offline cache.')
