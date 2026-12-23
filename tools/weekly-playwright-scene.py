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
 b=pw.chromium.launch(args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']); c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=1,is_mobile=True,has_touch=True,reduced_motion='no-preference'); c.route('**/*',route);p=c.new_page();p.set_default_timeout(17000)
 audio=[]; c.on('request',lambda r:audio.append(r.url) if '/audio/es-b64/e1939.b64' in r.url else None)
 p.add_init_script("const raf=requestAnimationFrame.bind(window); window.requestAnimationFrame=f=>setTimeout(()=>raf(f),f.name==='frameTl'?45:550);");
 p.goto(base+'/?tl=pause&hour=12#e1939',wait_until='domcontentloaded');p.wait_for_function("window.__tl?.currentEventId==='e1939'",timeout=35000);assert p.locator('#w3d').get_attribute('data-version')=='0.29.0'
 p.evaluate("""(()=>{const w=window.__w3d;const f=w.flyTo.bind(w);window.cameras=[];w.flyTo=(...a)=>{window.cameras.push(a[0]);return f(...a)};})()""")
 p.get_by_role('button',name='Audio & Subtitles').tap(); p.get_by_role('button',name='Español',exact=True).tap();p.locator('#tlplay').tap();p.wait_for_function("window.__tl.narratedParcelIds.join()==='B' && window.cameras.includes('tl_parcelCue') && document.querySelector('#tlvoiceaudio').currentTime>0.2");p.screenshot(path=out/'phone-1939-cue.png');p.evaluate('window.__tl.stop()');p.wait_for_function('window.__tl.narratedParcelIds.length===0');p.screenshot(path=out/'phone-1939-pilot.png')
 p.evaluate("window.__tl.seekEvent(window.__tl.events.findIndex(e=>e.id==='e1939'));window.__tl.play()");p.wait_for_function("window.__tl.narratedParcelIds.join()==='B' && document.querySelector('#tlvoiceaudio').currentTime>0.1");assert len(audio)==1,audio; p.evaluate('window.__tl.stop()');
 for event,visible in [('e0650burials',False),('e1939',True),('e1994b',False)]:
  p.evaluate('(id)=>window.__tl.seekEvent(window.__tl.events.findIndex(e=>e.id===id))',event);assert p.evaluate('window.__w3d.world.houseTimelineGate')==visible,event
 p.evaluate("window.__tl.seekEvent(window.__tl.events.findIndex(e=>e.id==='e1547'))"); p.locator('#tlbanner').tap();assert p.locator('#tlmodal').is_visible();p.locator('#tlmodal .tlmodal-desc').tap();assert not p.locator('#tlmodal').is_visible();assert not voice_calls
 print('PASS: timed parcel zoom and de-highlight, static audio cached without another fetch, house state before/during/after, same touch headline opening and closing, zero voice-service calls.');b.close()
