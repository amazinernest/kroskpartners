"""Renders every artwork in art/studio.ts to optimised WebP files in public/images.
Usage (from project root):  python3 art/render.py   (expects a static server on :8765 at project root)"""
import base64, io, json, sys, urllib.parse
from playwright.sync_api import sync_playwright
from PIL import Image

BASE = 'http://localhost:8765/art/index.html'
JOBS = [
    ('og', dict(w=1200, h=630), 'public/images/og-base.png', 0),
    ('hero', dict(w=2400, h=1350, t=31), 'public/images/hero/surface-desktop.webp', 82),
    ('hero', dict(w=1080, h=1500, t=31), 'public/images/hero/surface-mobile.webp', 80),
    ('bonds', dict(w=1800, h=1350), 'public/images/desks/bonds.webp', 82),
    ('tbills', dict(w=1800, h=1350), 'public/images/desks/tbills.webp', 82),
    ('money-market', dict(w=1800, h=1350), 'public/images/desks/money-market.webp', 82),
    ('eurobonds', dict(w=1800, h=1350), 'public/images/desks/eurobonds.webp', 82),
    ('cover', dict(w=1800, h=1125, v='a', fig='₦6.449trn', cap='the deficit on page 16', k='Fiscal & Debt Analysis'), 'public/images/insights/dmo-borrowing-matrix.webp', 82),
    ('cover', dict(w=1800, h=1125, v='b', fig='+150bps', cap='and a 500bps CRR shock', k='Monetary Policy'), 'public/images/insights/cbn-policy-rate-shock.webp', 82),
    ('cover', dict(w=1800, h=1125, v='c', fig='20 to 50bps', cap='of volatility, not a reversal', k='Market Structure'), 'public/images/insights/liquidity-repricing-monitor.webp', 82),
    ('cover', dict(w=1800, h=1125, v='d', fig='More money', cap='than instruments', k='Finance and Investing'), 'public/images/insights/fgn-yield-curve-chart.webp', 82),
]
only = sys.argv[1:]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    for piece, params, out, q in JOBS:
        if only and out not in only and piece not in only:
            continue
        pg = b.new_page(viewport={'width': params['w'], 'height': params['h']})
        pg.on('console', lambda m: print('  console:', m.text))
        pg.on('pageerror', lambda e: print('  ERROR:', e))
        pg.goto(BASE + '?' + urllib.parse.urlencode(dict(piece=piece, **params)))
        pg.wait_for_function('document.body.dataset.done === "1"', timeout=60000)
        pg.wait_for_timeout(300)
        url = pg.evaluate("document.getElementById('art').toDataURL('image/png')")
        src = Image.open(io.BytesIO(base64.b64decode(url.split(',')[1]))).convert('RGBA')
        im = Image.new('RGBA', src.size, (7, 17, 31, 255)); im.alpha_composite(src); im = im.convert('RGB')
        import os; os.makedirs(os.path.dirname(out), exist_ok=True)
        im.save(out, 'PNG') if out.endswith('.png') else im.save(out, 'WEBP', quality=q, method=6)
        print(out, im.size)
        pg.close()
    b.close()
