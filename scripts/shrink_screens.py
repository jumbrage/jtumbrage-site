#!/usr/bin/env python3
"""Shrink docs/screens/*.png in place (256-colour quantize; fine for review shots)."""
from pathlib import Path
from PIL import Image

d = Path(__file__).resolve().parent.parent / "docs" / "screens"
before = after = 0
for p in sorted(d.glob("*.png")):
    before += p.stat().st_size
    im = Image.open(p).convert("RGB").quantize(colors=256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    im.save(p, optimize=True)
    after += p.stat().st_size
print(f"{before/1e6:.1f} MB -> {after/1e6:.1f} MB")
