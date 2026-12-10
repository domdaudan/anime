"""Phụ đề .srt (phụ đề đã in trong hình; file này để đăng kèm): đọc thời điểm câu thoại trong events.json
(id của sự kiện 'voice' trùng tên file trong voice/), lời trong voice/jobs2.json, độ dài trong voice/dur.json,
tên người nói theo tiền tố id trong voice/speakers.json. Ghi out/cues.json cho core/render/srt.py."""
import json, os
H = os.path.dirname(os.path.abspath(__file__)); V = os.path.join(H, 'voice')
E = json.load(open(os.path.join(H, 'events.json'), encoding='utf-8'))
D = json.load(open(os.path.join(V, 'dur.json')))
TX = {os.path.splitext(os.path.basename(j['out']))[0]: j['text'] for j in json.load(open(os.path.join(V, 'jobs2.json'), encoding='utf-8'))['jobs']}
SP = json.load(open(os.path.join(V, 'speakers.json'), encoding='utf-8')) if os.path.exists(os.path.join(V, 'speakers.json')) else {}
S = []
for e in sorted((e for e in E['ev'] if e['type'] == 'voice'), key=lambda e: e['t']):
    k = e['id']; who = next((n for p, n in SP.items() if k.startswith(p)), '')
    S.append({'t0': e['t'] - .05, 't1': e['t'] + max(D.get(k, 1.5) + .6, 1.9), 'text': (who + ': ' if who else '') + TX.get(k, k).replace('...', '…')})
for a, b in zip(S, S[1:]): a['t1'] = min(a['t1'], b['t0'])
os.makedirs(os.path.join(H, 'out'), exist_ok=True)
json.dump(S, open(os.path.join(H, 'out', 'cues.json'), 'w'), ensure_ascii=False, indent=1)
