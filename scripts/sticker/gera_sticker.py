"""Gera o path SVG do texto do sticker "open to cloud roles" (Poppins 500).
Uso: python3 gera_sticker.py poppins500.ttf > ../../src/town/sticker-art.ts
Precisa de fonttools (pip install fonttools)."""
import sys, json
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

font = TTFont(sys.argv[1])
gs, cmap, upm = font.getGlyphSet(), font.getBestCmap(), font["head"].unitsPerEm
hmtx = font["hmtx"]

def width(text, size):
    return sum(hmtx[cmap[ord(c)]][0] for c in text) * size / upm

def text_path(text, size, cx, baseline):
    pen = SVGPathPen(gs)
    x = cx - width(text, size) / 2
    k = size / upm
    for c in text:
        g = cmap[ord(c)]
        gs[g].draw(TransformPen(pen, (k, 0, 0, -k, x, baseline)))
        x += hmtx[g][0] * k
    return pen.getCommands()

def art(l1, l2):
    W = 300
    lines = [(l1, 42, 132), (l2, 54, 196)]
    w = max(width(t, s) for t, s, _ in lines) + 76
    W = max(W, w)
    H = 228
    r = 36
    rect = f"M{r} 0H{W-r}A{r} {r} 0 0 1 {W} {r}V{H-r}A{r} {r} 0 0 1 {W-r} {H}H{r}A{r} {r} 0 0 1 0 {H-r}V{r}A{r} {r} 0 0 1 {r} 0Z"
    cloud = "M{0} 66a14 14 0 0 1 26-8a12 12 0 0 1 20 9a10 10 0 0 1-2 20h-40a11 11 0 0 1-4-21z"
    txt = " ".join(text_path(t, s, W / 2, b) for t, s, b in lines)
    return {"viewBox": f"0 0 {round(W)} {H}", "rect": rect, "text": txt,
            "cloud": cloud.format(W / 2 - 26)}

out = {"en": art("open to", "cloud roles"), "pt": art("aberto a", "vagas de cloud")}
print("// Gerado por scripts/sticker/gera_sticker.py (Poppins 500 em path). Não editar à mão.")
print("export const STICKER_ART = " + json.dumps(out, indent=1) + " as const")
