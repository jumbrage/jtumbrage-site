#!/usr/bin/env bash
# Render the Open Graph card (1200x630) and favicons with headless Chrome, then optimize with PIL.
#   bash scripts/make_og.sh
set -euo pipefail
cd "$(dirname "$0")/.."
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
PROFILE="${HOME}/.hermes/cache/scratch/site-chrome"
TMP="${HOME}/.hermes/cache/scratch/jtu-og"
mkdir -p "$TMP" "$PROFILE"
shot() { # file w h out
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --user-data-dir="$PROFILE" \
    --allow-file-access-from-files --window-size="$2,$3" --virtual-time-budget=5000 \
    --screenshot="$4" "file://$PWD/$1" >/dev/null 2>&1
}
shot src/og/og.html 1200 630 "$TMP/og.png"
shot src/og/icon.html 512 512 "$TMP/icon.png"
python3 scripts/finish_icons.py "$TMP/og.png" "$TMP/icon.png"
