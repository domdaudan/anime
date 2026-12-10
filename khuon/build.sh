#!/bin/sh
# Khuôn anime-pov (80s Cel Anime gốc): dựng cả phim bằng một lệnh: sh build.sh
# Giọng: sh voice/run.sh trước (VoiceStudio). Đầu ra: phim.mp4, poster.jpg, subtitles_vi.srt trong thư mục này.
#   POSTER=giây   giây lấy ảnh bìa (không phụ đề)      STOP_BEFORE_VIDEO=1   dừng sau phần tiếng
set -eu
HERE=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
X=$HERE; while [ ! -e "$X/lib" ] && [ "$X" != / ]; do X=$(dirname "$X"); done   # thư mục xưởng
LIB=${LIB:-$(cd "$X/lib" && pwd -P)}; export LIB
PY="$LIB/.venv/bin/python"; FPS=24
SIZE=$(sed -n 's/^export const W = \([0-9]*\), H = \([0-9]*\);.*/\1x\2/p' "$HERE/cel.js")   # khổ hình lấy từ cel.js
POSTER=${POSTER:-4.6}
"$PY" -c 'import numba, librosa' 2>/dev/null || { echo "thiếu numba/librosa trong $LIB/.venv (nhóm music của thư viện + librosa)"; exit 1; }
cd "$LIB"
"$PY" "$HERE/music/score.py"
node core/render/events.mjs "$HERE" --size "$SIZE"
"$PY" "$HERE/mix.py"
"$PY" "$HERE/subs.py" && "$PY" core/render/srt.py "$HERE/out/cues.json" "$HERE/subtitles_vi.srt"
[ -n "${STOP_BEFORE_VIDEO:-}" ] && { echo "dừng trước phần hình"; exit 0; }
node core/render/readcheck.mjs "$HERE" --size "$SIZE"
node core/render/video.mjs "$HERE" --fps $FPS --workers 4 --size "$SIZE" --out "$HERE/out/video.mp4"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/phim.mp4" $FPS 1
node core/render/still.mjs "$HERE" "$POSTER" --q nosub=1 --size "$SIZE" --out "$HERE/out/still" --prefix p_
cp "$HERE/out/still/p_$POSTER.jpg" "$HERE/poster.jpg"
echo "xong: $HERE/phim.mp4"
