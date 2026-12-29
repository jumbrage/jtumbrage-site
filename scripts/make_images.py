#!/usr/bin/env python3
"""Generate optimized linen textures (webp) from the cover concept art.

Source: Cover Concepts/01-thread.png (AI-generated concept art, linen only — no figures).
Outputs:
  assets/img/linen-tile.webp   small seamless-ish crop for subtle page texture
  assets/img/linen-panel.webp  thread-free crop used behind the typographic book mock / OG image
  assets/img/linen-thread.webp full frame incl. the thread (decorative band)
Re-run: python3 scripts/make_images.py
"""
from pathlib import Path
from PIL import Image, ImageEnhance, ImageOps

ROOT = Path(__file__).resolve().parent.parent
SRC = Path("/Users/myzrym/Claude/Projects/Second Cloth/Cover Concepts/01-thread.png")
OUT = ROOT / "assets" / "img"
OUT.mkdir(parents=True, exist_ok=True)

im = Image.open(SRC).convert("RGB")  # 832x1248
w, h = im.size

# Thread-free lower region (thread runs roughly y=280..830).
# Single unmirrored crop (CSS background-size: cover fills the 2:3 mock).
panel = im.crop((330, 840, w, h))  # ~502x408, full resolution
panel.save(OUT / "linen-panel.webp", "WEBP", quality=74, method=6)

# Small tile for page background: desaturate + lighten so it reads as a whisper.
tile = im.crop((300, 900, 700, 1200)).resize((400, 300), Image.LANCZOS)
tile = ImageEnhance.Color(tile).enhance(0.6)
tile.save(OUT / "linen-tile.webp", "WEBP", quality=60, method=6)

# Full frame with thread, for a decorative image on the Book page.
full = im.resize((624, 936), Image.LANCZOS)
full.save(OUT / "linen-thread.webp", "WEBP", quality=72, method=6)

# Wide strip with the thread (hero/OG background option).
strip = im.crop((0, 380, w, 380 + int(w * 630 / 1200)))
strip = strip.resize((1200, 630), Image.LANCZOS)
strip.save(OUT / "linen-wide.webp", "WEBP", quality=70, method=6)
strip.save(ROOT / "src" / "og" / "linen-wide.jpg", "JPEG", quality=82) if (ROOT / "src" / "og").exists() else None

for p in sorted(OUT.glob("*.webp")):
    print(p.name, Image.open(p).size, f"{p.stat().st_size//1024} KB")
