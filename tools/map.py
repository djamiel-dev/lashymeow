"""Draws src/assets/map.svg from OpenStreetMap data (Overpass JSON with `out geom`).
Usage: python -I tools/map.py osm.json src/assets/map.svg
Centred on the station. No street names and no pin: the owner works from home."""
import json, math, sys

LAT, LON, WIDTH_M, W, H = 51.5606, 5.0838, 2000, 394, 300
k = W / WIDTH_M
xy = lambda p: ((p['lon'] - LON) * 111320 * math.cos(math.radians(LAT)) * k + W / 2, (LAT - p['lat']) * 111320 * k + H / 2)

def thin(pts, tol=.6):
    if len(pts) < 3: return pts
    (ax, ay), (bx, by) = pts[0], pts[-1]
    n = math.hypot(bx - ax, by - ay)
    dist = [abs((bx - ax) * (ay - y) - (ax - x) * (by - ay)) / n if n else math.hypot(x - ax, y - ay) for x, y in pts[1:-1]]
    i = max(range(len(dist)), key=dist.__getitem__)
    return [pts[0], pts[-1]] if dist[i] < tol else thin(pts[:i + 2], tol)[:-1] + thin(pts[i + 1:], tol)

def path(way, close=False):
    pts = [xy(p) for p in way['geometry']]
    if max(x for x, _ in pts) < -5 or min(x for x, _ in pts) > W + 5 or max(y for _, y in pts) < -5 or min(y for _, y in pts) > H + 5: return ''
    f = lambda v: f'{v:.1f}'.rstrip('0').rstrip('.')
    return 'M' + 'L'.join(f'{f(x)} {f(y)}' for x, y in thin(pts)) + ('Z' if close else '')

ways = [e for e in json.load(open(sys.argv[1], encoding='utf8'))['elements'] if e['type'] == 'way']
pick = lambda key, *vals, close=False: ''.join(path(w, close) for w in ways if w.get('tags', {}).get(key) in vals)
layers = [
    f'<path d="{pick("leisure", "park", close=True)}" fill="#dfd6b8"/>',
    f'<path d="{pick("natural", "water", close=True)}" fill="#c9d3d3"/>',
    '<g fill="none" stroke-linecap="round" stroke-linejoin="round">',
    f'<path d="{pick("highway", "residential", "living_street", "pedestrian", "unclassified")}" stroke="#f8f0e7" stroke-width="2"/>',
    f'<path d="{pick("highway", "tertiary")}" stroke="#f8f0e7" stroke-width="4"/>',
    f'<path d="{pick("highway", "primary", "secondary", "trunk")}" stroke="#fffaf4" stroke-width="6"/>',
    f'<path d="{pick("railway", "rail")}" stroke="#7a6259" stroke-width="1.3"/>',
    '</g>',
]
svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}"><rect width="{W}" height="{H}" fill="#e6d3bf"/>{"".join(layers)}</svg>'
open(sys.argv[2], 'w', encoding='utf8', newline='\n').write(svg)
print(len(svg), 'bytes')
