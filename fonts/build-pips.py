#!/usr/bin/env python3
"""Build the tiny 'Miai Pips' symbol font: the four card suits + a joker star.

The suit pips (♠♥♦♣) are the DejaVu Sans glyphs, extracted from
dejavu-suits-src.ttf at native scale so they render at exactly the same height
as the DejaVu Sans rank digits at the same font-size (DejaVu is a free,
embeddable font — see dejavu-LICENSE.txt). The joker is our own 5-point star at
PUA U+E000, drawn to the same height as the pips, so no OS ever substitutes its
own symbol for it. Mapped onto the codepoints the apps emit (U+2660/2663/2665/
2666 suits; U+E000 star) so a unicode-range @font-face swaps them in with zero
call-site changes.

TrueType/glyf output (Chromium's OTS rejects a hand-rolled CFF). DejaVu's
outlines are already quadratic and copy straight through a TransformPen.

Regenerate:  python3 build-pips.py miai-pips.woff2
"""
import math
import os
import sys
from fontTools.fontBuilder import FontBuilder
from fontTools.ttLib import TTFont
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

UPM = 1000
CX = 380          # horizontal centre
ADV = 760         # advance width for every glyph
HERE = os.path.dirname(os.path.abspath(__file__))
SUITS_SRC = os.path.join(HERE, "dejavu-suits-src.ttf")

# DejaVu is 2048upm; the native scale maps its 1492-tall suits to 728 so they
# sit at the same height as the DejaVu Sans rank digits (cap ≈ 1493) rendered
# at the same font-size. Baseline-aligned (DY = 0), like the digits.
SUIT_SCALE = UPM / 2048.0
SUIT_DY = 0
SUIT_TOP = round(1492 * SUIT_SCALE)   # ≈ 728, the shared pip/rank height
SUITS = [("spade", 0x2660), ("club", 0x2663), ("heart", 0x2665), ("diamond", 0x2666)]

def suit_drawer(codepoint):
    """Replay a DejaVu suit glyph, scaled to native size and centred on CX."""
    src = TTFont(SUITS_SRC)
    gs = src.getGlyphSet()
    gname = src.getBestCmap()[codepoint]
    bp = BoundsPen(gs)
    gs[gname].draw(bp)
    xmin, _, xmax, _ = bp.bounds
    tx = CX - SUIT_SCALE * (xmin + xmax) / 2.0
    def draw(pen):
        gs[gname].draw(TransformPen(pen, (SUIT_SCALE, 0, 0, SUIT_SCALE, tx, SUIT_DY)))
    return draw

def draw_star(pen):
    """A 5-point star, point up, its bounding height equal to the suit height
    (0..SUIT_TOP) so rank, suit and joker all read the same size."""
    ro = SUIT_TOP / (1 + math.cos(math.radians(36)))   # outer radius
    ri = ro * 0.42                                      # inner radius
    cy = ro * math.cos(math.radians(36))                # lower points on baseline
    pts = []
    for k in range(10):
        a = math.radians(90 - 36 * k)
        r = ro if k % 2 == 0 else ri
        pts.append((CX + r * math.cos(a), cy + r * math.sin(a)))
    pen.moveTo(pts[0])
    for p in pts[1:]:
        pen.lineTo(p)
    pen.closePath()

GLYPHS = (
    [(name, cp, suit_drawer(cp)) for name, cp in SUITS]
    + [("star", 0xE000, draw_star)]
)

def build():
    order = [".notdef"] + [g[0] for g in GLYPHS]
    fb = FontBuilder(UPM, isTTF = True)
    fb.setupGlyphOrder(order)
    fb.setupCharacterMap({cp: name for name, cp, _ in GLYPHS})

    glyphs, metrics = {}, {}
    glyphs[".notdef"] = TTGlyphPen(None).glyph()
    metrics[".notdef"] = (600, 0)

    for name, _cp, drawer in GLYPHS:
        tt = TTGlyphPen(None)
        drawer(tt)
        glyphs[name] = tt.glyph()
        bp = BoundsPen(None)
        drawer(bp)
        xmin = int(bp.bounds[0]) if bp.bounds else 0
        metrics[name] = (ADV, xmin)

    fb.setupGlyf(glyphs)
    fb.setupHorizontalMetrics(metrics)
    fb.setupHorizontalHeader(ascent = 760, descent = -240)
    fb.setupNameTable({
        "familyName": "Miai Pips", "styleName": "Regular",
        "fullName": "Miai Pips", "psName": "MiaiPips-Regular",
        "version": "Version 1.000", "uniqueFontIdentifier": "MiaiPips-1.000",
    })
    fb.setupOS2(sTypoAscender = 760, sTypoDescender = -240, usWinAscent = 760, usWinDescent = 240)
    fb.setupPost()
    return fb.font

def main(out_woff2):
    font = build()
    font.save(out_woff2.replace(".woff2", ".ttf"))
    font.flavor = "woff2"
    font.save(out_woff2)
    print("wrote", out_woff2)

if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "miai-pips.woff2")
