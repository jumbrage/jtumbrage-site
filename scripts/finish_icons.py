#!/usr/bin/env python3
"""Turn headless-Chrome renders into og.jpg + favicon set."""
import sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
IMG = ROOT / "assets" / "img"
og_png, icon_png = map(Path, sys.argv[1:3])

og = Image.open(og_png).convert("RGB")
assert og.size == (1200, 630), og.size
og.save(IMG / "og.jpg", "JPEG", quality=86, optimize=True, progressive=True)

icon = Image.open(icon_png).convert("RGB")
icon.resize((180, 180), Image.Resampling.LANCZOS).save(IMG / "apple-touch-icon.png", optimize=True)
icon.resize((192, 192), Image.Resampling.LANCZOS).save(IMG / "icon-192.png", optimize=True)
icon.save(IMG / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])
for p in ["og.jpg", "apple-touch-icon.png", "icon-192.png", "favicon.ico"]:
    print(p, (IMG / p).stat().st_size // 1024, "KB")
