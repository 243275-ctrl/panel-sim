#!/usr/bin/env bash
# Art render harness — Inkscape/GIMP/ImageMagick pipeline for realistic component art.
# Usage:
#   ./render.sh svg <file.svg> [dpi]      → out/<name>.png (transparent, dpi default 300)
#   ./render.sh sheet <dir> <cols>        → out/<basename>-sheet.png contact sheet
#   ./render.sh trim <png>                → out/<name>-trim.png (auto-crop transparent margin)
#   ./render.sh gimp <script.scm>         → run a GIMP batch script (headless)
set -euo pipefail
cd "$(dirname "$0")"
cmd="${1:-}"; shift || true
case "$cmd" in
  svg)
    src="$1"; dpi="${2:-300}"
    name="$(basename "${src%.svg}")"
    inkscape "$src" --export-type=png --export-dpi="$dpi" \
             --export-filename="out/$name.png"
    echo "→ out/$name.png"
    ;;
  sheet)
    dir="$1"; cols="${2:-4}"
    mapfile -t files < <(find "$dir" -name '*.png' | sort)
    [ ${#files[@]} -gt 0 ] || { echo "no pngs in $dir"; exit 1; }
    magick montage "${files[@]}" -tile "${cols}x" -geometry 220x220+8+8 \
            -background '#20242b' -label '%f' "out/sheet-$(basename "$dir").png"
    echo "→ out/sheet-$(basename "$dir").png"
    ;;
  trim)
    src="$1"; name="$(basename "${src%.png}")"
    magick "$src" -trim +repage "out/$name-trim.png"
    echo "→ out/$name-trim.png"
    ;;
  gimp)
    gimp -i -b "$(cat "$1")" -b '(gimp-quit 0)' >/dev/null 2>&1
    echo "gimp batch done"
    ;;
  *) echo "usage: render.sh svg|sheet|trim|gimp ..."; exit 1;;
esac
