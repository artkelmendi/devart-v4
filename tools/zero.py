"""Builds the slashed zero for the code font (JetBrains Mono, OFL). Google's build of the font has no
`zero` feature, so this takes its 0, swaps the inner bar for a slash and prints a one-glyph woff2 as
a data URI for the @font-face in src/app/globals.css.
  python tools/zero.py out/_next/static/media/<the latin JetBrains Mono file>.woff2 [preview.png]"""
import base64, io, sys
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools import subset
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.boundsPen import BoundsPen

f = instancer.instantiateVariableFont(TTFont(sys.argv[1]), {"wght": 500})
gs = f.getGlyphSet()
pen = DecomposingRecordingPen(gs); gs["zero"].draw(pen)
contours, cur = [], []
for op in pen.value:
    cur.append(op)
    if op[0] in ("closePath", "endPath"): contours.append(cur); cur = []
def bounds(c):
    b = BoundsPen(None)
    for n, a in c: getattr(b, n)(*a)
    return b.bounds
contours.sort(key=lambda c: -(bounds(c)[2] - bounds(c)[0]))
outer, counter = contours[0], contours[1]
def area(c):
    pts = [p for n, a in c for p in a if p]
    return sum(x0 * y1 - x1 * y0 for (x0, y0), (x1, y1) in zip(pts, pts[1:] + pts[:1]))
x0, y0, x1, y1 = bounds(counter); w, h = x1 - x0, y1 - y0
stem = x0 - bounds(outer)[0]; t = stem * 0.8
# both ends sit inside the ring, so the slash and the ring read as one shape
ax, ay, bx, by = x0 - stem * 0.18, y0 + h * 0.2, x1 + stem * 0.18, y1 - h * 0.2
slash = [(ax, ay - t / 2), (bx, by - t / 2), (bx, by + t / 2), (ax, ay + t / 2)]  # counter-clockwise
if area(outer) < 0: slash.reverse()
p = TTGlyphPen(None)
for c in (outer, counter):
    for n, a in c: getattr(p, n)(*a)
p.moveTo(slash[0]); [p.lineTo(q) for q in slash[1:]]; p.closePath()
f["glyf"]["zero"] = p.glyph()
o = subset.Options(); o.layout_features = []; o.hinting = False; o.name_IDs = [0, 1, 2, 13, 14]; o.notdef_outline = False
s = subset.Subsetter(o); s.populate(unicodes=[0x30]); s.subset(f)
for r in f["name"].names:
    if r.nameID == 1: r.string = "devart zero"
f.flavor = "woff2"; b = io.BytesIO(); f.save(b)
print("data:font/woff2;base64," + base64.b64encode(b.getvalue()).decode())
