#!/bin/sh
# Bảng thử góc máy: chụp cùng một khoảnh khắc ở cả 5 góc chuẩn của nhân vật (chính diện, chéo phải/trái, ngang phải/trái) rồi ghép một trang để chọn góc đẹp nhất.
# Cảnh phải đọc góc bằng gocThu() của may.js. Dùng: sh thu-goc.sh <giây> [tên-tệp]   (chạy trong thư mục phim) → bang-mau/goc-<tên>.jpg
set -e
T=${1:?giây}; TEN=${2:-$T}; D=$(pwd); X=$(cd "$(dirname "$0")" && pwd); LIB="$D/../../lib"; [ -d "$LIB" ] || LIB="$X/../lib"
TMP=$(mktemp -d); mkdir -p "$D/bang-mau"
for g in front q q-lat side side-lat; do (cd "$LIB" && node core/render/still.mjs "$D" "$T" --q "goc=$g" --prefix "$g" --out "$TMP" >/dev/null); done
"$LIB/.venv/bin/python" - "$TMP" "$T" "$D/bang-mau/goc-$TEN.jpg" <<'PY'
import sys
from PIL import Image, ImageDraw, ImageFont
d, t, out = sys.argv[1:]
N = [('front', 'CHÍNH DIỆN'), ('q', 'CHÉO 3/4 · phải'), ('q-lat', 'CHÉO 3/4 · trái'), ('side', 'NGANG · phải'), ('side-lat', 'NGANG · trái')]
w, h = 960, 540; o = Image.new('RGB', (w * 2, h * 3), (20, 18, 30)); g = ImageDraw.Draw(o)
try: f = ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Bold.ttf', 34)
except Exception: f = ImageFont.load_default()
for i, (n, lab) in enumerate(N):
    x, y = (i % 2) * w, (i // 2) * h; o.paste(Image.open(f'{d}/{n}{t}.jpg').resize((w, h)), (x, y))
    g.rectangle([x + 10, y + 10, x + 24 + len(lab) * 19, y + 56], fill=(0, 0, 0)); g.text((x + 18, y + 14), lab, font=f, fill=(255, 255, 255))
o.save(out, quality=90); print(out)
PY
rm -rf "$TMP"
