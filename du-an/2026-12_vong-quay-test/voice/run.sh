#!/bin/sh
# Giọng: 1) jobs1.json tạo giọng mẫu (thiết kế giọng, chỉ chạy khi ref/ chưa có file),
#        2) jobs2.json đọc từng câu thoại bằng clone từ giọng mẫu.
# Đường dẫn trong jobs*.json tính từ thư mục voice/. Chạy trong env của VoiceStudio (symlink voicestudio/ của xưởng).
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
X=$HERE; while [ ! -e "$X/voicestudio" ] && [ "$X" != / ]; do X=$(dirname "$X"); done
VS=${VS:-$(cd "$X/voicestudio" && pwd -P)}
PY="$VS/.venv-test/bin/python"
abs() {   # chép jobs ra out/ với đường dẫn tuyệt đối, vì vs_tts.py chạy từ thư mục VoiceStudio
  mkdir -p "$HERE/../out"
  python3 - "$HERE" "$1" "$HERE/../out/$(basename "$1")" <<'PY'
import json, os, sys
h, src, dst = sys.argv[1:]; J = json.load(open(src, encoding='utf-8'))
for j in J['jobs']:
    for k in ('out', 'ref_audio'):
        if k in j: j[k] = os.path.normpath(os.path.join(h, j[k]))
json.dump(J, open(dst, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
PY
  echo "$HERE/../out/$(basename "$1")"
}
[ "${1:-}" = "--check" ] && { abs "$HERE/jobs2.json" >/dev/null && cat "$HERE/../out/jobs2.json" | head -12; echo "VS=$VS"; exit 0; }
cd "$VS"
for r in $(python3 -c "import json;[print(j['out']) for j in json.load(open('$HERE/jobs1.json'))['jobs']]"); do
  [ -f "$HERE/$r" ] || { "$PY" "$HERE/vs_tts.py" "$VS" "$(abs "$HERE/jobs1.json")"; break; }
done
"$PY" "$HERE/vs_tts.py" "$VS" "$(abs "$HERE/jobs2.json")"
"$PY" - "$HERE" <<'PY'
import json, os, sys, soundfile as sf
h = sys.argv[1]; J = json.load(open(os.path.join(h, 'jobs2.json'), encoding='utf-8'))
d = {os.path.splitext(os.path.basename(j['out']))[0]: round(sf.info(os.path.join(h, j['out'])).duration, 2) for j in J['jobs']}
json.dump(d, open(os.path.join(h, 'dur.json'), 'w'), indent=1); print('dur.json', d)
PY
