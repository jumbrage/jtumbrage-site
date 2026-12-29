#!/usr/bin/env bash
# Self-host fonts (no Google Fonts requests from visitors = no third-party IP logging).
# Cormorant Garamond (OFL) + Inter (OFL), latin subset, woff2.
set -euo pipefail
cd "$(dirname "$0")/.."
UA="Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36"
CSS_URL="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Inter:wght@400;500;600&display=swap"
mkdir -p assets/fonts
curl -sS -A "$UA" "$CSS_URL" -o assets/fonts/google.css
# Keep only the /* latin */ blocks
python3 scripts/fonts_localize.py
rm assets/fonts/google.css
ls -la assets/fonts
