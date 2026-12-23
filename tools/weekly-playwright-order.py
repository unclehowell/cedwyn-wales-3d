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

with sync_playwright() as pw:
 browser=pw.chromium.launch(args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']);c=browser.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,reduced_motion='reduce');c.route('**/*',route);page=c.new_page()
 page.add_init_script("""const raf=requestAnimationFrame.bind(window);let ts=performance.now();const pipe=new MessageChannel();const tasks=[];pipe.port1.onmessage=()=>{const work=tasks.shift();if(work){ts=Math.max(performance.now(),ts)+101;work(ts);}};window.allowFrames=true;window.requestAnimationFrame=f=>{if(f.name==='frameTl'){tasks.push(f);pipe.port2.postMessage(0);return 0;}return setTimeout(()=>{if(window.allowFrames)raf(f);else window.requestAnimationFrame(f)},1100)};""")
 page.goto(base+'/?hour=12&lang=en',wait_until='domcontentloaded');page.wait_for_function("window.__tl?.currentEventId==='e0650burials'",timeout=47000)
 expected=page.evaluate('window.__tl.events.map(e=>e.id)');assert expected==[e['id'] for e in json.loads((root/'data/timeline.json').read_text())['events']]; result=page.evaluate("async()=>{const m=await import('/weekly-tour-data.js?v=1');const d=await m.getTourData();return [d.cacheComplete,d.used?.length, await caches.open('cedwyn-wales-weekly-v1').then(c=>c.keys()).then(a=>a.length)]}");assert result==[True,28,29],result
 page.evaluate("""window.seen=[window.__tl.currentEventId];new MutationObserver(()=>{const now=window.__tl.currentEventId;if(now!==window.seen.at(-1))window.seen.push(now)}).observe(document.querySelector('#tlbanner'),{childList:true});""")
 page.locator('#tlplay').click();page.wait_for_function("document.querySelector('#tlnftime').textContent==='Tour complete'",timeout=95000)
 actual=page.evaluate('window.seen');assert actual==expected,(len(actual),len(expected),[i for i in expected if i not in actual]);assert not voice_calls;print('PASS: weekly loader (28 packs) active; all 95 events played in exact chronology, no interactions after Play; clock accelerated; zero voice calls.',flush=True)
 browser.close()
