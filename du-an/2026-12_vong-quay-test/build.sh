#!/bin/sh
# Dựng cả tập bằng một lệnh: sh build.sh
# Giọng đã có sẵn trong voice/ thì dùng luôn; đọc lại giọng: sh voice/run.sh (cần VoiceStudio).
# Đầu ra: phim.mp4, poster.jpg, subtitles_vi.srt trong thư mục này.
set -eu
HERE=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
X=$HERE; while [ ! -e "$X/lib" ] && [ "$X" != / ]; do X=$(dirname "$X"); done   # thư mục xưởng
LIB=${LIB:-$(cd "$X/lib" && pwd -P)}
POSTER_T=${POSTER_T:-21.8}   # giây lấy ảnh bìa
export LIB
cd "$LIB"
node core/render/events.mjs "$HERE" --size 1080x1920
"$LIB/.venv/bin/python" "$HERE/music/score.py"
"$LIB/.venv/bin/python" "$HERE/mix.py"
node core/render/readcheck.mjs "$HERE" --size 1080x1920
node core/render/video.mjs "$HERE" --fps 24 --workers 4 --size 1080x1920 --out "$HERE/out/video.mp4"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/phim.mp4" 24 1
ffmpeg -y -loglevel error -ss "$POSTER_T" -i "$HERE/phim.mp4" -frames:v 1 "$HERE/poster.jpg"
python3 "$HERE/subs.py" && "$LIB/.venv/bin/python" core/render/srt.py "$HERE/out/cues.json" "$HERE/subtitles_vi.srt"
