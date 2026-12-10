"""Phụ đề .srt đăng kèm (phụ đề trên hình đã do hud.js vẽ trong lượt CRT): lời và thời điểm từ VO trong story.js, độ dài từ voice/dur.json,
cùng quy tắc giữ chữ của hud.js gốc: hiện từ t − 0,05 s, giữ ≥ max(1,8 s, lời + 0,6 s), câu trước nhường câu sau. Tên người nói: name trong voice/giong.json.
Ghi out/cues.json cho core/render/srt.py (build.sh gọi)."""
import json, os, subprocess
H = os.path.dirname(os.path.abspath(__file__))
VO = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', f"import('{H}/story.js').then(m => console.log(JSON.stringify(m.VO)))"]))
D = json.load(open(os.path.join(H, 'voice', 'dur.json'))) if os.path.exists(os.path.join(H, 'voice', 'dur.json')) else {}
G = json.load(open(os.path.join(H, 'voice', 'giong.json'), encoding='utf-8'))
S = []
for v in sorted(VO, key=lambda v: v['t']):
    who = (G.get(v['who']) or {}).get('name', '')
    S.append({'t0': v['t'] - .05, 't1': v['t'] + max(D.get(v['id'], len(v['text']) * .07) + .6, 1.9), 'text': (who + ': ' if who else '') + v['text']})
for a, b in zip(S, S[1:]): a['t1'] = min(a['t1'], b['t0'])
os.makedirs(os.path.join(H, 'out'), exist_ok=True)
json.dump(S, open(os.path.join(H, 'out', 'cues.json'), 'w'), ensure_ascii=False, indent=1)
