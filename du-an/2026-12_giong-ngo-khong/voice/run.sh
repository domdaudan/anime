#!/bin/sh
# Đọc lời thoại bằng VoiceStudio (OmniVoice): lời và thời điểm lấy từ VO trong story.js, giọng theo voice/giong.json.
# Mỗi câu ra voice/<id>.wav; Whisper nghe lại từng câu (vs_tts.py in "heard"); cuối cùng ghi voice/dur.json cho phụ đề và nhép môi.
#   sh voice/run.sh            đọc mọi câu
#   sh voice/run.sh a1 a3      chỉ đọc lại các câu này
#   sh voice/run.sh --check    chỉ in danh sách việc, không đọc
# Whisper nghe sai một câu: thêm seed: <số> vào câu đó trong VO (story.js) rồi đọc lại riêng câu đó; không có thì lấy seed của giọng (thêm 10/12/2026).
set -e
HERE=$(cd "$(dirname "$0")" && pwd); FILM=$(dirname "$HERE")
X=$HERE; while [ ! -e "$X/voicestudio" ] && [ "$X" != / ]; do X=$(dirname "$X"); done
VS=${VS:-$(cd "$X/voicestudio" && pwd -P)}
PY="$VS/.venv-test/bin/python"
mkdir -p "$FILM/out"
node --input-type=module -e "import('$FILM/story.js').then(m => console.log(JSON.stringify(m.VO)))" > "$FILM/out/vo.json"
python3 - "$HERE" "$FILM/out/vo.json" "$FILM/out/voice-jobs.json" "$@" <<'PY'
import json, os, sys
h, vo, dst, *only = sys.argv[1:]; only = [x for x in only if not x.startswith('--')]
G = json.load(open(os.path.join(h, 'giong.json'), encoding='utf-8')); jobs = []
for v in json.load(open(vo, encoding='utf-8')):
    if only and v['id'] not in only: continue
    g = G.get(v['who']) or sys.exit(f"giong.json chưa có giọng cho who='{v['who']}'")
    j = {'text': v['text'], 'out': os.path.join(h, v['id'] + '.wav'), 'language': 'vi', 'seed': v.get('seed', g.get('seed', 1)), 'speed': g.get('speed', 1.0)}
    if 'ref_audio' in g: j.update(ref_audio=os.path.normpath(os.path.join(h, g['ref_audio'])), ref_text=g['ref_text'])
    else: j['instruct'] = g['instruct']
    jobs.append(j)
json.dump({'whisper': 'small', 'jobs': jobs}, open(dst, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(jobs), 'câu')
PY
[ "${1:-}" = "--check" ] && { cat "$FILM/out/voice-jobs.json"; echo "VS=$VS"; exit 0; }
cd "$VS" && "$PY" "$HERE/vs_tts.py" "$VS" "$FILM/out/voice-jobs.json"
"$PY" - "$HERE" "$FILM/out/vo.json" <<'PY'
import json, os, sys, soundfile as sf
h, vo = sys.argv[1:]
d = {v['id']: round(sf.info(os.path.join(h, v['id'] + '.wav')).duration, 2) for v in json.load(open(vo, encoding='utf-8')) if os.path.exists(os.path.join(h, v['id'] + '.wav'))}
json.dump(d, open(os.path.join(h, 'dur.json'), 'w'), indent=1); print('dur.json', d)
PY
