#!/usr/bin/env python3
"""Headless smoke test for Wales 3D v0.36.0."""
import json, sys
from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8765/'
errors = []
failed = []

def ignore(text):
    t = text.lower()
    return any(s in t for s in [
        'ghf-boot', 'guestbook', 'argentina-3d', 'tymawr.glb', 'gltfloader',
        'favicon', 'failed to load resource', 'net::err', 'bucklerfamily.estate',
        'speechsynthesis', 'not-allowed',
    ])

with sync_playwright() as pw:
    browser = pw.chromium.launch(args=['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport={'width': 1280, 'height': 800})
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' and not ignore(m.text) else None)
    page.goto(BASE + '?tl=pause&hour=12', wait_until='domcontentloaded', timeout=60000)
    page.wait_for_function('window.__w3d && window.__tl && window.__tl.events && window.__tl.events.length', timeout=60000)
    page.wait_for_function('window.__w3dMaps && window.__w3dLevels && window.__w3dMapWeeks', timeout=30000)
    page.wait_for_timeout(800)

    version = page.evaluate("document.getElementById('w3d').dataset.version")
    footer = page.evaluate("[...document.querySelectorAll('#ghf-agent-footer p')].map(p=>p.textContent).join(' | ')")
    if version != '0.36.0':
        failed.append(f'version {version}')
    if '0.34.0' in footer:
        failed.append(f'stale footer {footer}')

    def seek(eid):
        page.evaluate("(id)=>window.__tl.seekEvent(window.__tl.events.findIndex(e=>e.id===id))", eid)
        page.wait_for_timeout(200)
        return page.evaluate("({id: window.__tl.currentEventId, house: window.__tl.houseVisible, gate: window.__w3d.world.houseTimelineGate, modern: window.__w3d.world.gate})")

    for eid, want in [('e1535', False), ('e1547', False), ('e1600housefabric', False), ('e1667', True), ('e1841', True), ('e1988', True), ('e1989resurvey', False), ('e1994b', False)]:
        got = seek(eid)
        if bool(got['house']) != want:
            failed.append(f'house {eid}: {got}')
        if eid in ('e1535', 'e1547', 'e1600housefabric') and got['modern'] is True:
            failed.append(f'modern housing on pre-1667 {eid}: {got}')

    # Settings panel contents
    page.evaluate("document.getElementById('w3dsettings').showModal()")
    for sel in ['#roads', '#trees', '#ctr', '#lbl', '#snd', '#w3dMapSelect', '#w3dWorldLayer', '#w3dlevels']:
        if not page.locator(sel).count():
            failed.append(f'missing settings control {sel}')
        elif not page.locator(sel).is_visible():
            failed.append(f'hidden settings control {sel}')
    maps = page.evaluate("[...document.querySelectorAll('#w3dMapSelect option')].map(o=>o.value)")
    for need in ['coe1700', 'coe1890', '1824', '1841']:
        if need not in maps:
            failed.append(f'map option missing {need}')
    page.evaluate("document.getElementById('w3dsettings').close()")

    # Mode exclusivity
    page.evaluate("window.__tl.play()")
    page.wait_for_timeout(400)
    page.evaluate("document.getElementById('w3dmode').click()")
    page.wait_for_timeout(300)
    playing = page.evaluate("window.__tl.playing")
    interactive = page.evaluate("document.body.classList.contains('w3d-interactive')")
    talking = page.evaluate("window.__tl.guideTalking")
    if playing:
        failed.append('timeline still playing after Interactive')
    if not interactive:
        failed.append('Interactive class missing')
    if talking:
        failed.append('narration still talking after Interactive')

    page.evaluate("window.__w3dSetMode('street')")
    page.wait_for_timeout(400)
    street = page.evaluate("!!window.__w3dStreet?.active")
    playing = page.evaluate("window.__tl.playing")
    if not street:
        failed.append('Street View did not enter')
    if playing:
        failed.append('timeline still playing in Street View')

    # UK H3
    page.evaluate("window.__w3dSetMode('guided')")
    page.evaluate("window.__w3dLevels.showUK()")
    page.wait_for_timeout(1500)
    h3 = page.evaluate("({res: document.getElementById('w3duk')?.dataset.h3res, n: document.getElementById('w3duk')?.dataset.h3count, home: document.getElementById('w3duk')?.dataset.h3home})")
    if h3.get('res') != '4' or not h3.get('n') or int(h3['n']) < 20:
        failed.append(f'UK H3 not genuine: {h3}')

    fly = page.evaluate("window.__w3dMapWeeks")
    if not fly or fly.get('fallback') != 'weekly-content':
        failed.append(f'flywheel loader {fly}')

    real_errors = [e for e in errors if not ignore(e)]
    browser.close()

print(json.dumps({'failed': failed, 'errors': real_errors[:20], 'h3': h3, 'version': version, 'footer': footer}, indent=2))
if failed or real_errors:
    sys.exit(1)
print('SMOKE PASS')
