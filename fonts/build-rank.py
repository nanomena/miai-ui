#!/usr/bin/env python3
"""Build the card-rank font (dejavu-sans-rank.woff2) from DejaVu Sans Bold.

DejaVu Sans's 'J' descends much deeper than 'Q' (−0.20em vs −0.146em), so in the
tight card corner index the J's tail would poke into the pip below. This shifts
J up so its foot lines up with Q's — no compression, so the letterform is
untouched — after which line-height 1.0 in cards.css gives both just enough room
to clear the pip. Everything else is DejaVu Sans Bold, unmodified.

Source: dejavu-sans-rank-src.ttf (DejaVu Sans Bold subset to 0-9 A-Z; a free,
embeddable face — see dejavu-LICENSE.txt).

Regenerate:  python3 build-rank.py
"""
import os
import sys
from fontTools.ttLib import TTFont
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "dejavu-sans-rank-src.ttf")

def foot(glyph_set, name):
    bp = BoundsPen(glyph_set)
    glyph_set[name].draw(bp)
    return bp.bounds[1]  # ymin

def build(out_woff2):
    font = TTFont(SRC)
    glyf, gs, cmap = font["glyf"], font.getGlyphSet(), font.getBestCmap()
    j, q = cmap[ord("J")], cmap[ord("Q")]
    dy = foot(gs, q) - foot(gs, j)          # lift J's foot up to Q's
    pen = TTGlyphPen(None)
    gs[j].draw(TransformPen(pen, (1, 0, 0, 1, 0, dy)))
    glyf[j] = pen.glyph()
    font.flavor = "woff2"
    font.save(out_woff2)
    print(f"wrote {out_woff2} (J lifted +{round(dy)} to match Q)")

if __name__ == "__main__":
    build(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "dejavu-sans-rank.woff2"))
