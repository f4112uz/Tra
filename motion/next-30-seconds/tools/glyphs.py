"""Extract Archivo outlines at 3 widths x 2 weights so the film can morph the width axis per glyph."""
import sys, json, io
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
import uharfbuzz as hb
src, out = sys.argv[1:3]
CH = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789,+.' "
res = {"chars": CH, "w": {}}
for wg in (800, 900):
    masters = []
    for wd in (62, 100, 125):
        f = instantiateVariableFont(TTFont(src), {"wght": wg, "wdth": wd})
        f.flavor = None
        b = io.BytesIO(); f.save(b)
        gs, cm, upm = f.getGlyphSet(), f.getBestCmap(), f["head"].unitsPerEm
        face = hb.Face(b.getvalue()); font = hb.Font(face)
        def shape(s):
            bf = hb.Buffer(); bf.add_str(s); bf.guess_segment_properties()
            hb.shape(font, bf, {"kern": True, "liga": False})
            return [p.x_advance for p in bf.glyph_positions]
        g = {}
        for c in CH:
            pen = DecomposingRecordingPen(gs); gs[cm[ord(c)]].draw(pen)
            ops, pts = "", []
            for op, args in pen.value:
                if op == "moveTo": ops += "M"; pts += args[0]
                elif op == "lineTo": ops += "L"; pts += args[0]
                elif op == "qCurveTo":
                    a = list(args)
                    for i in range(len(a) - 1):
                        c0 = a[i]
                        e = a[i+1] if i == len(a) - 2 else ((a[i][0]+a[i+1][0])/2, (a[i][1]+a[i+1][1])/2)
                        ops += "Q"; pts += [*c0, *e]
                elif op == "curveTo": ops += "C"; [pts.extend(p) for p in args]
                elif op in ("closePath", "endPath"): ops += "Z"
            g[c] = {"o": ops, "p": [round(v/upm, 4) for v in pts], "a": shape(c)[0]/upm}
        kern = {}
        for a in CH:
            for b2 in CH:
                k = shape(a+b2)[0]/upm - g[a]["a"]
                if abs(k) > .002: kern[a+b2] = round(k, 4)
        masters.append({"g": g, "k": kern, "cap": f["OS/2"].sCapHeight/upm})
    for c in CH:  # outlines must stay point-compatible for interpolation
        assert len({m["g"][c]["o"] for m in masters}) == 1, c
    res["w"][wg] = masters
json.dump(res, open(out, "w"), separators=(",", ":"))
print("ok", [m["cap"] for m in res["w"][900]], [round(m["g"]["0"]["a"],3) for m in res["w"][900]])
