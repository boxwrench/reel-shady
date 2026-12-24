#!/usr/bin/env python3
"""Build Reel Shady.

  python build.py              writes the site to docs/ (GitHub Pages serves this folder)
  python build.py --single F   also writes one HTML file for hosts without an offline cache

Only the standard library is needed. The PNG icons in vendor/icons come from
src/icon.svg; run tools/icons.py after changing it.
"""
import hashlib, json, re, shutil, sys
from pathlib import Path

ROOT = Path(__file__).parent
SRC, OUT, VEN = ROOT / 'src', ROOT / 'docs', ROOT / 'vendor'
SITE = 'https://boxwrench.github.io/reel-shady/'
read = lambda n: (SRC / n).read_text(encoding='utf-8')

def page(web):
    head = read('head.html')
    icon = read('icon.svg').replace('\n', '').replace('<svg ', '<svg id="logo" aria-hidden="true" ', 1)
    head = head.replace('<!--ICON-->', icon)
    if web:
        head = re.sub(r'<link rel="stylesheet" href="https://fonts[^>]*>\n', '', head)
        head = re.sub(r'<meta name="claude:search"[^>]*>\n', '', head)
        faces = ''.join(f"@font-face{{font-family:'National Park';font-weight:{w};font-display:swap;src:url(fonts/national-park-{w}.woff2) format('woff2')}}" for w in (400, 600, 800))
        blurb = 'A free mobile fishing game set at Shadow Cliffs in Pleasanton, California. Pick the month, the hour and the right bait.'
        meta = f'''<meta name="description" content="{blurb}">
<meta name="theme-color" content="#0a302d">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icons/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<meta name="apple-mobile-web-app-title" content="Reel Shady">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta property="og:title" content="Reel Shady">
<meta property="og:description" content="{blurb}">
<meta property="og:type" content="website">
<meta property="og:url" content="{SITE}">
<meta property="og:image" content="{SITE}icons/share.jpg">
<meta name="twitter:card" content="summary_large_image">
<style>{faces}</style>
'''
        head = head.replace('<style>', meta + '<style>', 1)
    scene = read('scene3d.js').replace('//@HD\n', read('fishhd.js') + '\n')
    groups = [read('data.js'), read('sim.js') + read('people.js'), read('draw.js') + scene]
    if web: groups.append(read('web.js'))
    groups.append(read('ui.js'))
    return head + '<script src="three.min.js"></script>\n' + ''.join(f'<script>\n{g}</script>\n' for g in groups) + '</body></html>\n'

def main():
    if OUT.exists(): shutil.rmtree(OUT)
    (OUT / 'icons').mkdir(parents=True)
    (OUT / 'fonts').mkdir()
    (OUT / '.nojekyll').write_text('')
    (OUT / 'index.html').write_text(page(True), encoding='utf-8')
    shutil.copy(VEN / 'three.min.js', OUT)
    for f in (VEN / 'fonts').glob('*.woff2'): shutil.copy(f, OUT / 'fonts')
    for f in (VEN / 'icons').iterdir(): shutil.copy(f, OUT / 'icons')
    shutil.copy(SRC / 'icon.svg', OUT / 'icons')
    for n in ('LICENSE', 'THIRD-PARTY.md'): shutil.copy(ROOT / n, OUT)
    (OUT / 'manifest.webmanifest').write_text(json.dumps({
        'id': './', 'name': 'Reel Shady', 'short_name': 'Reel Shady',
        'description': 'A Shadow Cliffs fishing game', 'start_url': './', 'scope': './',
        'display': 'standalone', 'orientation': 'any', 'background_color': '#0a302d', 'theme_color': '#0a302d',
        'categories': ['games', 'sports'],
        'icons': [{'src': 'icons/icon-192.png', 'sizes': '192x192', 'type': 'image/png'},
                  {'src': 'icons/icon-512.png', 'sizes': '512x512', 'type': 'image/png'},
                  {'src': 'icons/maskable-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'}]}, indent=1))
    files = ['./', 'three.min.js', 'manifest.webmanifest'] + [f'fonts/national-park-{w}.woff2' for w in (400, 600, 800)] + ['icons/icon.svg', 'icons/icon-192.png']
    h = hashlib.sha256()
    for f in files: h.update((OUT / ('index.html' if f == './' else f)).read_bytes())
    (OUT / 'sw.js').write_text(read('sw.js').replace('__HASH__', h.hexdigest()[:10]).replace('__FILES__', json.dumps(files)))
    if '--single' in sys.argv:
        Path(sys.argv[sys.argv.index('--single') + 1]).write_text(page(False), encoding='utf-8')
    print('built', sum(f.stat().st_size for f in OUT.rglob('*') if f.is_file()) // 1024, 'KB in docs/')

main()
