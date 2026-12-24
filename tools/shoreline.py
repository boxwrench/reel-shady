"""Rebuild the map shapes in src/ui.js (const SHAPE) from public shoreline data.

Source: US Geological Survey, National Hydrography Dataset, large-scale waterbody
layer (public domain), read from hydro.nationalmap.gov in December 2026.
Points are longitude, latitude, generalized by the server to about 8 m.

The depth bands are not survey data. They are the shoreline shrunk inward.
One narrow spur on the lake's east side is left out because it does not
show in current aerial views.

Usage: pip install shapely, then python tools/shoreline.py
"""
import re
from pathlib import Path
from shapely.geometry import Polygon

LAKE = [(-121.83333,37.66784),(-121.83343,37.66857),(-121.8336,37.66873),(-121.83383,37.67249),(-121.83421,37.67271),(-121.84212,37.67181),(-121.84274,37.6716),(-121.84266,37.67133),(-121.84177,37.67029),(-121.84089,37.66973),(-121.84037,37.66958),(-121.83828,37.66853),(-121.83767,37.6677),(-121.8372,37.6677),(-121.83655,37.66736),(-121.83092,37.66623),(-121.83009,37.66623),(-121.83024,37.66733),(-121.8317,37.66747)]
ISLAND = [(-121.83232,37.66383),(-121.83213,37.66376),(-121.83199,37.66383),(-121.83208,37.66399),(-121.832,37.66408),(-121.83167,37.66408),(-121.83155,37.66423),(-121.83171,37.66454),(-121.83156,37.66479),(-121.83046,37.66465),(-121.83024,37.66483),(-121.83119,37.66589),(-121.83524,37.66669),(-121.83548,37.66626),(-121.83539,37.66613),(-121.83508,37.66612),(-121.83411,37.66558),(-121.83374,37.66485)]
ISLET = [(-121.83218,37.66521),(-121.83249,37.6652),(-121.83259,37.66543),(-121.83248,37.66556),(-121.83233,37.66546),(-121.83211,37.66551),(-121.83192,37.66534)]
BORIS = [(-121.84091,37.66771),(-121.84243,37.66801),(-121.84251,37.66786),(-121.84173,37.66714),(-121.84057,37.66641),(-121.83949,37.66604),(-121.83844,37.6659),(-121.83789,37.66601),(-121.83704,37.66565),(-121.83622,37.66587),(-121.83793,37.66688),(-121.83802,37.66684),(-121.83798,37.66666),(-121.83761,37.66644),(-121.83781,37.66633),(-121.83857,37.66641),(-121.83861,37.66664),(-121.83901,37.66717)]
WEST = [[(-121.84302,37.66773),(-121.84283,37.66785),(-121.84296,37.66797),(-121.84325,37.66807),(-121.84355,37.66801),(-121.84343,37.66783)],
        [(-121.84404,37.66804),(-121.84392,37.66811),(-121.84417,37.66832),(-121.84505,37.66846),(-121.84496,37.66817),(-121.84464,37.66825)],
        [(-121.84508,37.66855),(-121.84514,37.6687),(-121.84543,37.66884),(-121.84644,37.66897),(-121.84757,37.66897),(-121.84933,37.66866),(-121.84941,37.66846),(-121.84717,37.66884),(-121.84525,37.66849)]]

K = 887 / .01265                       # map units per degree of longitude
def xy(p): return (p[0] + 121.84274) * K + 285, (37.67271 - p[1]) * K / .7915 + 96
def soft(p):                            # one round of corner cutting
    out = []
    for a, b in zip(p, p[1:] + p[:1]):
        for t in (.22, .78): out.append((a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t))
    return out
def d(p): return 'M' + 'L'.join(f'{x:.0f} {y:.0f}' for x, y in p) + 'Z'
def shape(ll): return d(soft([xy(p) for p in ll]))
lake = Polygon(soft([xy(p) for p in LAKE]))
def band(inset, r):
    g = lake.buffer(-inset - r).buffer(r).simplify(2)
    g = max(g.geoms, key=lambda q: q.area) if g.geom_type == 'MultiPolygon' else g
    return d(list(g.exterior.coords)[:-1])

S = {'lake': shape(LAKE), 'mid': band(34, 14), 'deep': band(96, 40), 'boris': shape(BORIS),
     'heron': ''.join(shape(w) for w in WEST), 'isle': shape(ISLAND), 'islet': shape(ISLET)}
ui = Path(__file__).parent.parent / 'src' / 'ui.js'
s = ui.read_text()
new = 'const SHAPE={' + ',\n '.join(f"{k}:'{v}'" for k, v in S.items()) + '};'
s, n = re.subn(r'const SHAPE=\{.*?\};', lambda m: new, s, flags=re.S)
assert n == 1
ui.write_text(s)
print('map shapes written to', ui)
