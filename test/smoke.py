"""Browser check of the built site: loads, plays, saves, works offline.

  pip install playwright && playwright install chromium
  python build.py && python test/smoke.py [folder for screenshots]
"""
import functools, http.server, sys, tempfile, threading
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).parent.parent
SHOTS = Path(sys.argv[1] if len(sys.argv) > 1 else tempfile.mkdtemp())
SHOTS.mkdir(parents=True, exist_ok=True)

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

server = http.server.ThreadingHTTPServer(('localhost', 0), functools.partial(Quiet, directory=str(ROOT / 'docs')))
threading.Thread(target=server.serve_forever, daemon=True).start()
URL = f'http://localhost:{server.server_port}/'
PLAYED = '''()=>{const s=newSave();Object.assign(s,{lvl:5,xp:20,trips:4,cash:88,spot:'dock2',month:3,done:['d1'],count:{cat:1},seen:{open:1,sign:1,note:1}});
 s.log=[{sp:'cat',w:12.3,len:31.2,lure:'crawler',color:0,spot:'dock1',month:7,t:20.1,depth:18,temp:74,wx:'clear',rel:true}];s.best={cat:{w:12.3,len:31.2,lure:'crawler',spot:'dock1',month:7}};S=s;save(true)}'''
errors = []

with sync_playwright() as p:
    try: b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    except Exception: b = p.chromium.launch(channel='chrome', args=['--no-proxy-server', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    ctx = b.new_context(viewport={'width': 390, 'height': 780}, has_touch=True, is_mobile=True)
    pg = ctx.new_page()
    pg.on('pageerror', lambda e: errors.append(str(e)))
    pg.on('request', lambda r: errors.append('outside request: ' + r.url) if not r.url.startswith((URL, 'data:', 'blob:')) else None)
    ready = lambda: pg.wait_for_function('window.__g&&window.__g.G', timeout=30000)
    shot = lambda n: pg.screenshot(path=SHOTS / f'{n}.png')

    pg.goto(URL); ready(); pg.wait_for_timeout(700); shot('1-title')
    pg.evaluate("navigator.serviceWorker.ready.then(()=>1)")
    pg.evaluate(PLAYED); pg.reload(); ready(); pg.wait_for_timeout(1500)
    for tab in ('trip', 'tackle', 'jobs', 'skills', 'log'):
        pg.click(f'[data-tab={tab}]'); pg.wait_for_timeout(250); shot(f'2-{tab}')
        assert not pg.evaluate('document.documentElement.scrollWidth>innerWidth'), f'{tab} scrolls sideways'
    pg.click('[data-do=movesave]'); pg.click('[data-do=copysave]')
    pg.wait_for_function("document.getElementById('out').value.startsWith('RS')")
    code = pg.input_value('#out')
    assert pg.evaluate('c=>openSave(c).then(s=>s.lvl)', code) == 5, 'save code did not come back the same'
    pg.click('#close'); pg.click('[data-tab=trip]'); pg.click('[data-do=map]'); pg.wait_for_timeout(300); shot('3-map'); pg.click('#close')

    side = ctx.new_page(); side.goto(URL + 'icons/share.jpg')
    assert side.evaluate('document.contentType') == 'image/jpeg', 'the offline helper hides other files'
    side.close()
    flat = ctx.new_page()                                         # a phone with no 3D
    flat.on('pageerror', lambda e: errors.append('flat view: ' + str(e)))
    flat.add_init_script("const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...a){return/webgl/.test(k)?null:g.call(this,k,...a)}")
    flat.goto(URL); flat.wait_for_function('window.__g&&window.__g.G')
    for spot in ('dock1', 'dock2', 'arroyo'):
        flat.evaluate("k=>{S.spot=k;newDay();render()}", spot); flat.wait_for_timeout(500); flat.screenshot(path=SHOTS / f'6-flat-{spot}.png')
    flat.close()

    server.shutdown(); server.server_close()                       # pull the plug
    pg.reload(); ready(); pg.wait_for_timeout(1500)
    assert pg.evaluate('S.lvl') == 5, 'offline start lost the save'
    for spot in pg.evaluate('Object.keys(SPOTS)'):                 # every spot has to draw
        pg.evaluate("k=>{S.spot=k;S.gear=Object.keys(GEAR);newDay();render()}", spot); pg.wait_for_timeout(900); shot(f'4-{spot}')
    pg.evaluate("()=>{S.spot='dock1';newDay();render()}"); pg.click('[data-do=go]'); pg.wait_for_timeout(1500); shot('5-fishing')
    b.close()

if errors: sys.exit('\n'.join(errors))
print('ok, screenshots in', SHOTS)
