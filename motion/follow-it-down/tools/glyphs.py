"""Extract Anybody outlines at three widths, so type can be crushed flat as the pressure rises."""
import sys, json, io
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
import uharfbuzz as hb

src, out = sys.argv[1:3]
CH = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789,.':m "
masters = []
for wg in (50, 100, 150):
    f = instantiateVariableFont(TTFont(src), {"wdth": wg, "wght": 800}); f.flavor = None
    b = io.BytesIO(); f.save(b)
    gs, cm, upm = f.getGlyphSet(), f.getBestCmap(), f["head"].unitsPerEm
    font = hb.Font(hb.Face(b.getvalue()))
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
                    e = a[i+1] if i == len(a) - 2 else ((a[i][0]+a[i+1][0])/2, (a[i][1]+a[i+1][1])/2)
                    ops += "Q"; pts += [*a[i], *e]
            elif op in ("closePath", "endPath"): ops += "Z"
        g[c] = {"o": ops, "p": [round(v/upm, 4) for v in pts], "a": shape(c)[0]/upm}
    kern = {a+b2: round(k, 4) for a in CH for b2 in CH if abs(k := shape(a+b2)[0]/upm - g[a]["a"]) > .002}
    masters.append({"g": g, "k": kern, "cap": f["OS/2"].sCapHeight/upm})
for c in CH:
    assert len({m["g"][c]["o"] for m in masters}) == 1, c
json.dump({"m": masters}, open(out, "w"), separators=(",", ":"))
print("ok caps", [m["cap"] for m in masters], "E adv", [round(m["g"]["E"]["a"], 3) for m in masters])
